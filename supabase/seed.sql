-- Données de DÉVELOPPEMENT LOCAL uniquement (npx supabase db reset).
-- Ne pas exécuter en ligne : le mot de passe est public.
-- Pour créer un vrai café en ligne, voir supabase/snippets/creer-un-cafe.sql.

insert into public.businesses (id, name, slug, card_prefix, stamps_required, reward_label, stamp_cooldown_minutes)
values ('00000000-0000-4000-8000-000000000001', 'CHAMSS COFFEE', 'chamss-coffee', 'CHS', 8, '1 café offert', 30);

-- Compte owner de test : owner@chamss.test / chamss-local-2026
insert into auth.users (
  instance_id, id, aud, role, email, encrypted_password, email_confirmed_at,
  raw_app_meta_data, raw_user_meta_data, created_at, updated_at,
  confirmation_token, recovery_token, email_change, email_change_token_new
) values (
  '00000000-0000-0000-0000-000000000000', '00000000-0000-4000-8000-000000000002',
  'authenticated', 'authenticated', 'owner@chamss.test',
  extensions.crypt('chamss-local-2026', extensions.gen_salt('bf')), now(),
  '{"provider":"email","providers":["email"]}', '{}', now(), now(), '', '', '', ''
);
insert into auth.identities (id, user_id, provider_id, provider, identity_data, last_sign_in_at, created_at, updated_at)
values (
  gen_random_uuid(), '00000000-0000-4000-8000-000000000002', '00000000-0000-4000-8000-000000000002', 'email',
  '{"sub":"00000000-0000-4000-8000-000000000002","email":"owner@chamss.test"}', now(), now(), now()
);
insert into public.staff (user_id, business_id, role, email)
values ('00000000-0000-4000-8000-000000000002', '00000000-0000-4000-8000-000000000001', 'owner', 'owner@chamss.test');

-- 10 cartes non attribuées : CHS-0001-XXXX à CHS-0010-XXXX
select public.create_cards('00000000-0000-4000-8000-000000000001', 10);

-- Le même compte ouvre aussi le site super-admin en local.
insert into public.super_admins (user_id) values ('00000000-0000-4000-8000-000000000002');
