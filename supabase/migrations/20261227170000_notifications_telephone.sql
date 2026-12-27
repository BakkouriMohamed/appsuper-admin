-- Notifications sur le téléphone sans Google Wallet : le client les active depuis sa carte web.
-- Tout passe par le serveur (service role) : aucune policy, donc aucun accès depuis l'API.

-- Clés qui signent les envois. Créées par le serveur au premier usage, puis jamais changées :
-- les changer couperait les notifications de tous les clients.
create table public.push_keys (
  id boolean primary key default true check (id),
  public_key text not null,
  private_key text not null
);

-- Un appareil peut être abonné à plusieurs cafés, avec la même adresse.
create table public.push_subscriptions (
  client_id uuid not null references public.clients (id) on delete cascade,
  endpoint text not null check (char_length(endpoint) <= 1000),
  p256dh text not null,
  auth text not null,
  created_at timestamptz not null default now(),
  primary key (client_id, endpoint)
);

alter table public.push_keys enable row level security;
alter table public.push_subscriptions enable row level security;
revoke all on public.push_keys, public.push_subscriptions from anon, authenticated;
grant all on public.push_keys, public.push_subscriptions to service_role;
