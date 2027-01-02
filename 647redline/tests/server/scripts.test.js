// The scripts you run yourself: npm run add-stock-rows and npm run backup

import assert from 'node:assert/strict';
import { mkdtempSync, readdirSync, readFileSync, rmSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { after, before, beforeEach, test } from 'node:test';
import { products } from '../../public/data/products.js';
import { getVersions } from '../../public/js/shop-rules.js';
import { hideServerLog, TEST_KEYS, TestShop } from '../helpers/test-shop.js';

let shop;
let runs = 0;

before(async () => {
  Object.assign(process.env, TEST_KEYS);
  shop = await TestShop.open();
});

after(() => shop.close());
beforeEach(() => shop.reset());

// "?run=" makes Node.js run the file again each time.
function runScript(name) {
  runs += 1;
  return import(`../../scripts/${name}.js?run=${runs}`);
}

test('add-stock-rows adds every version at 0 and keeps the counts you set', async (t) => {
  hideServerLog(t);
  const skus = products.flatMap(getVersions).map((version) => version.sku);
  await shop.database.setStock(skus[0], 7);

  await runScript('add-stock-rows');
  const rows = await shop.database.run('select sku, in_stock from stock');

  assert.deepEqual(rows.map((row) => row.sku).sort(), [...skus].sort());
  assert.equal(await shop.database.getStock(skus[0]), 7);
  assert.equal(await shop.database.getStock(skus[1]), 0);
});

test('backup saves every table, and Excel cannot run customer text', async (t) => {
  hideServerLog(t);
  const oldFolder = process.cwd();
  const folder = mkdtempSync(join(tmpdir(), 'redline-'));
  await shop.database.run(
    `insert into messages (topic, name, email, message)
     values ('part', 'Zoë', 'zoe@example.com', '=1+1 "quoted"')`,
  );

  process.chdir(folder); // the script saves in the folder you run it from
  try {
    await runScript('backup');
  } finally {
    process.chdir(oldFolder);
  }

  const [day] = readdirSync(join(folder, 'backups'));
  const files = readdirSync(join(folder, 'backups', day));
  const messages = readFileSync(join(folder, 'backups', day, 'messages.csv'), 'utf8');
  rmSync(folder, { recursive: true });

  const tables = await shop.database.run(
    `select tablename from pg_tables where schemaname = 'public'`,
  );
  for (const { tablename } of tables) {
    assert.ok(files.includes(`${tablename}.csv`), `Add ${tablename} to TABLES in backup.js`);
  }
  assert.match(messages, /Zoë/);
  assert.match(messages, /"'=1\+1 ""quoted"""/);
});
