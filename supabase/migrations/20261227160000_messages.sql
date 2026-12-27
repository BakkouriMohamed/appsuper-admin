-- Messages : qui a reçu quoi, et suggestions prêtes à envoyer.

-- Clients visés au moment de l'envoi. Un client peut changer de groupe ensuite : le message reste sur sa carte.
create table public.notification_recipients (
  notification_id uuid not null references public.notifications (id) on delete cascade,
  client_id uuid not null references public.clients (id) on delete cascade,
  created_at timestamptz not null default now(),
  primary key (notification_id, client_id)
);
create index notification_recipients_client_idx on public.notification_recipients (client_id, created_at desc);

-- Nombre de cartes Google Wallet qui ont reçu la notification.
alter table public.notifications add column notified_count integer not null default 0;

-- Une ligne par suggestion modifiée. Sans ligne, le site propose le texte de src/config/suggestions.ts.
-- Titre et message vides : la suggestion est cachée.
create table public.message_suggestions (
  business_id uuid not null references public.businesses (id) on delete cascade,
  position integer not null check (position between 1 and 4),
  title text not null check (char_length(title) <= 60),
  body text not null check (char_length(body) <= 300),
  primary key (business_id, position),
  check ((trim(title) = '') = (trim(body) = ''))
);

alter table public.notification_recipients enable row level security;
alter table public.message_suggestions enable row level security;
revoke all on public.notification_recipients, public.message_suggestions from anon, authenticated;
grant select on public.notification_recipients to authenticated;
grant select, insert, update on public.message_suggestions to authenticated;
grant all on public.notification_recipients, public.message_suggestions to service_role;

-- Les destinataires sont écrits par le serveur, après vérification du rôle du gérant.
create policy "staff lit les destinataires" on public.notification_recipients for select to authenticated
  using (exists (
    select 1 from public.notifications n
    where n.id = notification_id and n.business_id = (select public.my_business_id())
  ));

-- Toute l'équipe peut modifier les suggestions ; seul le gérant envoie.
create policy "staff lit ses suggestions" on public.message_suggestions for select to authenticated
  using (business_id = (select public.my_business_id()));
create policy "staff ajoute ses suggestions" on public.message_suggestions for insert to authenticated
  with check (business_id = (select public.my_business_id()));
create policy "staff modifie ses suggestions" on public.message_suggestions for update to authenticated
  using (business_id = (select public.my_business_id()))
  with check (business_id = (select public.my_business_id()));
