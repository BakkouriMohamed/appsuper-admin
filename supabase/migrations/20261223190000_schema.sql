-- Appsuper : schéma de base (cafés, staff, clients, cartes, visites, notifications)

create table public.businesses (
  id uuid primary key default gen_random_uuid(),
  name text not null check (char_length(trim(name)) between 1 and 80),
  slug text not null unique check (slug ~ '^[a-z0-9-]+$'),
  card_prefix text not null unique check (card_prefix ~ '^[A-Z]{2,5}$'),
  stamps_required integer not null default 8 check (stamps_required between 1 and 50),
  reward_label text not null default '1 café offert' check (char_length(trim(reward_label)) between 1 and 80),
  stamp_cooldown_minutes integer not null default 30 check (stamp_cooldown_minutes between 0 and 1440),
  -- Compteurs internes : numérotation des clients et des cartes par café.
  last_client_number integer not null default 0,
  last_card_number integer not null default 0,
  created_at timestamptz not null default now()
);

create table public.staff (
  user_id uuid primary key references auth.users (id) on delete cascade,
  business_id uuid not null references public.businesses (id) on delete cascade,
  role text not null default 'staff' check (role in ('owner', 'staff')),
  email text not null,
  created_at timestamptz not null default now()
);
create index staff_business_id_idx on public.staff (business_id);

create table public.clients (
  id uuid primary key default gen_random_uuid(),
  business_id uuid not null references public.businesses (id) on delete cascade,
  number integer not null,
  first_name text check (char_length(trim(first_name)) between 1 and 60),
  display_name text not null generated always as (coalesce(first_name, 'Client ' || number::text)) stored,
  birthday date,
  stamps integer not null default 0 check (stamps >= 0),
  total_visits integer not null default 0,
  rewards_redeemed integer not null default 0,
  last_visit_at timestamptz,
  wallet_object_id text,
  created_at timestamptz not null default now(),
  unique (business_id, number)
);

create table public.cards (
  code text primary key,
  business_id uuid not null references public.businesses (id) on delete cascade,
  client_id uuid references public.clients (id) on delete set null,
  status text not null default 'unassigned' check (status in ('unassigned', 'active', 'disabled')),
  created_at timestamptz not null default now(),
  check (status <> 'active' or client_id is not null)
);
create index cards_business_id_idx on public.cards (business_id);
create index cards_client_id_idx on public.cards (client_id);
-- Une seule carte active par client.
create unique index cards_one_active_per_client_idx on public.cards (client_id) where status = 'active';

create table public.visits (
  id bigint generated always as identity primary key,
  client_id uuid not null references public.clients (id) on delete cascade,
  card_code text references public.cards (code) on delete set null,
  staff_user_id uuid references auth.users (id) on delete set null,
  type text not null check (type in ('stamp', 'reward_redeemed')),
  created_at timestamptz not null default now()
);
create index visits_client_created_idx on public.visits (client_id, created_at desc);

create table public.notifications (
  id uuid primary key default gen_random_uuid(),
  business_id uuid not null references public.businesses (id) on delete cascade,
  target text not null check (target in ('client', 'segment')),
  client_id uuid references public.clients (id) on delete cascade,
  segment text,
  title text not null check (char_length(trim(title)) between 1 and 60),
  body text not null check (char_length(trim(body)) between 1 and 300),
  status text not null default 'draft' check (status in ('draft', 'sent', 'failed')),
  sent_at timestamptz,
  created_at timestamptz not null default now(),
  check (
    (target = 'client' and client_id is not null and segment is null)
    or (target = 'segment' and segment is not null and client_id is null)
  )
);
create index notifications_business_idx on public.notifications (business_id, created_at desc);
