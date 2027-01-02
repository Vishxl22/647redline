// ACCOUNTS
// Sign up, log in and password resets. This is the only file that uses Supabase's login system.
// Supabase keeps the passwords. We never save or see them after they are checked.
//
// Supabase guide: https://supabase.com/docs/reference/javascript/auth-signinwithpassword
//
// A "session" is what Supabase gives back after a login:
//   access_token   proves who someone is, for about an hour
//   refresh_token  gets a new access token when the old one runs out

import { connect, deletePhotos, getData } from './database.js';
import { sendEmail } from './email.js';
import { CustomerError } from './replies.js';

const MINUTES_BETWEEN_RESET_EMAILS = 5;
const MOST_NEW_ACCOUNTS_AN_HOUR = 50; // stops a robot from filling the database

// Problems the customer can fix. Anything else is an error on our side.
const PROBLEMS = {
  email_exists: 'That email already has an account. Log in, or reset your password.',
  invalid_credentials: 'Wrong email or password.',
  over_request_rate_limit: 'Too many tries. Please wait a few minutes.',
  weak_password: 'That password is too easy to guess. Please choose a longer one.',
};

function getLoginData({ data, error }) {
  if (!error) {
    return data;
  }
  if (PROBLEMS[error.code]) {
    throw new CustomerError(PROBLEMS[error.code]);
  }
  throw new Error(`Login: ${error.code} ${error.message}`);
}

// Tells Supabase the visitor's own address, so one person guessing passwords does not use up
// everyone's tries. Turn it on in Supabase too, see "Go live" in the README.
function connectFor(env, visitorAddress) {
  return connect(env, visitorAddress ? { 'Sb-Forwarded-For': visitorAddress } : {});
}

// ----- Sign up, log in, log out -----

// Both return a session.
export async function logIn(env, { email, password, visitorAddress }) {
  const answer = await connectFor(env, visitorAddress).auth.signInWithPassword({ email, password });
  return getLoginData(answer).session;
}

async function checkNewAccounts(env) {
  const anHourAgo = new Date(Date.now() - 60 * 60 * 1000).toISOString();
  const newest = getData(
    await connect(env)
      .from('customers')
      .select('id')
      .gte('created_at', anHourAgo)
      .limit(MOST_NEW_ACCOUNTS_AN_HOUR),
  );

  if (newest.length >= MOST_NEW_ACCOUNTS_AN_HOUR) {
    throw new CustomerError('Many people are signing up right now. Please try again in an hour.');
  }
}

export async function signUp(env, { name, email, password, visitorAddress }) {
  await checkNewAccounts(env);

  const { user } = getLoginData(
    await connect(env).auth.admin.createUser({ email, password, email_confirm: true }),
  );

  const saved = await connect(env).from('customers').insert({ id: user.id, name, email });
  if (saved.error) {
    await connect(env).auth.admin.deleteUser(user.id); // so they can try again
    getData(saved);
  }

  return logIn(env, { email, password, visitorAddress });
}

export async function logOut(env, accessToken) {
  await connect(env).auth.admin.signOut(accessToken, 'local');
}

// ----- Who is asking? -----

// An old or made-up token is normal. Supabase being down is not, so do not log people out then.
function stopIfDown(error) {
  if (error && !(error.status >= 400 && error.status < 500)) {
    throw new Error(`Login: ${error.message}`);
  }
}

// Returns the customer's row, or null when the token is old or made up.
export async function findCustomer(env, accessToken) {
  const { data, error } = await connect(env).auth.getUser(accessToken);
  stopIfDown(error);

  if (!data?.user) {
    return null;
  }

  return getData(
    await connect(env).from('customers').select('*').eq('id', data.user.id).maybeSingle(),
  );
}

// Returns a new session, or null when the customer has to log in again.
export async function renewSession(env, refreshToken, visitorAddress) {
  const { data, error } = await connectFor(env, visitorAddress).auth.refreshSession({
    refresh_token: refreshToken,
  });
  stopIfDown(error);

  return data?.session ?? null;
}

// ----- Forgotten passwords -----

// Emails a link that works once. Says nothing when the email has no account.
export async function sendPasswordLink(env, email) {
  if (!env.RESEND_API_KEY) {
    throw new CustomerError('We cannot send password emails yet. Please contact us.');
  }

  const customer = getData(
    await connect(env)
      .from('customers')
      .select('id, reset_email_at')
      .eq('email', email)
      .maybeSingle(),
  );
  const lastEmail = new Date(customer?.reset_email_at ?? 0);
  const minutesPassed = (Date.now() - lastEmail) / 60000;

  if (!customer || minutesPassed < MINUTES_BETWEEN_RESET_EMAILS) {
    return;
  }

  const { properties } = getLoginData(
    await connect(env).auth.admin.generateLink({ type: 'recovery', email }),
  );
  getData(
    await connect(env)
      .from('customers')
      .update({ reset_email_at: new Date().toISOString() })
      .eq('id', customer.id),
  );

  await sendEmail(env, {
    to: email,
    subject: 'Choose a new password',
    text: `Open this link to choose a new password. It works once, for about an hour.\n\n${env.SITE_ADDRESS}/account.html?reset=${properties.hashed_token}\n\nIf you did not ask for this, you can ignore it.`,
  });
}

// Changes the password, logs out every device and returns a new session.
export async function resetPassword(env, { token, password, visitorAddress }) {
  const { data, error } = await connectFor(env, visitorAddress).auth.verifyOtp({
    type: 'recovery',
    token_hash: token,
  });

  if (error || !data.session) {
    throw new CustomerError('This link is old or was already used. Please ask for a new one.');
  }

  getLoginData(await connect(env).auth.admin.updateUserById(data.user.id, { password }));
  await connect(env).auth.admin.signOut(data.session.access_token, 'global');

  return logIn(env, { email: data.user.email, password, visitorAddress });
}

// ----- Profile -----

export async function saveProfile(env, customerId, profile) {
  getData(await connect(env).from('customers').update(profile).eq('id', customerId));
}

// Removes the login, cars, mods and photos. Orders stay, because tax rules need them.
export async function deleteAccount(env, customerId) {
  const cars = getData(
    await connect(env).from('cars').select('id, car_photos(photo)').eq('customer_id', customerId),
  );

  await deletePhotos(
    env,
    cars.flatMap((car) => car.car_photos.map((row) => row.photo)),
  );
  getLoginData(await connect(env).auth.admin.deleteUser(customerId));
  getData(await connect(env).from('customers').delete().eq('id', customerId));
}
