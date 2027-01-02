# 647Redline store

A store made with plain HTML, CSS and JavaScript. It has no framework.

## See it on your computer

**Quick way:** in VS Code, right-click `public/index.html` and choose **Open with Live Server**.
Do not double-click the file. The browser blocks JavaScript modules that way.

**With the server too:** install [Node.js](https://nodejs.org), open a terminal in this folder, and run:

```
npm install
npm start
```

Then open http://localhost:8788.

## Test it

Run this any time, and always before `npm run deploy`:

```
npm install
npm test
```

You need `npm install` only the first time. A green tick means it works. A red cross shows what broke and where.
Nothing real is charged, emailed or saved, and you do not need any keys.

| Folder in `tests/` | What it checks |
| --- | --- |
| `parts/` | Every part in `products.js`: details, files, fit, page and buying it. New parts are tested by themselves |
| `pages/` | Each page, clicked through like a customer |
| `server/` | Each request in `functions/api`, and the scripts |
| `database/` | Stock, payments and privacy in `tables.sql`, on a real test database |
| `rules/` | Prices, sales, fit, cart, shipping and settings |
| `helpers/` | Shared tools: the test store, pretend Stripe and email, made-up parts |

**Run one file:** `node --test tests/pages/cart.test.js`

**Add a test for one part:** copy `tests/parts/plenum-spacer.test.js` and change the part's id and the checks.

**Add a check for every part:** make a file in `tests/parts/checks` like the others, then add it to the list in `index.js` there.

**Add a test for something else:** make a file that ends in `.test.js` in the folder that fits. `npm test` finds it.

The tests do not see how the site looks, and they do not talk to the real Stripe, Supabase, Shippo or Resend.
Still look at the page, and do the test card purchase in step 9 below before you launch.

## Where to change things

| To change | Open |
| --- | --- |
| Phone, email, shipping prices, returns, on/off switches | `public/js/settings.js` |
| Parts, prices, sales, warranty, colours, photos, box sizes and weights | `public/data/products.js` |
| Cars in the picker and garage | `public/data/cars.js` |
| Estimated power, and prices of parts we do not sell | `public/data/power-estimates.js` |
| Colours of the site | `public/css/colours.css` |
| Header and footer | `public/js/layout.js` |
| Front page photo | `FRONT_PHOTO` at the top of `public/js/pages/home.js` |
| Wording of the thank you email after an order | `services/order-email.js` |
| Returns, warranty and privacy wording | `public/policies.html` |
| Stock counts, orders, messages, reviews, customers, cars | Supabase > Table Editor |

## Where the code is

```
public/              everything a visitor's browser loads
  data/              products and cars
  js/pages/          one file for each page
  js/product/        the interactive pieces of the product page
  js/garage/         the pieces of My Garage: car form, photos, mods and power
  js/power-math.js   adds up power and prices for the product page and My Garage
  js/shop-rules.js   prices, sales and fit (the server uses this too)
  js/api.js          sends requests to the server
  js/demo-api.js     pretend server for demo mode
  js/demo-garage.js  pretend accounts and garage for demo mode
functions/api/       one file for each request the server answers
services/            the only files that talk to outside companies, and the checks they need
  payments.js        Stripe
  shipping.js        Shippo or flat prices
  database.js        Supabase: stock, orders, messages, reviews and photos
  accounts.js        Supabase: sign up, log in and password links
  garage.js          Supabase: customers' cars, mods and photos
  login-cookies.js   keeps people logged in and checks who is asking
  email.js           Resend
  order-email.js     the thank you email after an order
database/tables.sql  creates the database
database/add-garage.sql  only for a database made before January 2027
scripts/             backup and stock setup
tests/               checks that everything works (npm test)
```

## Common jobs

**Add a photo:** put it in `public/media/products`, then write its path in that part's `photos` list,
for example `file: 'media/products/spacer-front.jpg'`.

**Add an install PDF:** put it in `public/media/pdfs`, then set `installPdf`. The button appears by itself.

**Put a part on sale:** set `sale: { price: 150, starts: '2027-02-01', ends: '2027-02-14' }`.

**Add a real dyno run:** make a CSV like `public/media/dyno/sample-run.csv`, set `file`, set `sample: false`,
and add the sound clip to `sound`. The `seconds` column is the time in the clip at that RPM.

**Add a part or colour:** copy a block in `products.js`, then run `npm run add-stock-rows` and set the count in Supabase.

**See sales:** open `sales_report` in Supabase. You can sort it and export it as a CSV.

**Order emails:** after a customer pays, they get a thank you email with their order number, parts, total and address, and
you get a short one. Nothing is sent until you own a domain, verify it in Resend, and set `RESEND_API_KEY` and `EMAIL_FROM`.
Customers can reply, and it goes to `contactEmail` in `settings.js`.

**Ship an order:** in the `orders` table, paste the courier link into `tracking_link` and set `status` to `shipped`.

**Q50 fit check:** customer photos are in Supabase > Storage > `customer-photos`. Set `fit_check` to `approved` before you ship.

**Back in stock:** email the people in `stock_alerts`, then tick `emailed`. The site does not send these by itself yet.

**Return a part:** refund it in Stripe, set the order to `returned`, and add the part back to `stock` yourself.

**Back up:** run `npm run backup` every week. The free Supabase plan keeps no backups.

## Go live

1. **Supabase:** make a free project. Paste `database/tables.sql` into the SQL Editor and run it once.
2. **Secret keys:** copy `.dev.vars.example` to `.dev.vars` if you do not have it, and fill it in. Start with Stripe's test keys.
   Use the key that starts with `sb_secret_`. The login needs it.
3. **Accounts:** in Supabase, open Authentication > Rate Limits and turn on **Enable IP address forwarding**. Without it,
   one person guessing passwords can block everyone from logging in. Password reset emails also need the Resend key.
4. **Stock:** run `npm run add-stock-rows`, then set the counts in Supabase.
5. **Products:** put in real prices and set `sample: false` on each part you sell.
6. **Settings:** set `demoMode: false`, `demoAccounts: false` and `showEmptySlots: false`.
7. **Cloudflare:** run `npm run deploy`. In the Cloudflare dashboard, add your domain and every key from `.dev.vars`
   (Settings > Variables and Secrets, and choose the type **Secret** for each one). Set `SITE_ADDRESS` to your domain, starting with `https://`. Deploy again.
8. **Stripe:** add a webhook to `https://your-domain/api/stripe-webhook` for `checkout.session.completed` and
   `checkout.session.expired`. Copy its signing secret into `STRIPE_WEBHOOK_SECRET`.
9. **Test:** buy something with [Stripe's test card](https://docs.stripe.com/testing). Check the order, stock and email.
   Then switch to the live keys.

Before you turn on `offRoadParts.show`, get your answers from the lawyer and the payment company.

## My Garage

Customers make an account with an email and password. They save their cars, photos and mods from any brand, and each
car shows its estimated power, the parts it could add, the total price and the price per hp.

**Real or pretend accounts:** `demoAccounts` in `settings.js`. `false` saves accounts in Supabase, also while the store is
still in demo mode. With `true`, any email and password works and everything stays in your browser. Use `true` when you
open the site with Live Server, because that has no server for real accounts.

**Already ran `tables.sql` before January 2027?** Paste `database/add-garage.sql` into the SQL Editor and run it. Real
accounts do not work without it.

**Change the power numbers or a price we do not sell for:** edit `public/data/power-estimates.js`. Keep the source with
every number. A mod with a `productId` uses the price in `products.js`, including sales. A mod with `askUs: true` has no
price and shows a "Message us" link, like the tune. `note` is the text people see with the mod.

**Add a kind of mod without power, like wheels or CarPlay:** add a line to `public/data/mod-kinds.js`.

**Change a default car picture:** put it in `public/media/cars` and set `picture` in `public/data/cars.js`. Write where it
is from in the `README.txt` of that folder.

**Add an engine:** copy one of the blocks in that file, then add it to the list at the bottom. Cars with an engine that
is not there still work, but have no chart.

**See a customer's garage:** in Supabase, open `customers`, `cars` and `car_mods`. Their photos are in
Storage > `customer-photos` > `cars`. Passwords are never visible, not even to you.

**A customer wants their account deleted:** they can do it on the account page.

**Power is an estimate.** Never call it a dyno result, and do not promise a number.
