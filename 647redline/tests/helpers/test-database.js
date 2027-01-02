// A real Postgres database that lives in memory. It is built from database/tables.sql,
// so the tests use the same tables and actions as Supabase. Nothing is saved to disk.

import { readFileSync } from 'node:fs';
import { PGlite } from '@electric-sql/pglite';

const TABLES_FILE = new URL('../../database/tables.sql', import.meta.url);

// Supabase makes these before you run tables.sql, so the test database needs them too.
const SUPABASE_SETUP = `
  create role anon;
  create role authenticated;
  create role service_role bypassrls;
  create schema storage;
  create table storage.buckets (id text primary key, name text, public boolean);
  alter default privileges in schema public
    grant all on tables to anon, authenticated, service_role;
`;

export class TestDatabase {
  static async open() {
    const postgres = new PGlite();
    await postgres.exec(SUPABASE_SETUP);
    await postgres.exec(readFileSync(TABLES_FILE, 'utf8'));

    return new TestDatabase(postgres);
  }

  constructor(postgres) {
    this.postgres = postgres;
  }

  // Runs SQL and returns the rows. Use $1, $2 for values.
  async run(sql, values = []) {
    const { rows } = await this.postgres.query(sql, values);
    return rows;
  }

  // The same, when you expect one row.
  async getOne(sql, values) {
    const rows = await this.run(sql, values);
    return rows[0];
  }

  async setStock(sku, count) {
    await this.run(
      `insert into stock (sku, product_name, in_stock) values ($1, $1, $2)
       on conflict (sku) do update set in_stock = $2`,
      [sku, count],
    );
  }

  async getStock(sku) {
    const row = await this.getOne('select in_stock from stock where sku = $1', [sku]);
    return row.in_stock;
  }

  // Empties every table, including tables you add later. Order numbers start at 647-1001 again.
  async reset() {
    const tables = await this.run(`select tablename from pg_tables where schemaname = 'public'`);
    const names = tables.map((table) => `"${table.tablename}"`).join(', ');

    await this.run(`truncate ${names} restart identity cascade`);
    await this.run('alter sequence order_number_counter restart');
  }

  async close() {
    await this.postgres.close();
  }
}
