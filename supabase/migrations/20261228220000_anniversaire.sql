-- Offre d'anniversaire : chaque matin, le site crée une offre d'un jour pour les clients dont c'est
-- l'anniversaire et les prévient. L'équipe la valide au comptoir, une seule fois.

alter table public.businesses
  add column birthday_enabled boolean not null default true,
  add column birthday_percent integer not null default 20 check (birthday_percent between 1 and 100);
grant update (birthday_enabled, birthday_percent) on public.businesses to authenticated;

-- Le client donne le jour et le mois seulement. La colonne clients.birthday garde donc une année
-- sans importance (2000, bissextile pour accepter le 29 février).
create table public.birthday_offers (
  id uuid primary key default gen_random_uuid(),
  client_id uuid not null references public.clients (id) on delete cascade,
  offer_day date not null,
  percent integer not null check (percent between 1 and 100),
  -- Minuit, heure du Maroc.
  expires_at timestamptz not null,
  -- Vide tant qu'aucune notification n'est partie : le prochain passage réessaie.
  notified_at timestamptz,
  -- Dernier essai d'envoi : deux passages en même temps ne préviennent pas deux fois le même client.
  attempted_at timestamptz,
  redeemed_at timestamptz,
  redeemed_by uuid references auth.users (id) on delete set null,
  created_at timestamptz not null default now(),
  unique (client_id, offer_day)
);

alter table public.birthday_offers enable row level security;
revoke all on public.birthday_offers from anon, authenticated;
grant select on public.birthday_offers to authenticated;
grant all on public.birthday_offers to service_role;
create policy "staff lit les offres d'anniversaire" on public.birthday_offers for select to authenticated
  using (exists (
    select 1 from public.clients c
    where c.id = client_id and c.business_id = (select public.my_business_id())
  ));

-- L'offre utilisée apparaît dans l'historique du client.
alter table public.visits drop constraint visits_type_check;
alter table public.visits add constraint visits_type_check
  check (type in ('stamp', 'reward_redeemed', 'birthday_offer'));

-- Crée les offres du jour, puis renvoie celles dont le client n'est pas encore prévenu.
-- Peut être relancée sans risque : jamais deux offres pour le même anniversaire, et un client
-- n'est repris que 30 minutes après le dernier essai.
create function public.create_birthday_offers()
returns table (
  offer_id uuid, client_id uuid, first_name text, business_name text, percent integer,
  expires_at timestamptz, wallet_object_id text
)
language plpgsql volatile security definer set search_path = ''
as $$
#variable_conflict use_column
declare
  v_today date := (now() at time zone 'Africa/Casablanca')::date;
begin
  insert into public.birthday_offers (client_id, offer_day, percent, expires_at)
    select c.id, v_today, b.birthday_percent, (v_today + 1)::timestamp at time zone 'Africa/Casablanca'
    from public.clients c
    join public.businesses b on b.id = c.business_id
    where b.birthday_enabled and b.suspended_at is null
      and (
        to_char(c.birthday, 'MM-DD') = to_char(v_today, 'MM-DD')
        -- Né un 29 février : fêté le 28 les années sans 29.
        or (to_char(c.birthday, 'MM-DD') = '02-29' and to_char(v_today, 'MM-DD') = '02-28'
            and to_char(v_today + 1, 'MM-DD') = '03-01')
      )
      and exists (select 1 from public.cards k where k.client_id = c.id and k.status = 'active')
      -- Une date corrigée en cours d'année ne donne pas une deuxième offre.
      and not exists (
        select 1 from public.birthday_offers o where o.client_id = c.id and o.offer_day > v_today - 300)
    on conflict (client_id, offer_day) do nothing;

  return query
    with claimed as (
      update public.birthday_offers o set attempted_at = now()
      where o.offer_day = v_today and o.notified_at is null and o.redeemed_at is null
        and (o.attempted_at is null or o.attempted_at < now() - interval '30 minutes')
      returning o.*
    )
    select o.id, c.id, c.first_name, b.name, o.percent, o.expires_at, c.wallet_object_id
    from claimed o
    join public.clients c on c.id = o.client_id
    join public.businesses b on b.id = c.business_id
    where b.suspended_at is null;
end $$;

-- Offre validée au comptoir par un membre du staff. Elle n'ajoute pas de café et ne change pas le compteur.
create function public.redeem_birthday_offer(p_client_id uuid, p_card_code text default null) returns jsonb
language plpgsql volatile security definer set search_path = ''
as $$
declare
  v_card_code text;
  v_offer public.birthday_offers;
begin
  -- Le verrou sur le client évite deux validations en même temps.
  perform 1 from public.clients
    where id = p_client_id and business_id = public.my_business_id() for update;
  if not found then
    return jsonb_build_object('ok', false, 'reason', 'forbidden');
  end if;
  select code into v_card_code from public.cards where client_id = p_client_id and status = 'active';
  if v_card_code is null or (p_card_code is not null and v_card_code <> upper(trim(p_card_code))) then
    return jsonb_build_object('ok', false, 'reason', 'card_inactive');
  end if;
  select * into v_offer from public.birthday_offers
    where client_id = p_client_id and expires_at > now() order by offer_day desc limit 1;
  if not found then
    return jsonb_build_object('ok', false, 'reason', 'no_birthday_offer');
  end if;
  if v_offer.redeemed_at is not null then
    return jsonb_build_object('ok', false, 'reason', 'birthday_offer_used');
  end if;

  update public.birthday_offers set redeemed_at = now(), redeemed_by = auth.uid() where id = v_offer.id;
  insert into public.visits (client_id, card_code, staff_user_id, type, created_at)
    values (p_client_id, v_card_code, auth.uid(), 'birthday_offer', clock_timestamp());
  return jsonb_build_object('ok', true, 'percent', v_offer.percent);
end $$;

-- Même fonction qu'avant, avec l'anniversaire. Il est facultatif : l'ancien site continue de marcher
-- entre cette migration et la mise en ligne du nouveau code.
drop function public.register_client(text, text, text);
create function public.register_client(
  p_slug text, p_first_name text, p_phone text, p_birthday date default null
) returns jsonb
language plpgsql volatile security definer set search_path = ''
as $$
declare
  v_business public.businesses;
  v_client_id uuid;
  v_code text;
begin
  -- Le verrou sur le café évite deux clients avec le même numéro en même temps.
  select * into v_business from public.businesses where slug = p_slug for update;
  if not found then
    return jsonb_build_object('ok', false, 'reason', 'unknown');
  end if;
  if v_business.suspended_at is not null then
    return jsonb_build_object('ok', false, 'reason', 'suspended');
  end if;
  -- On ne rend jamais la carte existante : sinon, connaître un numéro suffirait pour la prendre.
  if exists (select 1 from public.clients where business_id = v_business.id and phone = p_phone) then
    return jsonb_build_object('ok', false, 'reason', 'phone_used');
  end if;
  -- Frein contre les robots, large pour un vrai café.
  if (select count(*) from public.clients
      where business_id = v_business.id and consent_at > now() - interval '10 minutes') >= 30 then
    return jsonb_build_object('ok', false, 'reason', 'busy');
  end if;

  update public.businesses set last_client_number = last_client_number + 1
    where id = v_business.id returning last_client_number into v_business.last_client_number;
  insert into public.clients (business_id, number, first_name, phone, birthday, consent_at)
    values (v_business.id, v_business.last_client_number, trim(p_first_name), p_phone, p_birthday, now())
    returning id into v_client_id;
  v_code := public.create_cards(v_business.id, 1);
  update public.cards set client_id = v_client_id, status = 'active', origin = 'inscription'
    where code = v_code;
  return jsonb_build_object('ok', true, 'code', v_code);
end $$;

revoke execute on function
  public.create_birthday_offers(),
  public.redeem_birthday_offer(uuid, text),
  public.register_client(text, text, text, date)
from public, anon, authenticated;
grant execute on function public.create_birthday_offers(), public.register_client(text, text, text, date)
  to service_role;
grant execute on function public.redeem_birthday_offer(uuid, text) to authenticated;
