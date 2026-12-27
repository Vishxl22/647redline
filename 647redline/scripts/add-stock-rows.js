// Run with: npm run add-stock-rows
// Adds a stock row, starting at 0, for each new version of a part in products.js.
// Stock counts that are already in the database do not change.

import { createClient } from '@supabase/supabase-js';
import { products } from '../public/data/products.js';
import { getVersions } from '../public/js/shop-rules.js';

const database = createClient(process.env.SUPABASE_URL, process.env.SUPABASE_SECRET_KEY);
const rows = [];

for (const product of products) {
  for (const version of getVersions(product)) {
    rows.push({ sku: version.sku, product_name: product.name, option_text: version.optionText });
  }
}

const { error } = await database
  .from('stock')
  .upsert(rows, { onConflict: 'sku', ignoreDuplicates: true });

if (error) {
  throw new Error(error.message);
}

console.log(
  `Checked ${rows.length} versions. Now set each count in Supabase > Table Editor > stock.`,
);
