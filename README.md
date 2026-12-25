# Comptoir admin

Site du gérant pour la carte de fidélité des cafés. Premier café : CHAMSS COFFEE.

- Chaque carte NFC contient un lien `https://<site>/c/<code>`, par exemple `/c/CHS-0001-K7Q2`.
- Le premier scan crée « Client 1 », « Client 2 »… Le gérant peut donner un prénom plus tard.
- Le staff connecté qui scanne une carte voit le bouton « +1 café ». Les autres voient seulement la carte.

Next.js, TypeScript, Tailwind CSS, shadcn/ui, Supabase (Postgres et Auth), Vercel.

## Installation locale

Il faut Node.js 22 ou plus et [Docker](https://www.docker.com/products/docker-desktop/) lancé.

```bash
npm install
npm run db:start            # lance Supabase en local avec le café et les cartes de test
cp .env.example .env.local  # puis remplis-le (voir ci-dessous)
npm run dev                 # http://localhost:3000
```

Compte de test, en local seulement : `owner@chamss.test` / `chamss-local-2026`.

| Commande                              | Rôle                                               |
| ------------------------------------- | -------------------------------------------------- |
| `npm test`                            | Tests de la logique métier (sans Docker)           |
| `npm run lint` et `npm run typecheck` | Vérification du code                               |
| `npm run format`                      | Mise en forme avec Prettier                        |
| `npm run db:reset`                    | Recrée la base **locale** avec les données de test |
| `npm run db:types`                    | Met à jour les types après une nouvelle migration  |

## Variables d'environnement

| Variable                        | En local (`npx supabase status`) | En ligne                                                            |
| ------------------------------- | -------------------------------- | ------------------------------------------------------------------- |
| `NEXT_PUBLIC_SUPABASE_URL`      | `API_URL`                        | URL du projet Supabase                                              |
| `NEXT_PUBLIC_SUPABASE_ANON_KEY` | `PUBLISHABLE_KEY`                | Clé `publishable` (ou `anon`)                                       |
| `SUPABASE_SERVICE_ROLE_KEY`     | `SECRET_KEY`                     | Clé `secret` (ou `service_role`). **Ne jamais la publier.**         |
| `NEXT_PUBLIC_SITE_URL`          | `http://localhost:3000`          | Adresse du site, sans `/` à la fin. Elle est écrite sur les cartes. |

`.env.local` n'est jamais envoyé sur GitHub.

## Créer le projet Supabase

1. Sur [supabase.com](https://supabase.com/dashboard), crée un projet dans une région européenne et garde le mot de passe de la base.
2. Dans **SQL Editor**, exécute les fichiers de `supabase/migrations`, un par un, dans l'ordre de leur nom. (Avec la ligne de commande : `npx supabase login`, `npx supabase link`, puis `npx supabase db push`.)
3. Dans **Authentication > Users > Add user**, crée le compte du gérant avec son email et un mot de passe solide.
4. Dans **SQL Editor**, ouvre `supabase/snippets/creer-un-cafe.sql`, remplace `EMAIL_DU_GERANT`, puis exécute.
5. Dans les réglages d'**Authentication**, désactive les inscriptions publiques. Le gérant ajoute son équipe depuis le site.

N'exécute pas `supabase/seed.sql` en ligne : son mot de passe est public.

## Déployer sur Vercel

1. Sur [vercel.com/new](https://vercel.com/new), importe ce repo. Vercel reconnaît Next.js tout seul.
2. Ajoute les 4 variables d'environnement, puis déploie.
3. Mets l'adresse finale du site dans `NEXT_PUBLIC_SITE_URL` et redéploie.

**Choisis l'adresse définitive avant d'écrire les cartes NFC** : si elle change, il faut réécrire toutes les cartes.

## Préparer les cartes NFC

1. Page **Cartes** : génère un lot, puis exporte le CSV.
2. Avec l'app NFC Tools : Écrire > Ajouter un enregistrement > URL, colle un lien, approche une carte.
3. N'ouvre pas les liens avant de donner les cartes : la première ouverture crée un client.

## Où modifier quoi

- Seuils des groupes (Fidèles, À relancer…) : `src/config/segments.ts`
- Couleurs de la carte par café : `src/config/themes.ts`
- Règles des cafés et des récompenses : `supabase/migrations/20261223190200_functions.sql` (en créant une nouvelle migration)
- Envoi des notifications (phase 2, Google Wallet) : `src/lib/wallet/index.ts`

## Site admincomptoir (super-admin)

Le dossier `superadmin/` est un deuxième site, réservé au propriétaire de Comptoir : liste des cafés, ajout d'un café avec son gérant, mot de passe des gérants, suspension d'un café. Il partage la même base Supabase.

En local, avec la base déjà lancée :

```bash
cd superadmin
npm install
cp .env.example .env.local  # mêmes clés que le site des cafés
npm run dev                 # http://localhost:3001, même compte de test
```

En ligne :

1. Dans Supabase > **SQL Editor**, exécute `supabase/migrations/20261223210000_super_admin.sql`, puis `supabase/snippets/creer-un-super-admin.sql` avec ton email.
2. Sur [vercel.com/new](https://vercel.com/new), importe ce repo une deuxième fois et choisis `superadmin` comme **Root Directory**.
3. Ajoute les variables de `superadmin/.env.example`. `ADMIN_SITE_URL` est l'adresse du site des cafés.
