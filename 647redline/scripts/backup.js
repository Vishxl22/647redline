// Run with: npm run backup
// Saves every table as a CSV file in the backups folder. Open them in Excel.
// The files hold customer details, so keep them private.

import { mkdirSync, writeFileSync } from 'node:fs';
import { createClient } from '@supabase/supabase-js';

const TABLES = {
  // table name: a column that is different on every row
  sales_report: 'order_number',
  orders: 'order_number',
  order_items: 'id',
  stock: 'sku',
  stock_alerts: 'id',
  messages: 'id',
  reviews: 'id',
  customers: 'id',
  cars: 'id',
  car_photos: 'id',
  car_mods: 'id',
};
const PAGE_SIZE = 1000; // Supabase sends at most 1,000 rows at a time

const database = createClient(process.env.SUPABASE_URL, process.env.SUPABASE_SECRET_KEY);

async function readTable(table, sortColumn) {
  const rows = [];

  while (true) {
    const { data, error } = await database
      .from(table)
      .select('*')
      .order(sortColumn)
      .range(rows.length, rows.length + PAGE_SIZE - 1);

    if (error) {
      throw new Error(`${table}: ${error.message}`);
    }

    rows.push(...data);

    if (data.length < PAGE_SIZE) {
      return rows;
    }
  }
}

export function makeCsvCell(value) {
  let text = String(value ?? '');

  // Stops Excel from running customer text as a formula.
  if (typeof value === 'string' && /^[=+\-@\t\r]/.test(text)) {
    text = `'${text}`;
  }

  return `"${text.replaceAll('"', '""')}"`;
}

const folder = `backups/${new Date().toLocaleDateString('en-CA')}`;
mkdirSync(folder, { recursive: true });

for (const [table, sortColumn] of Object.entries(TABLES)) {
  const rows = await readTable(table, sortColumn);
  const headings = rows.length > 0 ? Object.keys(rows[0]) : [];
  const lines = [headings, ...rows.map((row) => Object.values(row))];
  const csv = lines.map((line) => line.map(makeCsvCell).join(',')).join('\n');

  writeFileSync(`${folder}/${table}.csv`, `\uFEFF${csv}`); // \uFEFF helps Excel read accents
  console.log(`${table}: ${rows.length} rows`);
}

console.log(`Saved in ${folder}`);
