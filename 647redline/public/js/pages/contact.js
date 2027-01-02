// Contact page. One form handles questions, labour, US quotes, returns and warranty claims.
// Links can open it ready to go: contact.html?topic=warranty&part=plenum-spacer

import { sendContactMessage } from '../api.js';
import { describeCar, escapeHtml, getElement, runWithButton, showMessage } from '../helpers.js';
import { showLayout } from '../layout.js';
import { getFromAddress } from '../navigation.js';
import { settings } from '../settings.js';
import { findProduct } from '../shop-rules.js';
import { getCar } from '../storage.js';

const MAX_PHOTO_SIZE = 5 * 1024 * 1024; // 5 MB

const INTROS = {
  part: 'Ask us anything about a part, or whether it fits your car.',
  labour:
    'Tell us your car and the part. We will send you a labour price. A local shop does the installation.',
  'us-quote': 'We quote US orders one at a time, with your choice on duty.',
  return: `Returns are open for ${settings.returnDays} days after delivery. Include your order number.`,
  warranty: 'Include your order number, what happened, and a photo of the broken part.',
  other: 'Send us a message and we will get back to you.',
};

function showContactDetails() {
  const email = escapeHtml(settings.contactEmail);
  const phones = settings.phoneNumbers
    .map((phone) => `<p><a href="tel:+1${phone.replaceAll('-', '')}">${escapeHtml(phone)}</a></p>`)
    .join('');

  getElement('contact-details').innerHTML = `
    ${email ? `<p><a href="mailto:${email}">${email}</a></p>` : ''}
    ${phones}
  `;
}

// Shows only the boxes that matter for the chosen topic.
function updateTopic() {
  const topic = getElement('topic').value;
  const needsOrder = topic === 'return' || topic === 'warranty';

  getElement('contact-intro').textContent = INTROS[topic];
  getElement('order-number').required = needsOrder;
  getElement('us-address').required = topic === 'us-quote';
  getElement('photo').required = topic === 'warranty';

  for (const label of document.querySelectorAll('[data-topics]')) {
    label.hidden = !label.dataset.topics.split(' ').includes(topic);
  }
}

function fillFromAddress() {
  const topic = getFromAddress('topic');
  const product = findProduct(getFromAddress('part'));
  const note = getFromAddress('note');
  const car = getCar();

  if (INTROS[topic]) {
    getElement('topic').value = topic;
  }
  if (product) {
    getElement('part').value = product.name;
  }
  if (note) {
    getElement('message').value = note; // the power chart sends the chosen setup here
  }
  if (car) {
    getElement('car').value = describeCar(car);
  }
}

async function sendMessage() {
  const form = getElement('contact-form');
  const photo = getElement('photo').files[0];

  if (photo && photo.size > MAX_PHOTO_SIZE) {
    throw new Error('That photo is over 5 MB. Please choose a smaller one.');
  }

  const answer = await sendContactMessage(new FormData(form));

  form.reset();
  updateTopic();
  showMessage(
    getElement('contact-message'),
    answer.demo ? 'Demo: the form works, but nothing was sent.' : 'Sent. We will reply by email.',
  );
}

showLayout();
showContactDetails();
fillFromAddress();
updateTopic();

getElement('topic').addEventListener('change', updateTopic);
getElement('contact-form').addEventListener('submit', (event) => {
  event.preventDefault();
  runWithButton(getElement('send-button'), getElement('contact-message'), sendMessage);
});
