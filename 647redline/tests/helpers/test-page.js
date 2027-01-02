// Opens a real page from the public folder in a pretend browser (jsdom), runs its JavaScript,
// and lets a test click and type like a customer. It cannot see colours or layout.
//
//   const page = await openPage('product.html?id=plenum-spacer');
//   page.click('#add-button');
//   page.text('#buy-message');

import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { JSDOM } from 'jsdom';
import { addFakeAudio } from './fake-audio.js';
import { makeFormDataFor } from './fake-form-data.js';
import { addFakePictures } from './fake-pictures.js';

const PUBLIC = new URL('../../public/', import.meta.url);
const WEBSITE = 'http://localhost:8788/';
const WAIT_LIMIT = 5000; // milliseconds

// Browser features the site uses. Add a name here if a page needs one more.
const BROWSER_NAMES = ['document', 'localStorage', 'Event', 'Audio'];

let visits = 0;

// supabase-js warns when it sees a browser. Here the server and the pretend browser share
// one program, so the warning means nothing.
const realWarn = console.warn;
console.warn = (...words) => {
  if (!String(words[0]).includes('GoTrueClient')) {
    realWarn(...words);
  }
};

// Makes a browser feature available to the website's code.
function setGlobal(name, value) {
  Object.defineProperty(globalThis, name, { value, configurable: true, writable: true });
}

// jsdom keeps its own copy of each object behind the one we see.
function getInside(item) {
  const key = Object.getOwnPropertySymbols(item).find((symbol) => symbol.description === 'impl');
  return item[key];
}

export async function openPage(address, { width = 1200, keepStorage = true } = {}) {
  const url = new URL(address, WEBSITE);
  const html = readFileSync(new URL(url.pathname.slice(1), PUBLIC), 'utf8');
  const { window } = new JSDOM(html, { url: url.href });
  const oldStorage = keepStorage ? { ...globalThis.localStorage } : {};

  addFakeAudio(window);
  addFakePictures(window);
  window.HTMLElement.prototype.scrollIntoView = () => {}; // jsdom has no scrolling

  for (const name of BROWSER_NAMES) {
    setGlobal(name, window[name]);
  }
  setGlobal('FormData', makeFormDataFor(window));

  // The cart and car stay when a customer moves to another page.
  for (const [name, value] of Object.entries(oldStorage)) {
    window.localStorage.setItem(name, value);
  }

  const page = new TestPage(window, width);
  setGlobal('window', page.fakeWindow);
  setGlobal('requestAnimationFrame', (task) => page.frames.push(task));

  // "?visit=" makes Node.js run the page's file again each time, like a fresh visit.
  visits += 1;
  for (const script of window.document.querySelectorAll('script[type="module"]')) {
    const file = new URL(script.src).pathname.slice(1);
    await import(new URL(`${file}?visit=${visits}`, PUBLIC));
  }

  return page;
}

class TestPage {
  constructor(window, width) {
    this.document = window.document;
    this.window = window;
    this.frames = [];
    this.secondsPassed = 0;
    // A small window object, so a test can see where the page wanted to go.
    this.fakeWindow = {
      innerWidth: width,
      location: { search: window.location.search, href: window.location.href },
    };
  }

  // The address the page is on, or the one it sent the customer to.
  get address() {
    return this.fakeWindow.location.href;
  }

  // ----- Looking -----

  find(selector) {
    const element = this.document.querySelector(selector);
    assert.ok(element, `Nothing on the page matches ${selector}`);
    return element;
  }

  findAll(selector) {
    return [...this.document.querySelectorAll(selector)];
  }

  text(selector) {
    return this.find(selector).textContent.replace(/\s+/g, ' ').trim();
  }

  // False when the element, or anything around it, is hidden or missing.
  isShown(selector) {
    const element = this.document.querySelector(selector);
    return Boolean(element) && !element.closest('[hidden]');
  }

  // ----- Doing -----

  // Clicking a form's button checks the required boxes first, as a browser does.
  click(selector) {
    assert.ok(this.isShown(selector), `${selector} is hidden, so nobody could click it`);
    this.find(selector).click();
  }

  type(selector, value) {
    this.change(selector, value);
  }

  // Picks a line in a dropdown.
  choose(selector, value) {
    this.change(selector, value);
    assert.equal(this.find(selector).value, String(value), `${selector} has no choice ${value}`);
  }

  change(selector, value) {
    const element = this.find(selector);
    element.value = value;
    element.dispatchEvent(new this.window.Event('input', { bubbles: true }));
    element.dispatchEvent(new this.window.Event('change', { bubbles: true }));
  }

  addPhoto(selector, { name = 'photo.jpg', type = 'image/jpeg', size = 1000 } = {}) {
    const photo = new this.window.File([new Uint8Array(size)], name, { type });
    const box = this.find(selector);
    // Only a person can pick a file in a browser, so put it in jsdom's own list.
    getInside(box.files).push(getInside(photo));
    box.dispatchEvent(new this.window.Event('change', { bubbles: true }));
  }

  // Runs the animation for some seconds without really waiting.
  playFor(seconds) {
    for (let passed = 0; passed < seconds; passed += 0.1) {
      this.secondsPassed += 0.1;
      const tasks = this.frames.splice(0);
      tasks.forEach((task) => task(performance.now() + this.secondsPassed * 1000));
    }
  }

  // ----- Waiting -----

  // Waits until check() is true. Use it after anything that asks the server.
  async waitFor(check, whatFor) {
    const end = Date.now() + WAIT_LIMIT;

    while (!check()) {
      assert.ok(Date.now() < end, `Waited too long for ${whatFor}`);
      await new Promise((resolve) => setTimeout(resolve, 5));
    }
  }

  async waitForText(selector, text) {
    const getText = () => this.document.querySelector(selector)?.textContent ?? '';
    await this.waitFor(() => getText().includes(text), `"${text}" in ${selector}`);
  }

  async waitUntilShown(selector) {
    await this.waitFor(() => this.isShown(selector), `${selector} to show`);
  }
}
