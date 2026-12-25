-- Super-admin : le propriétaire d'Appsuper ajoute, suit et suspend les cafés depuis son propre site
-- (dossier superadmin/). Un café suspendu garde toutes ses données, mais son équipe n'y accède plus.

create table public.super_admins (
  user_id uuid primary key references auth.users (id) on delete cascade,
  created_at timestamptz not null default now()
);
-- Aucune policy : personne ne peut lire ou modifier cette liste depuis l'API, sauf le serveur.
alter table public.super_admins enable row level security;
revoke all on public.super_admins from anon, authenticated;
grant all on public.super_admins to service_role;

create function public.is_super_admin() returns boolean
language sql stable security definer set search_path = ''
as $$ select exists (select 1 from public.super_admins where user_id = (select auth.uid())) $$;

alter table public.businesses add column suspended_at timestamptz;

-- Toutes les règles d'accès passent par ces deux fonctions : un café suspendu est donc bloqué partout.
create or replace function public.my_business_id() returns uuid
language sql stable security definer set search_path = ''
as $$
  select s.business_id from public.staff s
  join public.businesses b on b.id = s.business_id
  where s.user_id = (select auth.uid()) and b.suspended_at is null
$$;

create or replace function public.is_owner() returns boolean
language sql stable security definer set search_path = ''
as $$
  select exists (
    select 1 from public.staff s
    join public.businesses b on b.id = s.business_id
    where s.user_id = (select auth.uid()) and s.role = 'owner' and b.suspended_at is null
  )
$$;

-- Même fonction qu'avant, avec le refus « suspended » avant toute création de client.
create or replace function public.open_card(p_code text) returns jsonb
language plpgsql volatile security definer set search_path = ''
as $$
declare
  v_card public.cards;
  v_business public.businesses;
  v_client public.clients;
  v_number integer;
begin
  select * into v_card from public.cards where code = upper(trim(p_code)) for update;
  if not found then
    return jsonb_build_object('ok', false, 'reason', 'unknown');
  end if;

  select * into v_business from public.businesses where id = v_card.business_id;
  if v_business.suspended_at is not null then
    return jsonb_build_object('ok', false, 'reason', 'suspended',
      'business_name', v_business.name, 'business_slug', v_business.slug);
  end if;

  if v_card.status = 'unassigned' then
    update public.businesses set last_client_number = last_client_number + 1
      where id = v_card.business_id returning last_client_number into v_number;
    insert into public.clients (business_id, number) values (v_card.business_id, v_number)
      returning * into v_client;
    update public.cards set client_id = v_client.id, status = 'active' where code = v_card.code
      returning * into v_card;
  else
    select * into v_client from public.clients where id = v_card.client_id;
  end if;

  if v_card.status = 'disabled' then
    return jsonb_build_object('ok', false, 'reason', 'disabled',
      'business_name', v_business.name, 'business_slug', v_business.slug);
  end if;

  return jsonb_build_object(
    'ok', true,
    'code', v_card.code,
    'business_id', v_business.id,
    'business_name', v_business.name,
    'business_slug', v_business.slug,
    'stamps_required', v_business.stamps_required,
    'reward_label', v_business.reward_label,
    'client_id', v_client.id,
    'display_name', v_client.display_name,
    'stamps', v_client.stamps
  );
end $$;

-- Crée le café et son gérant ensemble : si l'un échoue, rien n'est créé.
create function public.create_business(
  p_name text, p_slug text, p_card_prefix text, p_stamps_required integer, p_reward_label text,
  p_owner_id uuid, p_owner_email text
) returns jsonb
language plpgsql volatile security definer set search_path = ''
as $$
declare
  v_slug text := p_slug;
  v_id uuid;
begin
  if exists (select 1 from public.businesses where card_prefix = p_card_prefix) then
    return jsonb_build_object('ok', false, 'reason', 'prefix_taken');
  end if;
  if exists (select 1 from public.businesses where slug = v_slug) then
    v_slug := v_slug || '-' || lower(p_card_prefix);
  end if;
  insert into public.businesses (name, slug, card_prefix, stamps_required, reward_label)
    values (p_name, v_slug, p_card_prefix, p_stamps_required, p_reward_label)
    returning id into v_id;
  insert into public.staff (user_id, business_id, role, email)
    values (p_owner_id, v_id, 'owner', p_owner_email);
  return jsonb_build_object('ok', true, 'id', v_id);
end $$;

-- Tous les cafés avec leur activité, les plus récents en premier.
create function public.business_overview()
returns table (
  id uuid, name text, card_prefix text, created_at timestamptz, suspended_at timestamptz,
  clients bigint, cards bigint, visits_30d bigint, last_visit_at timestamptz
)
language sql stable security invoker set search_path = ''
as $$
  select b.id, b.name, b.card_prefix, b.created_at, b.suspended_at,
    (select count(*) from public.clients c where c.business_id = b.id),
    (select count(*) from public.cards k where k.business_id = b.id),
    (select count(*) from public.visits v join public.clients c on c.id = v.client_id
      where c.business_id = b.id and v.type = 'stamp' and v.created_at >= now() - interval '30 days'),
    (select max(c.last_visit_at) from public.clients c where c.business_id = b.id)
  from public.businesses b
  order by b.created_at desc
$$;

revoke execute on function
  public.is_super_admin(),
  public.create_business(text, text, text, integer, text, uuid, text),
  public.business_overview()
from public, anon, authenticated;
grant execute on function public.is_super_admin() to authenticated, service_role;
grant execute on function
  public.create_business(text, text, text, integer, text, uuid, text),
  public.business_overview()
to service_role;
