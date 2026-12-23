-- À exécuter une fois dans Supabase > SQL Editor pour ouvrir un café en ligne.
-- Avant : Authentication > Users > Add user, avec l'email et le mot de passe du gérant.
-- Remplace ensuite l'email ci-dessous par celui du gérant.

with gerant as (
  select id, email from auth.users where email = 'EMAIL_DU_GERANT'
), cafe as (
  insert into public.businesses (name, slug, card_prefix, stamps_required, reward_label, stamp_cooldown_minutes)
  select 'CHAMSS COFFEE', 'chamss-coffee', 'CHS', 8, '1 café offert', 30 from gerant
  returning id
)
insert into public.staff (user_id, business_id, role, email)
select gerant.id, cafe.id, 'owner', gerant.email from gerant, cafe
returning business_id, email;
-- Si aucune ligne ne s'affiche, l'email ne correspond à aucun utilisateur.
-- Les cartes se génèrent ensuite dans le site, page « Cartes ».
