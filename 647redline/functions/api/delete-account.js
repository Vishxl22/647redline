// POST /api/delete-account
// Deletes the account and garage. Asks for the password again, in case someone left
// their phone unlocked.

import { deleteAccount, logIn } from '../../services/accounts.js';
import { answerCustomer, getVisitorAddress } from '../../services/login-cookies.js';

export function onRequestPost(context) {
  return answerCustomer(context, async (customer) => {
    const data = await context.request.json();

    await logIn(context.env, {
      email: customer.email,
      password: String(data.password ?? ''),
      visitorAddress: getVisitorAddress(context.request),
    });
    await deleteAccount(context.env, customer.id);

    return { deleted: true };
  });
}
