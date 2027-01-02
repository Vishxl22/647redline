// Checks that run for every page in the public folder, including pages you add later.

import assert from 'node:assert/strict';
import { existsSync, readdirSync } from 'node:fs';
import { after, before, beforeEach, describe, test } from 'node:test';
import { openPage } from '../helpers/test-page.js';
import { TestShop } from '../helpers/test-shop.js';

const PUBLIC = new URL('../../public/', import.meta.url);
const WEBSITE = 'http://localhost:8788';
const pages = readdirSync(PUBLIC).filter((file) => file.endsWith('.html'));

let shop;

before(async () => {
  shop = await TestShop.open();
});

after(() => shop.close());
beforeEach(() => shop.reset());

// Every file and page this page points at on our own site.
function getOwnAddresses(page) {
  return page
    .findAll('[href], [src]')
    .map((element) => new URL(element.href || element.src, WEBSITE))
    .filter((url) => url.origin === WEBSITE && url.pathname !== '/');
}

for (const name of pages) {
  describe(name, () => {
    let page;

    beforeEach(async () => {
      page = await openPage(name);
    });

    test('has the header and the footer', () => {
      assert.ok(page.isShown('#site-header .logo'));
      assert.ok(page.isShown('#site-footer .footer-links'));
    });

    test('has a title', () => {
      assert.match(page.document.title, /647Redline/);
    });

    test('only points at files that exist', () => {
      for (const url of getOwnAddresses(page)) {
        const file = new URL(url.pathname.slice(1), PUBLIC);
        assert.ok(existsSync(file), `${name} points at ${url.pathname}, which is missing`);
      }
    });
  });
}
