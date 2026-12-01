create type public.workspace_role as enum ('owner', 'admin', 'editor', 'viewer');

create table public.profiles (
  id uuid primary key references auth.users (id) on delete cascade,
  email text unique,
  display_name text not null default '',
  role public.workspace_role not null default 'viewer',
  email_verified boolean not null default false,
  phone_number text,
  phone_verified boolean not null default false,
  created_at timestamptz not null default now()
);

create table public.whatsapp_verification_limits (
  user_id uuid primary key references public.profiles (id) on delete cascade,
  window_started_at timestamptz not null,
  attempt_count smallint not null check (attempt_count > 0)
);

revoke all on public.whatsapp_verification_limits from public, anon, authenticated;

create table public.workspace_products (
  id uuid primary key default gen_random_uuid(),
  name text not null,
  category text not null,
  visibility text not null default 'draft' check (visibility in ('live', 'private', 'draft')),
  url text,
  summary text not null,
  image_url text,
  problem text not null default '',
  built text not null default '',
  impact text not null default '',
  stack jsonb not null default '[]'::jsonb check (jsonb_typeof(stack) = 'array'),
  sort_order integer not null default 0,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create index workspace_products_visibility_sort_idx
  on public.workspace_products (visibility, sort_order);

create or replace function public.handle_auth_user_profile()
returns trigger
language plpgsql
security definer
set search_path = ''
as $$
begin
  if tg_op = 'INSERT' then
    insert into public.profiles (id, email, display_name, email_verified)
    values (
      new.id,
      new.email,
      coalesce(new.raw_user_meta_data ->> 'display_name', ''),
      new.email_confirmed_at is not null
    )
    on conflict (id) do nothing;
  else
    update public.profiles
    set email = new.email,
        email_verified = new.email_confirmed_at is not null
    where id = new.id;
  end if;
  return new;
end;
$$;

create trigger on_auth_user_created
  after insert on auth.users
  for each row execute function public.handle_auth_user_profile();

create trigger on_auth_user_email_or_confirmation_changed
  after update of email, email_confirmed_at on auth.users
  for each row execute function public.handle_auth_user_profile();

revoke all on function public.handle_auth_user_profile() from public, anon, authenticated;

create or replace function public.consume_whatsapp_verification_attempt(request_user_id uuid)
returns boolean
language plpgsql
security definer
set search_path = ''
as $$
declare
  attempts smallint;
begin
  insert into public.whatsapp_verification_limits as current_limit
    (user_id, window_started_at, attempt_count)
  values (request_user_id, now(), 1)
  on conflict (user_id) do update
  set window_started_at = case
        when current_limit.window_started_at <= now() - interval '15 minutes' then now()
        else current_limit.window_started_at
      end,
      attempt_count = case
        when current_limit.window_started_at <= now() - interval '15 minutes' then 1
        else least(current_limit.attempt_count + 1, 4)
      end
  returning attempt_count into attempts;
  return attempts <= 3;
end;
$$;

revoke all on function public.consume_whatsapp_verification_attempt(uuid) from public, anon, authenticated;
grant execute on function public.consume_whatsapp_verification_attempt(uuid) to service_role;

create or replace function public.has_workspace_role(required_roles public.workspace_role[])
returns boolean
language sql
stable
security definer
set search_path = ''
as $$
  select exists (
    select 1
    from public.profiles
    where id = (select auth.uid())
      and email_verified
      and phone_verified
      and role = any (required_roles)
  );
$$;

revoke all on function public.has_workspace_role(public.workspace_role[]) from public;
grant execute on function public.has_workspace_role(public.workspace_role[]) to authenticated;

alter table public.profiles enable row level security;
alter table public.workspace_products enable row level security;

revoke all on public.profiles from anon, authenticated;
grant select (id, email, display_name, role, email_verified, phone_verified, created_at)
  on public.profiles to authenticated;
grant update (display_name) on public.profiles to authenticated;

create policy "People can see their own profile and managers can see the team"
  on public.profiles
  for select
  to authenticated
  using (
    id = (select auth.uid())
    or public.has_workspace_role(array['owner', 'admin']::public.workspace_role[])
  );

create policy "People can update their own basic details"
  on public.profiles
  for update
  to authenticated
  using (id = (select auth.uid()))
  with check (id = (select auth.uid()));

revoke all on public.workspace_products from anon, authenticated;
grant select on public.workspace_products to anon, authenticated;
grant insert, update on public.workspace_products to authenticated;
grant delete on public.workspace_products to authenticated;

create policy "Visitors can see products selected for the public site"
  on public.workspace_products
  for select
  to anon, authenticated
  using (visibility in ('live', 'private'));

create policy "Team members can see every product"
  on public.workspace_products
  for select
  to authenticated
  using (public.has_workspace_role(array['owner', 'admin', 'editor', 'viewer']::public.workspace_role[]));

create policy "Editors can add products"
  on public.workspace_products
  for insert
  to authenticated
  with check (public.has_workspace_role(array['owner', 'admin', 'editor']::public.workspace_role[]));

create policy "Editors can update products"
  on public.workspace_products
  for update
  to authenticated
  using (public.has_workspace_role(array['owner', 'admin', 'editor']::public.workspace_role[]))
  with check (public.has_workspace_role(array['owner', 'admin', 'editor']::public.workspace_role[]));

create policy "Managers can remove products"
  on public.workspace_products
  for delete
  to authenticated
  using (public.has_workspace_role(array['owner', 'admin']::public.workspace_role[]));

insert into public.workspace_products
  (id, name, category, visibility, url, summary, image_url, problem, built, impact, stack, sort_order)
values
  (
    '00000000-0000-4000-8000-000000000001',
    'Ol Kalou Marketplace',
    'Commerce · PWA',
    'live',
    'https://olkalou-marketplace.onrender.com/',
    'A local online market where shops and farmers can offer goods and customers can order from their phones.',
    'https://images.unsplash.com/photo-1542838132-92c53300491e?auto=format&fit=crop&w=1500&q=85',
    'Local sellers needed a simple way to reach nearby buyers and group orders for farm produce.',
    'An online market for multiple sellers, with M-Pesa checkout and shared produce orders.',
    'Customers can find local goods and pay from their phones; sellers get one place to show what’s available.',
    '[{"label":"Works on phones","detail":"An app-like website customers can open or install"},{"label":"Many sellers","detail":"Separate shops in one local market"},{"label":"M-Pesa","detail":"Customer payments and confirmation"},{"label":"Shared orders","detail":"Tools for grouping farm produce orders"}]'::jsonb,
    1
  ),
  (
    '00000000-0000-4000-8000-000000000002',
    'NyumbaHub Kenya',
    'Property · Automation',
    'live',
    'https://nyumbahub-omega.vercel.app/',
    'A rental management tool for landlords and tenants, from moving in to keeping track of rent.',
    'https://images.unsplash.com/photo-1560518883-ce09059eeffa?auto=format&fit=crop&w=1500&q=85',
    'Landlords were keeping tenant details and incoming rent payments in separate places.',
    'A rental website for welcoming tenants, managing homes, and matching M-Pesa payments to rent.',
    'Landlords can see who lives where and which rent payments have arrived without piecing it together by hand.',
    '[{"label":"For tenants","detail":"A simple way to get started"},{"label":"For landlords","detail":"One view of homes and residents"},{"label":"M-Pesa","detail":"Rent payments matched to the right account"},{"label":"Records","detail":"Rental details kept together"}]'::jsonb,
    2
  ),
  (
    '00000000-0000-4000-8000-000000000003',
    'Makazi Property & Management Portal',
    'Property · Portal',
    'live',
    'https://makazi-demo.vercel.app/manage',
    'A property website for finding homes and a separate workspace for landlords to manage them.',
    'https://images.unsplash.com/photo-1600607687939-ce8a6c25118c?auto=format&fit=crop&w=1500&q=85',
    'Home seekers and landlords needed an easier way to find listings and keep property details current.',
    'A property listings website with landlord tools and rent collection reminders.',
    'People can browse homes while landlords manage listings and rent in one place.',
    '[{"label":"Home seekers","detail":"Browse property listings on any device"},{"label":"Landlords","detail":"Manage listings and property details"},{"label":"Rent","detail":"Keep payment follow-ups together"},{"label":"Access","detail":"A private area for property managers"}]'::jsonb,
    3
  ),
  (
    '00000000-0000-4000-8000-000000000004',
    'Nyandarua Sauti 2027',
    'Civic tech · Analytics',
    'live',
    'https://nyandarua-sauti-2027.vercel.app/#results',
    'A phone-friendly local information site for meeting candidates and seeing community poll results.',
    'https://images.unsplash.com/photo-1529107386315-e1a2ed48a620?auto=format&fit=crop&w=1500&q=85',
    'Residents needed one easy place to learn about candidates and see what their neighbours were saying.',
    'A mobile-friendly site with candidate profiles and up-to-date public poll results.',
    'Local civic information is easier to find and follow from a phone.',
    '[{"label":"On a phone","detail":"A website that adjusts to small screens"},{"label":"Candidates","detail":"Profiles and useful background"},{"label":"Community views","detail":"Poll results in easy-to-read charts"},{"label":"Updates","detail":"New results shown as they come in"}]'::jsonb,
    4
  ),
  (
    '00000000-0000-4000-8000-000000000005',
    'Nexus FX Execution & Risk Engine',
    'Fintech · Private build',
    'private',
    null,
    'A private trading dashboard that follows automated orders and checks that trading limits are respected.',
    'https://images.unsplash.com/photo-1611974789855-9c2a0a7236a3?auto=format&fit=crop&w=1500&q=85',
    'Automated trading needs clear checks and a useful screen to see what the software is doing.',
    'A private MetaTrader 5 trading connection with risk limits and a live monitoring screen.',
    'Operators can follow order activity and spot when a safety limit needs attention.',
    '[{"label":"Trading connection","detail":"Works with the MetaTrader 5 trading platform"},{"label":"Safety limits","detail":"Checks trade size before an order"},{"label":"Activity view","detail":"Shows what the system is doing"},{"label":"Operator screen","detail":"One place to monitor the private build"}]'::jsonb,
    5
  )
on conflict (id) do nothing;
