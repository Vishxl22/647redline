// POST /api/contact
// Saves a message from the contact page and emails it to the shop.

import { saveMessage, savePhoto } from '../../services/database.js';
import { emailShop } from '../../services/email.js';
import { answer, CustomerError, readEmail, readText } from '../../services/replies.js';

const TOPICS = ['part', 'labour', 'us-quote', 'return', 'warranty', 'other'];

export function onRequestPost({ request, env }) {
  return answer(async () => {
    const form = await request.formData();

    // Only robots fill in the hidden box. Pretend it worked.
    if (form.get('website')) {
      return { sent: true };
    }

    const topic = form.get('topic');
    if (!TOPICS.includes(topic)) {
      throw new CustomerError('Please choose what your message is about.');
    }

    const needsOrder = topic === 'return' || topic === 'warranty';
    const isUsQuote = topic === 'us-quote';
    const photo = form.get('photo');
    const hasPhoto = photo && typeof photo !== 'string' && photo.size > 0;

    if (topic === 'warranty' && !hasPhoto) {
      throw new CustomerError('Please add a photo of the broken part.');
    }

    const message = {
      topic,
      name: readText(form.get('name'), 'name', 100),
      email: readEmail(form.get('email')),
      order_number: readText(form.get('orderNumber'), 'order number', 20, needsOrder),
      car: readText(form.get('car'), 'car', 100, false),
      part: readText(form.get('part'), 'part', 100, false),
      us_address: isUsQuote ? readText(form.get('usAddress'), 'state and ZIP code', 100) : '',
      duty_choice: isUsQuote ? readText(form.get('duty'), 'duty', 50) : '',
      message: readText(form.get('message'), 'message', 3000),
    };
    message.photo = hasPhoto ? await savePhoto(env, 'messages', photo) : '';

    await saveMessage(env, message);

    const details = Object.entries(message)
      .filter(([, value]) => value)
      .map(([name, value]) => `${name}: ${value}`)
      .join('\n');
    await emailShop(env, `Website message: ${topic}`, details, message.email);

    return { sent: true };
  });
}
