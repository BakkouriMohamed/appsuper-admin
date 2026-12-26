-- Inscription par le client lui-même : il touche la plaque NFC du comptoir (ou scanne son QR code),
-- écrit son prénom et son téléphone, et reçoit une carte. Un lien par café : /rejoindre/<slug>.

alter table public.clients
  add column phone text check (phone ~ '^\+[1-9][0-9]{7,14}$'),
  -- Date de l'accord du client pour l'utilisation de ses données.
  add column consent_at timestamptz;
create unique index clients_business_phone_idx on public.clients (business_id, phone) where phone is not null;

-- nfc : carte physique générée par le gérant. inscription : carte créée par le formulaire du client.
alter table public.cards
  add column origin text not null default 'nfc' check (origin in ('nfc', 'inscription'));

-- Réservée au serveur (service role), qui vérifie et met en forme le prénom et le téléphone.
create function public.register_client(p_slug text, p_first_name text, p_phone text) returns jsonb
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
  insert into public.clients (business_id, number, first_name, phone, consent_at)
    values (v_business.id, v_business.last_client_number, trim(p_first_name), p_phone, now())
    returning id into v_client_id;
  v_code := public.create_cards(v_business.id, 1);
  update public.cards set client_id = v_client_id, status = 'active', origin = 'inscription'
    where code = v_code;
  return jsonb_build_object('ok', true, 'code', v_code);
end $$;

revoke execute on function public.register_client(text, text, text) from public, anon, authenticated;
grant execute on function public.register_client(text, text, text) to service_role;

-- Même fonction qu'avant, avec le téléphone pour la recherche du gérant.
drop function public.client_overview(integer);
create function public.client_overview(p_window_days integer)
returns table (
  id uuid, number integer, first_name text, display_name text, phone text, stamps integer,
  total_visits integer, last_visit_at timestamptz, created_at timestamptz,
  recent_visits bigint, card_code text
)
language sql stable security invoker set search_path = ''
as $$
  select c.id, c.number, c.first_name, c.display_name, c.phone, c.stamps,
    c.total_visits, c.last_visit_at, c.created_at,
    (select count(*) from public.visits v
      where v.client_id = c.id and v.type = 'stamp'
        and v.created_at >= now() - make_interval(days => p_window_days)),
    (select k.code from public.cards k where k.client_id = c.id and k.status = 'active')
  from public.clients c
  where c.business_id = (select public.my_business_id())
  order by c.last_visit_at desc nulls last, c.number desc
$$;
revoke execute on function public.client_overview(integer) from public, anon, authenticated;
grant execute on function public.client_overview(integer) to authenticated;
