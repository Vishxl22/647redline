// EMAIL
// This is the only file that sends email. It uses Resend: https://resend.com/docs
// Without RESEND_API_KEY nothing is sent, and the site keeps working.

import { settings } from '../public/js/settings.js';

export async function sendEmail(env, { to, subject, text, replyTo }) {
  if (!env.RESEND_API_KEY) {
    console.log(`Email is not set up, so this was not sent: ${subject}`);
    return;
  }

  // A failed email should not break an order, so only write it in the log.
  try {
    const response = await fetch('https://api.resend.com/emails', {
      method: 'POST',
      headers: {
        Authorization: `Bearer ${env.RESEND_API_KEY}`,
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        from: `${settings.shopName} <${env.EMAIL_FROM}>`,
        to: [to],
        subject,
        text,
        reply_to: replyTo,
      }),
    });

    if (!response.ok) {
      console.error(`Email failed: ${response.status} ${await response.text()}`);
    }
  } catch (error) {
    console.error(`Email failed: ${error.message}`);
  }
}

export function emailShop(env, subject, text, replyTo) {
  return sendEmail(env, { to: settings.contactEmail, subject, text, replyTo });
}
