// POST /api/reset-password
// Saves the new password from the emailed link and logs the customer in.

import { resetPassword } from '../../services/accounts.js';
import { answerWithLogin, getVisitorAddress } from '../../services/login-cookies.js';
import { readPassword, readText } from '../../services/replies.js';

export function onRequestPost({ request, env }) {
  return answerWithLogin(request, async () => {
    const data = await request.json();

    return resetPassword(env, {
      token: readText(data.token, 'link', 200),
      password: readPassword(data.password),
      visitorAddress: getVisitorAddress(request),
    });
  });
}
