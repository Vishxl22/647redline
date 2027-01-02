// Pretend Resend. Keeps every email in a list instead of sending it.

export class FakeResend {
  constructor() {
    this.reset();
  }

  reset() {
    this.emails = [];
    this.isBroken = false; // true makes every email fail
  }

  handles(url) {
    return url.hostname === 'api.resend.com';
  }

  async answer(request) {
    if (this.isBroken) {
      return new Response('Resend is broken', { status: 500 });
    }

    this.emails.push(await request.json());
    return Response.json({ id: 'email_test' });
  }
}
