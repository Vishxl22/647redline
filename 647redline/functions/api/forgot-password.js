// POST /api/forgot-password
// Emails a link to choose a new password.

import { sendPasswordLink } from '../../services/accounts.js';
import { answer, readEmail } from '../../services/replies.js';

export function onRequestPost({ request, env }) {
  return answer(async () => {
    const data = await request.json();
    await sendPasswordLink(env, readEmail(data.email));

    // The same answer every time. It does not say whether the email has an account.
    return { sent: true };
  });
}
