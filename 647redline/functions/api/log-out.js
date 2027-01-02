// POST /api/log-out
// Logs this device out.

import { logOut } from '../../services/accounts.js';
import { answerWithLogout, getAccessToken } from '../../services/login-cookies.js';

export function onRequestPost({ request, env }) {
  return answerWithLogout(request, async () => {
    const accessToken = getAccessToken(request);

    if (accessToken) {
      await logOut(env, accessToken);
    }

    return { loggedOut: true };
  });
}
