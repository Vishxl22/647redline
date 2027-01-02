// Pretend Supabase login. It knows the requests services/accounts.js sends.
// Passwords are plain text here, because nobody real is in this list.

export class FakeSupabaseLogin {
  constructor() {
    this.reset();
  }

  reset() {
    this.people = []; // { id, email, password }
    this.sessions = []; // { person, access, refresh, isOld }
    this.resetLinks = new Map(); // link code: person
    this.visitorAddresses = []; // who Supabase was told is logging in
    this.isBroken = false; // true makes every request fail
  }

  handles(url) {
    return url.hostname === 'test.supabase.co' && url.pathname.startsWith('/auth/v1/');
  }

  // Makes every login run out, like waiting an hour. They can still be renewed.
  passAnHour() {
    this.sessions.forEach((session) => (session.isOld = true));
  }

  async answer(request) {
    const url = new URL(request.url);
    const path = url.pathname.replace('/auth/v1/', '');

    if (this.isBroken) {
      return refuse(500, 'unexpected_failure');
    }
    if (path === 'user') {
      return this.whoIs(request);
    }
    if (path === 'logout') {
      return this.logOut(request, url.searchParams.get('scope'));
    }
    if (path.startsWith('admin/users/')) {
      return this.changePerson(path.replace('admin/users/', ''), request);
    }

    const data = await request.json();
    switch (path) {
      case 'admin/users':
        return this.addPerson(data);
      case 'admin/generate_link':
        return this.makeResetLink(data);
      case 'verify':
        return this.useResetLink(data);
      case 'token':
        this.visitorAddresses.push(request.headers.get('sb-forwarded-for'));
        return url.searchParams.get('grant_type') === 'password'
          ? this.logIn(data)
          : this.renew(data);
      default:
        throw new Error(`FakeSupabaseLogin does not know ${path}`);
    }
  }

  // ----- People -----

  addPerson({ email, password }) {
    if (this.people.some((person) => person.email === email)) {
      return refuse(422, 'email_exists');
    }

    const person = { id: crypto.randomUUID(), email, password };
    this.people.push(person);
    return Response.json(showPerson(person));
  }

  async changePerson(id, request) {
    const person = this.people.find((item) => item.id === id);

    if (!person) {
      return refuse(404, 'user_not_found');
    }
    if (request.method === 'PUT') {
      Object.assign(person, await request.json());
    }
    if (request.method === 'DELETE') {
      this.people = this.people.filter((item) => item !== person);
      this.sessions = this.sessions.filter((session) => session.person !== person);
    }

    return Response.json(showPerson(person));
  }

  // ----- Logins -----

  startSession(person) {
    const session = {
      person,
      access: crypto.randomUUID(),
      refresh: crypto.randomUUID(),
      isOld: false,
    };
    this.sessions.push(session);

    return Response.json({
      access_token: session.access,
      refresh_token: session.refresh,
      token_type: 'bearer',
      expires_in: 3600,
      user: showPerson(person),
    });
  }

  logIn({ email, password }) {
    const person = this.people.find((item) => item.email === email && item.password === password);
    return person ? this.startSession(person) : refuse(400, 'invalid_credentials');
  }

  renew({ refresh_token: refresh }) {
    const session = this.sessions.find((item) => item.refresh === refresh);

    if (!session) {
      return refuse(400, 'refresh_token_not_found');
    }

    this.sessions = this.sessions.filter((item) => item !== session); // each one works once
    return this.startSession(session.person);
  }

  findSession(request) {
    const access = request.headers.get('authorization').replace('Bearer ', '');
    return this.sessions.find((item) => item.access === access);
  }

  whoIs(request) {
    const session = this.findSession(request);
    return session && !session.isOld
      ? Response.json(showPerson(session.person))
      : refuse(403, 'bad_jwt');
  }

  logOut(request, scope) {
    const mine = this.findSession(request);

    this.sessions = this.sessions.filter((session) =>
      scope === 'global' ? session.person !== mine?.person : session !== mine,
    );
    return new Response(null, { status: 204 });
  }

  // ----- Password links -----

  makeResetLink({ email }) {
    const person = this.people.find((item) => item.email === email);
    const code = crypto.randomUUID();

    this.resetLinks.set(code, person);
    return Response.json({ ...showPerson(person), hashed_token: code });
  }

  useResetLink({ token_hash: code }) {
    const person = this.resetLinks.get(code);

    if (!person) {
      return refuse(403, 'otp_expired');
    }

    this.resetLinks.delete(code); // each link works once
    return this.startSession(person);
  }
}

function showPerson({ id, email }) {
  return { id, email, aud: 'authenticated' };
}

function refuse(status, code) {
  return Response.json({ code: status, error_code: code, msg: code }, { status });
}
