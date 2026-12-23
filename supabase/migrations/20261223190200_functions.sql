-- Logique métier. Chaque fonction verrouille les lignes qu'elle modifie :
-- deux téléphones qui valident en même temps ne peuvent pas ajouter deux cafés.
-- Les refus attendus sont renvoyés sous la forme {"ok": false, "reason": "..."}.

-- Suffixe secret de 4 caractères, sans 0/O ni 1/I pour rester lisible.
create function public.random_card_suffix() returns text
language sql volatile set search_path = ''
as $$
  select string_agg(
    substr('23456789ABCDEFGHJKLMNPQRSTUVWXYZ', (get_byte(r.bytes, i) & 31) + 1, 1), '' order by i)
  from (select uuid_send(gen_random_uuid()) as bytes) r, generate_series(0, 3) i
$$;

-- Génération interne d'un lot de cartes (seed et SQL Editor).
create function public.create_cards(p_business_id uuid, p_count integer) returns setof text
language plpgsql volatile security definer set search_path = ''
as $$
declare
  v_prefix text;
  v_last integer;
begin
  if p_count is null or p_count < 1 or p_count > 500 then
    raise exception 'invalid_count';
  end if;
  update public.businesses set last_card_number = last_card_number + p_count
    where id = p_business_id
    returning card_prefix, last_card_number into v_prefix, v_last;
  if not found then
    raise exception 'business_not_found';
  end if;
  return query
    insert into public.cards (code, business_id)
    select v_prefix || '-' || case when n < 10000 then lpad(n::text, 4, '0') else n::text end
           || '-' || public.random_card_suffix(), p_business_id
    from generate_series(v_last - p_count + 1, v_last) n
    returning code;
end $$;

-- Génération par le gérant connecté.
create function public.generate_cards(p_count integer) returns setof text
language plpgsql volatile security definer set search_path = ''
as $$
begin
  if not public.is_owner() then
    raise exception 'forbidden' using errcode = '42501';
  end if;
  return query select public.create_cards(public.my_business_id(), p_count);
end $$;

-- Ouverture de /c/<code>. Premier scan : crée « Client N » et active la carte.
-- Réservée au serveur (service role).
create function public.open_card(p_code text) returns jsonb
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

  select * into v_business from public.businesses where id = v_card.business_id;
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

-- +1 café, par un membre du staff connecté.
create function public.add_stamp(p_client_id uuid, p_card_code text default null) returns jsonb
language plpgsql volatile security definer set search_path = ''
as $$
declare
  v_client public.clients;
  v_business public.businesses;
  v_card_code text;
  v_last_stamp timestamptz;
  v_available_at timestamptz;
begin
  select * into v_client from public.clients
    where id = p_client_id and business_id = public.my_business_id() for update;
  if not found then
    return jsonb_build_object('ok', false, 'reason', 'forbidden');
  end if;
  select code into v_card_code from public.cards where client_id = v_client.id and status = 'active';
  if v_card_code is null or (p_card_code is not null and v_card_code <> upper(trim(p_card_code))) then
    return jsonb_build_object('ok', false, 'reason', 'card_inactive');
  end if;
  select * into v_business from public.businesses where id = v_client.business_id;

  if v_client.stamps >= v_business.stamps_required then
    return jsonb_build_object('ok', false, 'reason', 'reward_ready');
  end if;

  select max(created_at) into v_last_stamp from public.visits
    where client_id = v_client.id and type = 'stamp';
  v_available_at := v_last_stamp + make_interval(mins => v_business.stamp_cooldown_minutes);
  if v_available_at > clock_timestamp() then
    return jsonb_build_object('ok', false, 'reason', 'cooldown', 'available_at', v_available_at);
  end if;

  insert into public.visits (client_id, card_code, staff_user_id, type, created_at)
    values (v_client.id, v_card_code, auth.uid(), 'stamp', clock_timestamp());
  update public.clients
    set stamps = stamps + 1, total_visits = total_visits + 1, last_visit_at = clock_timestamp()
    where id = v_client.id returning * into v_client;
  return jsonb_build_object('ok', true, 'stamps', v_client.stamps);
end $$;

-- Utiliser la récompense : le compteur revient à 0.
create function public.redeem_reward(p_client_id uuid, p_card_code text default null) returns jsonb
language plpgsql volatile security definer set search_path = ''
as $$
declare
  v_client public.clients;
  v_required integer;
  v_card_code text;
begin
  select * into v_client from public.clients
    where id = p_client_id and business_id = public.my_business_id() for update;
  if not found then
    return jsonb_build_object('ok', false, 'reason', 'forbidden');
  end if;
  select code into v_card_code from public.cards where client_id = v_client.id and status = 'active';
  if v_card_code is null or (p_card_code is not null and v_card_code <> upper(trim(p_card_code))) then
    return jsonb_build_object('ok', false, 'reason', 'card_inactive');
  end if;
  select stamps_required into v_required from public.businesses where id = v_client.business_id;
  if v_client.stamps < v_required then
    return jsonb_build_object('ok', false, 'reason', 'not_enough_stamps');
  end if;

  insert into public.visits (client_id, card_code, staff_user_id, type, created_at)
    values (v_client.id, v_card_code, auth.uid(), 'reward_redeemed', clock_timestamp());
  update public.clients
    set stamps = 0, rewards_redeemed = rewards_redeemed + 1, last_visit_at = clock_timestamp()
    where id = v_client.id;
  return jsonb_build_object('ok', true, 'stamps', 0);
end $$;

-- Donner (ou retirer) un prénom. Les cafés ne changent pas.
create function public.rename_client(p_client_id uuid, p_first_name text, p_birthday date default null) returns jsonb
language plpgsql volatile security definer set search_path = ''
as $$
begin
  if not public.is_owner() then
    return jsonb_build_object('ok', false, 'reason', 'forbidden');
  end if;
  update public.clients set first_name = nullif(trim(p_first_name), ''), birthday = p_birthday
    where id = p_client_id and business_id = public.my_business_id();
  if not found then
    return jsonb_build_object('ok', false, 'reason', 'forbidden');
  end if;
  return jsonb_build_object('ok', true);
end $$;

-- Carte perdue : désactive l'ancien code et lie le nouveau à la même fiche.
-- Accepte le code complet ou sa partie visible (CHS-0012).
create function public.replace_card(p_client_id uuid, p_new_code text) returns jsonb
language plpgsql volatile security definer set search_path = ''
as $$
declare
  v_business_id uuid := public.my_business_id();
  v_input text := upper(trim(p_new_code));
  v_new public.cards;
  v_empty_client uuid;
begin
  if not public.is_owner() then
    return jsonb_build_object('ok', false, 'reason', 'forbidden');
  end if;
  perform 1 from public.clients where id = p_client_id and business_id = v_business_id for update;
  if not found then
    return jsonb_build_object('ok', false, 'reason', 'forbidden');
  end if;

  select * into v_new from public.cards
    where business_id = v_business_id
      and (code = v_input or regexp_replace(code, '-[^-]+$', '') = v_input)
    for update;
  if not found then
    return jsonb_build_object('ok', false, 'reason', 'unknown');
  end if;
  if v_new.client_id = p_client_id and v_new.status = 'active' then
    return jsonb_build_object('ok', false, 'reason', 'same_card');
  end if;

  if v_new.status = 'active' then
    -- La nouvelle carte a pu être scannée par erreur avant d'être liée :
    -- on reprend la carte si la fiche créée automatiquement n'a jamais servi.
    select c.id into v_empty_client from public.clients c
      where c.id = v_new.client_id and c.first_name is null
        and c.total_visits = 0 and c.rewards_redeemed = 0
        and not exists (select 1 from public.cards o where o.client_id = c.id and o.code <> v_new.code)
      for update;
  end if;
  if v_new.status = 'disabled' or (v_new.status = 'active' and v_empty_client is null) then
    return jsonb_build_object('ok', false, 'reason', 'card_used');
  end if;

  update public.cards set status = 'disabled' where client_id = p_client_id and status = 'active';
  update public.cards set client_id = p_client_id, status = 'active' where code = v_new.code;
  if v_empty_client is not null then
    delete from public.clients where id = v_empty_client;
  end if;
  return jsonb_build_object('ok', true, 'code', v_new.code);
end $$;

-- Désactiver une carte sans la remplacer tout de suite.
create function public.disable_card(p_code text) returns jsonb
language plpgsql volatile security definer set search_path = ''
as $$
begin
  if not public.is_owner() then
    return jsonb_build_object('ok', false, 'reason', 'forbidden');
  end if;
  update public.cards set status = 'disabled'
    where code = p_code and business_id = public.my_business_id();
  if not found then
    return jsonb_build_object('ok', false, 'reason', 'unknown');
  end if;
  return jsonb_build_object('ok', true);
end $$;

-- Liste des clients avec leur activité récente (sert à calculer les segments).
create function public.client_overview(p_window_days integer)
returns table (
  id uuid, number integer, first_name text, display_name text, stamps integer,
  total_visits integer, last_visit_at timestamptz, created_at timestamptz,
  recent_visits bigint, card_code text
)
language sql stable security invoker set search_path = ''
as $$
  select c.id, c.number, c.first_name, c.display_name, c.stamps,
    c.total_visits, c.last_visit_at, c.created_at,
    (select count(*) from public.visits v
      where v.client_id = c.id and v.type = 'stamp'
        and v.created_at >= now() - make_interval(days => p_window_days)),
    (select k.code from public.cards k where k.client_id = c.id and k.status = 'active')
  from public.clients c
  where c.business_id = (select public.my_business_id())
  order by c.last_visit_at desc nulls last, c.number desc
$$;

-- Chiffres clés du tableau de bord. La semaine commence le lundi, heure du Maroc.
create function public.dashboard_stats() returns jsonb
language sql stable security invoker set search_path = ''
as $$
  select jsonb_build_object(
    'clients', (select count(*) from public.clients where business_id = (select public.my_business_id())),
    'visits_this_week', (
      select count(*) from public.visits v
      where v.type = 'stamp'
        and v.created_at >= date_trunc('week', now() at time zone 'Africa/Casablanca') at time zone 'Africa/Casablanca'),
    'rewards_given', (
      select coalesce(sum(rewards_redeemed), 0) from public.clients
      where business_id = (select public.my_business_id()))
  )
$$;

revoke execute on function
  public.random_card_suffix(),
  public.create_cards(uuid, integer),
  public.open_card(text),
  public.generate_cards(integer),
  public.add_stamp(uuid, text),
  public.redeem_reward(uuid, text),
  public.rename_client(uuid, text, date),
  public.replace_card(uuid, text),
  public.disable_card(text),
  public.client_overview(integer),
  public.dashboard_stats()
from public, anon, authenticated;

grant execute on function public.create_cards(uuid, integer), public.open_card(text) to service_role;
grant execute on function
  public.generate_cards(integer),
  public.add_stamp(uuid, text),
  public.redeem_reward(uuid, text),
  public.rename_client(uuid, text, date),
  public.replace_card(uuid, text),
  public.disable_card(text),
  public.client_overview(integer),
  public.dashboard_stats()
to authenticated;
