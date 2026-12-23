-- Droits d'accès : chaque membre du staff ne voit que les données de son café.
-- Les cafés ajoutés et les récompenses passent uniquement par les fonctions
-- du fichier suivant : aucune écriture directe sur clients, cards et visits.

create function public.my_business_id() returns uuid
language sql stable security definer set search_path = ''
as $$ select business_id from public.staff where user_id = (select auth.uid()) $$;

create function public.is_owner() returns boolean
language sql stable security definer set search_path = ''
as $$ select exists (select 1 from public.staff where user_id = (select auth.uid()) and role = 'owner') $$;

revoke execute on function public.my_business_id() from public, anon;
revoke execute on function public.is_owner() from public, anon;
grant execute on function public.my_business_id() to authenticated, service_role;
grant execute on function public.is_owner() to authenticated, service_role;

alter table public.businesses enable row level security;
alter table public.staff enable row level security;
alter table public.clients enable row level security;
alter table public.cards enable row level security;
alter table public.visits enable row level security;
alter table public.notifications enable row level security;

revoke all on public.businesses, public.staff, public.clients, public.cards, public.visits, public.notifications
  from anon, authenticated;
grant select on public.businesses, public.staff, public.clients, public.cards, public.visits, public.notifications
  to authenticated;
grant update (name, stamps_required, reward_label, stamp_cooldown_minutes) on public.businesses to authenticated;
grant insert (business_id, target, client_id, segment, title, body, status) on public.notifications to authenticated;
grant all on public.businesses, public.staff, public.clients, public.cards, public.visits, public.notifications
  to service_role;

create policy "staff lit son café" on public.businesses for select to authenticated
  using (id = (select public.my_business_id()));
create policy "owner modifie son café" on public.businesses for update to authenticated
  using (id = (select public.my_business_id()) and (select public.is_owner()))
  with check (id = (select public.my_business_id()) and (select public.is_owner()));

create policy "staff lit son équipe" on public.staff for select to authenticated
  using (business_id = (select public.my_business_id()));
create policy "staff lit ses clients" on public.clients for select to authenticated
  using (business_id = (select public.my_business_id()));
create policy "staff lit ses cartes" on public.cards for select to authenticated
  using (business_id = (select public.my_business_id()));
create policy "staff lit ses visites" on public.visits for select to authenticated
  using (exists (
    select 1 from public.clients c
    where c.id = client_id and c.business_id = (select public.my_business_id())
  ));

create policy "staff lit ses notifications" on public.notifications for select to authenticated
  using (business_id = (select public.my_business_id()));
create policy "owner crée des brouillons" on public.notifications for insert to authenticated
  with check (
    business_id = (select public.my_business_id())
    and (select public.is_owner())
    and status = 'draft'
    and (client_id is null or exists (
      select 1 from public.clients c
      where c.id = client_id and c.business_id = (select public.my_business_id())
    ))
  );
