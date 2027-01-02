-- ADDS ACCOUNTS AND MY GARAGE TO A DATABASE YOU ALREADY HAVE
-- Only for a database made before January 2027. A new database gets all of this from tables.sql.
-- Paste this into Supabase > SQL Editor and press Run. Running it twice does no harm.

alter table customers
  add column if not exists phone text not null default '',
  add column if not exists street text not null default '',
  add column if not exists city text not null default '',
  add column if not exists province text not null default '',
  add column if not exists postal_code text not null default '',
  add column if not exists reset_email_at timestamptz;

alter table cars
  add column if not exists dyno_hp integer check (dyno_hp between 50 and 2000);

alter table car_mods
  add column if not exists kind text not null default 'other';

update car_mods set estimated_hp_low = 0 where estimated_hp_low is null;
update car_mods set estimated_hp_high = estimated_hp_low where estimated_hp_high is null;

alter table car_mods
  alter column estimated_hp_low set default 0,
  alter column estimated_hp_low set not null,
  alter column estimated_hp_high set default 0,
  alter column estimated_hp_high set not null,
  drop constraint if exists car_mods_estimate_source_check,
  add constraint car_mods_estimate_source_check
    check (estimate_source in ('our estimate', 'dyno sheet', 'maker claim', 'owner guess'));

drop index if exists one_mod_of_each_kind;
create unique index one_mod_of_each_kind
  on car_mods (car_id, kind) where kind <> 'other' and estimated_hp_high > 0;
