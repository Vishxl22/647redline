// POST /api/stock
// Tells the website how many of each version are left.

import { settings } from '../../public/js/settings.js';
import { getStockLevels } from '../../services/database.js';
import { answer } from '../../services/replies.js';

export function onRequestPost({ env }) {
  return answer(async () => {
    const stock = {};

    for (const row of await getStockLevels(env)) {
      stock[row.sku] = {
        inStock: row.in_stock,
        // Small sales numbers stay private until they reach your limit.
        sold: row.sold >= settings.showSoldFrom ? row.sold : null,
      };
    }

    return stock;
  });
}
