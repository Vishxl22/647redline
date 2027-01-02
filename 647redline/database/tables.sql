-- 647REDLINE DATABASE
-- Paste this whole file into Supabase > SQL Editor and press Run. Do it once.

-- ========== STOCK ==========

create table stock (
  sku text primary key,              -- example: vq37-intake--red
  product_name text not null,
  option_text text not null default '',
  in_stock integer not null default 0 check (in_stock >= 0)
);

create table stock_alerts (
  id bigint generated always as identity primary key,
  created_at timestamptz not null default now(),
  email text not null,
  sku text not null,
  emailed boolean not null default false,   -- tick this after you email them
  unique (email, sku)
);

-- ========== ORDERS ==========

create sequence order_number_counter start 1001;

create table orders (
  order_number text primary key default '647-' || nextval('order_number_counter'),
  created_at timestamptz not null default now(),
  paid_at timestamptz,
  status text not null default 'waiting for payment'
    check (status in ('waiting for payment', 'paid', 'shipped', 'delivered', 'returned', 'cancelled')),

  -- Customer
  name text not null,
  email text not null,
  phone text not null,
  street text not null,
  city text not null,
  province text not null,
  postal_code text not null,
  car text not null,

  -- Money, in Canadian dollars
  shipping_name text not null,
  shipping_price numeric(10, 2) not null,
  total_paid numeric(10, 2),
  stripe_fee numeric(10, 2),
  stripe_payment_id text,

  -- Shipping and fit
  tracking_link text not null default '',   -- paste the courier link here (https://...)
  fit_check text not null default 'not needed'
    check (fit_check in ('not needed', 'waiting for photo', 'photo received', 'approved', 'does not fit')),
  fit_photo text not null default '',

  -- What the customer agreed to for off-road parts
  agreement_version text,
  agreement_text text,
  agreed_at timestamptz
);

create table order_items (
  id bigint generated always as identity primary key,
  order_number text not null references orders (order_number),
  sku text not null,
  product_id text not null,
  product_name text not null,
  option_text text not null default '',
  quantity integer not null check (quantity > 0),
  price numeric(10, 2) not null             -- price for one
);

-- ========== MESSAGES AND REVIEWS ==========

create table messages (
  id bigint generated always as identity primary key,
  created_at timestamptz not null default now(),
  answered boolean not null default false,  -- tick this after you reply
  topic text not null,
  name text not null,
  email text not null,
  order_number text not null default '',
  car text not null default '',
  part text not null default '',
  us_address text not null default '',
  duty_choice text not null default '',
  message text not null,
  photo text not null default ''
);

create table reviews (
  id bigint generated always as identity primary key,
  created_at timestamptz not null default now(),
  approved boolean not null default false,  -- tick this to show it on the site
  order_number text not null references orders (order_number),
  product_id text not null,
  stars integer not null check (stars between 1 and 5),
  name text not null,
  car text not null default '',
  comment text not null,
  unique (order_number, product_id)
);

-- ========== ACCOUNTS AND MY GARAGE ==========
-- Passwords are not here. Supabase keeps them, see Authentication > Users.

create table customers (
  id uuid primary key,                      -- the same id as the Supabase login
  created_at timestamptz not null default now(),
  name text not null default '',
  email text not null,

  -- Saved delivery details, so the cart can fill them in
  phone text not null default '',
  street text not null default '',
  city text not null default '',
  province text not null default '',
  postal_code text not null default '',

  reset_email_at timestamptz                -- when we last emailed a password link
);

create table cars (
  id bigint generated always as identity primary key,
  customer_id uuid not null references customers (id) on delete cascade,
  model text not null,
  year integer not null,
  engine text not null,
  nickname text not null default '',
  description text not null default '',
  dyno_hp integer check (dyno_hp between 50 and 2000)  -- wheel hp from the owner's own dyno sheet
);

create table car_photos (
  id bigint generated always as identity primary key,
  car_id bigint not null references cars (id) on delete cascade,
  photo text not null                       -- where it is in Storage > customer-photos
);

create table car_mods (
  id bigint generated always as identity primary key,
  car_id bigint not null references cars (id) on delete cascade,
  kind text not null default 'other',       -- intakes, tune, wheels, carplay... or other
  brand text not null,                      -- 647Redline or any other brand
  part_name text not null,
  estimated_hp_low integer not null default 0 check (estimated_hp_low >= 0),
  estimated_hp_high integer not null default 0 check (estimated_hp_high >= estimated_hp_low),
  estimate_source text not null default 'owner guess'
    check (estimate_source in ('our estimate', 'dyno sheet', 'maker claim', 'owner guess'))
);

-- One power mod of each kind on a car, so its power is not counted twice.
-- Parts that add no power, such as lights, can be there more than once.
create unique index one_mod_of_each_kind
  on car_mods (car_id, kind) where kind <> 'other' and estimated_hp_high > 0;

-- ========== ACTIONS THE WEBSITE USES ==========

-- Saves an order and takes the parts out of stock.
-- If any part is sold out, nothing is saved.
create function create_order(new_order jsonb, new_items jsonb)
returns text
language plpgsql
set search_path = public
as $$
declare
  item jsonb;
  new_number text;
begin
  insert into orders (
    name, email, phone, street, city, province, postal_code, car,
    shipping_name, shipping_price, fit_check,
    agreement_version, agreement_text, agreed_at
  )
  values (
    new_order ->> 'name', new_order ->> 'email', new_order ->> 'phone',
    new_order ->> 'street', new_order ->> 'city', new_order ->> 'province',
    new_order ->> 'postal_code', new_order ->> 'car',
    new_order ->> 'shipping_name', (new_order ->> 'shipping_price')::numeric,
    case when (new_order ->> 'needs_fit_check')::boolean then 'waiting for photo' else 'not needed' end,
    new_order ->> 'agreement_version', new_order ->> 'agreement_text',
    case when new_order ->> 'agreement_text' is not null then now() end
  )
  returning order_number into new_number;

  -- Sorted, so two orders at the same moment cannot block each other.
  for item in select value from jsonb_array_elements(new_items) order by value ->> 'sku' loop
    update stock
    set in_stock = in_stock - (item ->> 'quantity')::integer
    where sku = item ->> 'sku' and in_stock >= (item ->> 'quantity')::integer;

    if not found then
      raise exception 'NOT_ENOUGH_STOCK';
    end if;

    insert into order_items (order_number, sku, product_id, product_name, option_text, quantity, price)
    values (
      new_number, item ->> 'sku', item ->> 'product_id', item ->> 'product_name',
      item ->> 'option_text', (item ->> 'quantity')::integer, (item ->> 'price')::numeric
    );
  end loop;

  return new_number;
end;
$$;

-- Returns true only the first time an order is marked as paid.
create function mark_order_paid(paid_order_number text, stripe_payment text, amount_paid numeric)
returns boolean
language plpgsql
set search_path = public
as $$
begin
  update orders
  set status = 'paid', paid_at = now(), stripe_payment_id = stripe_payment, total_paid = amount_paid
  where order_number = paid_order_number and status = 'waiting for payment';

  return found;
end;
$$;

-- Cancels an order that was never paid and puts the parts back in stock.
create function cancel_unpaid_order(unpaid_order_number text)
returns void
language plpgsql
set search_path = public
as $$
begin
  update orders set status = 'cancelled'
  where order_number = unpaid_order_number and status = 'waiting for payment';

  if found then
    update stock
    set in_stock = stock.in_stock + order_items.quantity
    from order_items
    where order_items.order_number = unpaid_order_number and order_items.sku = stock.sku;
  end if;
end;
$$;

-- ========== REPORTS ==========

-- Open this one to track sales. Each row is one part in one paid order.
-- "security_invoker" keeps the report as private as the tables behind it.
create view sales_report with (security_invoker = true) as
select
  (orders.paid_at at time zone 'America/Toronto')::date as sale_date,
  orders.order_number,
  order_items.product_name as part,
  order_items.option_text as options,
  order_items.quantity,
  order_items.price as price_each,
  order_items.price * order_items.quantity as part_total,
  orders.shipping_price as order_shipping,
  orders.total_paid as order_total,
  orders.stripe_fee as order_stripe_fee,
  orders.status,
  orders.fit_check,
  orders.name as customer,
  orders.province,
  orders.car
from orders
join order_items using (order_number)
where orders.status in ('paid', 'shipped', 'delivered', 'returned')
order by orders.paid_at desc;

-- Stock and real sales for each version. The website reads this.
create view stock_levels with (security_invoker = true) as
select
  stock.sku,
  stock.product_name,
  stock.option_text,
  stock.in_stock,
  coalesce(sum(order_items.quantity) filter (
    where orders.status in ('paid', 'shipped', 'delivered')
  ), 0)::integer as sold
from stock
left join order_items on order_items.sku = stock.sku
left join orders on orders.order_number = order_items.order_number
group by stock.sku;

-- ========== PRIVACY ==========
-- Locks every table. Only the server, which has the secret key, can read or change them.

alter table stock enable row level security;
alter table stock_alerts enable row level security;
alter table orders enable row level security;
alter table order_items enable row level security;
alter table messages enable row level security;
alter table reviews enable row level security;
alter table customers enable row level security;
alter table cars enable row level security;
alter table car_photos enable row level security;
alter table car_mods enable row level security;

revoke execute on function create_order(jsonb, jsonb) from public, anon, authenticated;
revoke execute on function mark_order_paid(text, text, numeric) from public, anon, authenticated;
revoke execute on function cancel_unpaid_order(text) from public, anon, authenticated;
grant execute on function create_order(jsonb, jsonb) to service_role;
grant execute on function mark_order_paid(text, text, numeric) to service_role;
grant execute on function cancel_unpaid_order(text) to service_role;

-- Private folder for customer photos.
insert into storage.buckets (id, name, public) values ('customer-photos', 'customer-photos', false);
