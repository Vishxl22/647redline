// Customer details must stay private. Visitors use the "anon" role in Supabase and people who
// log in use "authenticated". These tests cover new tables by themselves.

import assert from 'node:assert/strict';
import { after, before, describe, test } from 'node:test';
import { TestDatabase } from '../helpers/test-database.js';

let database;

before(async () => {
  database = await TestDatabase.open();
});

after(() => database.close());

test('every table is locked with row level security', async () => {
  const open = await database.run(
    `select tablename from pg_tables where schemaname = 'public' and not rowsecurity`,
  );
  assert.deepEqual(open, [], 'Add "alter table ... enable row level security" to tables.sql');
});

test('every report follows the locks of its tables', async () => {
  const open = await database.run(
    `select relname from pg_class
     where relkind = 'v' and relnamespace = 'public'::regnamespace
       and not coalesce(reloptions, '{}') @> '{security_invoker=true}'`,
  );
  assert.deepEqual(open, [], 'Add "with (security_invoker = true)" to the view');
});

test('the photo folder is private', async () => {
  const folders = await database.run('select * from storage.buckets where public');
  assert.deepEqual(folders, []);
});

describe('a visitor without the secret key', () => {
  before(async () => {
    await database.setStock('spacer', 3);
    await database.run('set role anon');
  });

  after(() => database.run('reset role'));

  test('sees no rows', async () => {
    assert.deepEqual(await database.run('select * from stock'), []);
    assert.deepEqual(await database.run('select * from stock_levels'), []);
  });

  test('cannot add rows', async () => {
    const add = database.run(`insert into stock (sku, product_name) values ('x', 'x')`);
    await assert.rejects(add, /row-level security/);
  });

  const actions = [
    `select create_order('{}', '[]')`,
    `select mark_order_paid('647-1001', 'pi_test', 1)`,
    `select cancel_unpaid_order('647-1001')`,
  ];

  for (const action of actions) {
    test(`cannot run: ${action}`, async () => {
      await assert.rejects(database.run(action), /permission denied/);
    });
  }
});
