-- À exécuter une fois dans Supabase > SQL Editor pour donner l'accès au site super-admin.
-- Le compte doit déjà exister dans Authentication > Users. Remplace l'email ci-dessous.

insert into public.super_admins (user_id)
select id from auth.users where email = 'TON_EMAIL'
on conflict do nothing
returning user_id;
-- Si aucune ligne ne s'affiche, l'email est inconnu ou le compte est déjà super-admin.
