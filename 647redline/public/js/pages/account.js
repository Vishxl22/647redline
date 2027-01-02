// Account page. It shows one box at a time:
//   log in, sign up, forgot password, new password (from the emailed link) or my details.

import {
  askForPasswordLink,
  deleteAccount,
  getProfile,
  logIn,
  logOut,
  resetPassword,
  saveProfile,
  signUp,
} from '../api.js';
import { getElement, runWithButton, showMessage } from '../helpers.js';
import { showLayout } from '../layout.js';
import { getFromAddress, goToPage } from '../navigation.js';
import { isLoggedIn, setLoggedIn } from '../storage.js';

const TITLES = {
  'log-in-box': 'Log in',
  'sign-up-box': 'Create an account',
  'forgot-box': 'Forgot your password?',
  'reset-box': 'Choose a new password',
  'details-box': 'My account',
};

function getValue(id) {
  return getElement(id).value.trim();
}

function showBox(boxId) {
  for (const id of Object.keys(TITLES)) {
    getElement(id).hidden = id !== boxId;
  }
  getElement('account-title').textContent = TITLES[boxId];
}

// Runs task when the form is sent, and shows any problem under the form.
function onSend(formId, task) {
  const form = getElement(formId);

  form.addEventListener('submit', (event) => {
    event.preventDefault();
    const message = form.querySelector('.message');
    runWithButton(form.querySelector('[type="submit"]'), message, () => task(message));
  });
}

function openGarage() {
  setLoggedIn(true);
  goToPage('garage.html');
}

function leave() {
  setLoggedIn(false);
  goToPage('index.html');
}

function showDetails(profile) {
  getElement('my-email').textContent = profile.email;
  getElement('my-name').value = profile.name ?? '';
  getElement('my-phone').value = profile.phone ?? '';
  getElement('my-street').value = profile.street ?? '';
  getElement('my-city').value = profile.city ?? '';
  getElement('my-province').value = profile.province ?? '';
  getElement('my-postal-code').value = profile.postalCode ?? '';
  showBox('details-box');
}

function addEvents() {
  for (const button of document.querySelectorAll('[data-show]')) {
    button.addEventListener('click', () => showBox(button.dataset.show));
  }

  onSend('log-in-form', async () => {
    await logIn(getValue('log-in-email'), getElement('log-in-password').value);
    openGarage();
  });

  onSend('sign-up-form', async () => {
    await signUp(
      getValue('sign-up-name'),
      getValue('sign-up-email'),
      getElement('sign-up-password').value,
    );
    openGarage();
  });

  onSend('forgot-form', async (message) => {
    await askForPasswordLink(getValue('forgot-email'));
    showMessage(
      message,
      'If that email has an account, a link is on its way. Check your spam too.',
    );
  });

  onSend('reset-form', async () => {
    await resetPassword(getFromAddress('reset'), getElement('reset-password').value);
    openGarage();
  });

  onSend('details-form', async (message) => {
    await saveProfile({
      name: getValue('my-name'),
      phone: getValue('my-phone'),
      street: getValue('my-street'),
      city: getValue('my-city'),
      province: getElement('my-province').value,
      postalCode: getValue('my-postal-code'),
    });
    showMessage(message, 'Saved.');
  });

  onSend('delete-form', async () => {
    await deleteAccount(getElement('delete-password').value);
    leave();
  });

  getElement('log-out').addEventListener('click', () => {
    runWithButton(getElement('log-out'), getElement('log-out-message'), async () => {
      await logOut();
      leave();
    });
  });
}

async function startPage() {
  showLayout();
  addEvents();

  if (getFromAddress('reset')) {
    showBox('reset-box');
    return;
  }

  // Show the login first. It changes to the details once the server says who this is.
  showBox('log-in-box');

  if (isLoggedIn()) {
    try {
      showDetails(await getProfile());
    } catch (error) {
      setLoggedIn(!error.needsLogin);
      showMessage(getElement('log-in-message'), error.message, 'bad');
    }
  }
}

startPage();
