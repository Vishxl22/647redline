// DATABASE
// The store's tables in Supabase. They are made by database/tables.sql.
// accounts.js (logins) and garage.js (cars) use connect() and getData() from this file.
//
// Supabase guide: https://supabase.com/docs/reference/javascript

import { createClient } from '@supabase/supabase-js';
import { CustomerError } from './replies.js';

const PHOTO_TYPES = { 'image/jpeg': 'jpg', 'image/png': 'png', 'image/webp': 'webp' };
const MAX_PHOTO_SIZE = 5 * 1024 * 1024; // 5 MB

export function connect(env, headers = {}) {
  return createClient(env.SUPABASE_URL, env.SUPABASE_SECRET_KEY, {
    auth: { persistSession: false, autoRefreshToken: false },
    global: { headers },
  });
}

// Supabase returns { data, error }. This gives back the data or stops with the error.
export function getData({ data, error }) {
  if (error) {
    throw new Error(`Database: ${error.message}`);
  }
  return data;
}

// ----- Stock -----

export async function getStockLevels(env) {
  return getData(await connect(env).from('stock_levels').select('sku, in_stock, sold'));
}

export async function addStockAlert(env, email, sku) {
  const result = await connect(env)
    .from('stock_alerts')
    .upsert({ email, sku }, { onConflict: 'email,sku', ignoreDuplicates: true });
  getData(result);
}

// ----- Orders -----

// Saves the order and takes the parts out of stock in one step.
// Returns the new order number.
export async function createOrder(env, order) {
  const { data, error } = await connect(env).rpc('create_order', {
    new_order: {
      name: order.address.name,
      email: order.address.email,
      phone: order.address.phone,
      street: order.address.street,
      city: order.address.city,
      province: order.address.province,
      postal_code: order.address.postalCode,
      car: order.car,
      shipping_name: order.shipping.name,
      shipping_price: order.shipping.price,
      needs_fit_check: order.needsFitCheck,
      agreement_version: order.agreement?.version ?? null,
      agreement_text: order.agreement?.text ?? null,
    },
    new_items: order.items.map((item) => ({
      sku: item.sku,
      product_id: item.product.id,
      product_name: item.product.name,
      option_text: item.optionText,
      quantity: item.quantity,
      price: item.price,
    })),
  });

  if (error?.message.includes('NOT_ENOUGH_STOCK')) {
    throw new CustomerError('Someone just bought the last one. Please check your cart.');
  }

  return getData({ data, error });
}

// Returns true the first time. Stripe can send the same message twice.
export async function markOrderPaid(env, orderNumber, paymentId, totalPaid) {
  return getData(
    await connect(env).rpc('mark_order_paid', {
      paid_order_number: orderNumber,
      stripe_payment: paymentId,
      amount_paid: totalPaid,
    }),
  );
}

export async function saveStripeFee(env, orderNumber, fee) {
  getData(
    await connect(env).from('orders').update({ stripe_fee: fee }).eq('order_number', orderNumber),
  );
}

// Puts the parts back in stock when a customer does not pay.
export async function cancelUnpaidOrder(env, orderNumber) {
  getData(await connect(env).rpc('cancel_unpaid_order', { unpaid_order_number: orderNumber }));
}

// Only for the server itself. Customers look up orders with findOrder below.
export async function getOrder(env, orderNumber) {
  return getData(
    await connect(env)
      .from('orders')
      .select('*, order_items(*)')
      .eq('order_number', orderNumber)
      .maybeSingle(),
  );
}

// The email must match too, so people cannot look up other customers' orders.
export async function findOrder(env, orderNumber, email) {
  const order = getData(
    await connect(env)
      .from('orders')
      .select('*, order_items(*)')
      .eq('order_number', orderNumber)
      .eq('email', email)
      .maybeSingle(),
  );

  if (!order) {
    throw new CustomerError('We could not find that order. Check the number and email.');
  }

  return order;
}

// ----- Photos -----

// Saves a customer photo in the private "customer-photos" bucket and returns its path.
export async function savePhoto(env, folder, photo) {
  const fileType = PHOTO_TYPES[photo?.type];

  if (!fileType) {
    throw new CustomerError('Please choose a JPG, PNG or WebP photo.');
  }
  if (photo.size > MAX_PHOTO_SIZE) {
    throw new CustomerError('That photo is over 5 MB. Please choose a smaller one.');
  }

  const path = `${folder}/${crypto.randomUUID()}.${fileType}`;
  const upload = await connect(env)
    .storage.from('customer-photos')
    .upload(path, photo, { contentType: photo.type });
  getData(upload);

  return path;
}

// Makes links that open private photos for one hour. Returns { path: link }.
export async function getPhotoLinks(env, paths) {
  if (paths.length === 0) {
    return {};
  }

  const rows = getData(
    await connect(env)
      .storage.from('customer-photos')
      .createSignedUrls(paths, 60 * 60),
  );
  return Object.fromEntries(rows.map((row) => [row.path, row.signedUrl]));
}

export async function deletePhotos(env, paths) {
  if (paths.length > 0) {
    getData(await connect(env).storage.from('customer-photos').remove(paths));
  }
}

export async function saveFitPhoto(env, orderNumber, path) {
  getData(
    await connect(env)
      .from('orders')
      .update({ fit_photo: path, fit_check: 'photo received' })
      .eq('order_number', orderNumber),
  );
}

// ----- Messages and reviews -----

export async function saveMessage(env, message) {
  getData(await connect(env).from('messages').insert(message));
}

export async function getApprovedReviews(env, productId) {
  return getData(
    await connect(env)
      .from('reviews')
      .select('name, car, stars, comment')
      .eq('product_id', productId)
      .eq('approved', true)
      .order('created_at', { ascending: false })
      .limit(20),
  );
}

export async function saveReview(env, review) {
  const { error } = await connect(env).from('reviews').insert(review);

  if (error?.code === '23505') {
    throw new CustomerError('You already reviewed this part.');
  }
  getData({ error });
}
