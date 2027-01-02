// POST /api/sign-up
// Makes an account and logs the customer in.

import { signUp } from '../../services/accounts.js';
import { answerWithLogin, getVisitorAddress } from '../../services/login-cookies.js';
import { readEmail, readPassword, readText } from '../../services/replies.js';

export function onRequestPost({ request, env }) {
  return answerWithLogin(request, async () => {
    const data = await request.json();

    return signUp(env, {
      name: readText(data.name, 'name', 100),
      email: readEmail(data.email),
      password: readPassword(data.password),
      visitorAddress: getVisitorAddress(request),
    });
  });
}
