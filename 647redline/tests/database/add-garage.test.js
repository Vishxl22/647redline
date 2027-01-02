// database/add-garage.sql updates a database that was made before accounts existed.

import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { after, before, test } from 'node:test';
import { TestDatabase } from '../helpers/test-database.js';

const UPDATE = readFileSync(new URL('../../database/add-garage.sql', import.meta.url), 'utf8');

// The garage tables as they were before.
const OLD_TABLES = `
  drop table car_mods, car_photos, cars, customers;
  create table customers (
    id uuid primary key, created_at timestamptz not null default now(),
    name text not null default '', email text not null
  );
  create table cars (
    id bigint generated always as identity primary key,
    customer_id uuid not null references customers (id) on delete cascade,
    model text not null, year integer not null, engine text not null,
    nickname text not null default '', description text not null default '',
    is_shopping_for boolean not null default false, is_public boolean not null default false
  );
  create table car_photos (
    id bigint generated always as identity primary key,
    car_id bigint not null references cars (id) on delete cascade, photo text not null
  );
  create table car_mods (
    id bigint generated always as identity primary key,
    car_id bigint not null references cars (id) on delete cascade,
    brand text not null, part_name text not null,
    estimated_hp_low integer, estimated_hp_high integer,
    estimate_source text not null default 'owner guess'
      check (estimate_source in ('dyno sheet', 'maker claim', 'owner guess'))
  );
`;

let database;

before(async () => {
  database = await TestDatabase.open();
});

after(() => database.close());

function readColumns() {
  return database.run(
    `select table_name, column_name, data_type, is_nullable, column_default
     from information_schema.columns
     where table_name in ('customers', 'cars', 'car_photos', 'car_mods')
       and column_name not in ('is_shopping_for', 'is_public') -- not used any more
     order by table_name, column_name`,
  );
}

test('an old database ends up the same as a new one', async () => {
  const wanted = await readColumns();

  await database.postgres.exec(OLD_TABLES);
  assert.notDeepEqual(await readColumns(), wanted);

  await database.postgres.exec(UPDATE);
  await database.postgres.exec(UPDATE); // twice does no harm
  assert.deepEqual(await readColumns(), wanted);

  await database.run(`
    with person as (
      insert into customers (id, email) values (gen_random_uuid(), 'a@example.com') returning id
    ), car as (
      insert into cars (customer_id, model, year, engine)
      select id, '350Z', 2005, 'VQ35DE' from person returning id
    )
    insert into car_mods (car_id, kind, brand, part_name, estimated_hp_high, estimate_source)
    select id, 'tune', 'x', 'x', 9, 'our estimate' from car`);
  const again = database.run(
    `insert into car_mods (car_id, kind, brand, part_name, estimated_hp_high)
     select car_id, kind, 'x', 'x', 9 from car_mods`,
  );
  await assert.rejects(again, /one_mod_of_each_kind/);
});
