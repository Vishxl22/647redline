// POST /api/log-in
// Checks the email and password.

import { logIn } from '../../services/accounts.js';
import { answerWithLogin, getVisitorAddress } from '../../services/login-cookies.js';
import { CustomerError, readEmail } from '../../services/replies.js';

export function onRequestPost({ request, env }) {
  return answerWithLogin(request, async () => {
    const data = await request.json();

    if (typeof data.password !== 'string' || data.password === '') {
      throw new CustomerError('Please enter your password.');
    }

    return logIn(env, {
      email: readEmail(data.email),
      password: data.password,
      visitorAddress: getVisitorAddress(request),
    });
  });
}
