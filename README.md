# Comptoir admin

Site du gérant pour la carte de fidélité des cafés. Premier café : CHAMSS COFFEE.

- Chaque carte a un lien `https://<site>/c/<code>`, par exemple `/c/CHS-0001-K7Q2`.
- La plaque du comptoir (NFC et QR code) ouvre `https://<site>/rejoindre/<café>` : le client écrit son prénom et son téléphone, sa carte est créée, puis il peut l'ajouter à Google Wallet.
- Les cartes NFC individuelles restent possibles. Le premier scan crée « Client 1 », « Client 2 »… Le gérant peut donner un prénom plus tard.
- Au comptoir, l'équipe ouvre la page **Scanner** : lire le QR code du client ajoute le café tout de suite.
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

| Variable                        | En local (`npx supabase status`) | En ligne                                                                |
| ------------------------------- | -------------------------------- | ----------------------------------------------------------------------- |
| `NEXT_PUBLIC_SUPABASE_URL`      | `API_URL`                        | URL du projet Supabase                                                  |
| `NEXT_PUBLIC_SUPABASE_ANON_KEY` | `PUBLISHABLE_KEY`                | Clé `publishable` (ou `anon`)                                           |
| `SUPABASE_SERVICE_ROLE_KEY`     | `SECRET_KEY`                     | Clé `secret` (ou `service_role`). **Ne jamais la publier.**             |
| `NEXT_PUBLIC_SITE_URL`          | `http://localhost:3000`          | Adresse du site, sans `/` à la fin. Elle est écrite sur les cartes.     |
| `GOOGLE_WALLET_ISSUER_ID`       | facultatif                       | Numéro d'émetteur Google Wallet (voir plus bas)                         |
| `GOOGLE_WALLET_CREDENTIALS`     | facultatif                       | Contenu du fichier JSON du compte de service. **Ne jamais le publier.** |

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
2. Ajoute les 4 premières variables d'environnement, puis déploie.
3. Mets l'adresse finale du site dans `NEXT_PUBLIC_SITE_URL` et redéploie.

**Choisis l'adresse définitive avant d'écrire les cartes NFC** : si elle change, il faut réécrire toutes les cartes.

## Activer Google Wallet

Sans ces réglages, tout marche avec la carte web : seul le bouton « Ajouter à Google Wallet » est caché.

1. Crée un compte émetteur sur la [console Google Pay & Wallet](https://pay.google.com/business/console), puis ouvre **Google Wallet API** et note l'**Issuer ID**.
2. Dans [Google Cloud](https://console.cloud.google.com), crée un projet, active **Google Wallet API**, puis crée un **compte de service** et une **clé JSON**.
3. Dans la console Google Pay & Wallet > **Utilisateurs**, invite l'email du compte de service avec le rôle Développeur.
4. Dans Vercel, ajoute `GOOGLE_WALLET_ISSUER_ID` et `GOOGLE_WALLET_CREDENTIALS` (tout le contenu du fichier JSON), puis redéploie.
5. Au début, le compte est en mode démo : ajoute ton adresse Gmail dans les comptes de test pour essayer.
6. Quand tout marche, demande l'**accès à la publication** dans la même console. Avant l'accord de Google, seuls les comptes de test peuvent ajouter la carte.

iPhone : Apple Wallet demande un compte développeur Apple payant et n'est pas fait. Les clients iPhone utilisent la carte web.

## Envoyer un message aux clients

Page **Messages** (gérant) : choisis un groupe ou un client, écris le message ou clique sur une suggestion, puis envoie.

- Le message s'affiche 7 jours sur la carte web de chaque client visé.
- La notification sur le téléphone part vers les clients qui ont touché « Activer les notifications » sur leur carte web, sans Google Wallet. Les autres la reçoivent par Google Wallet s'ils y ont ajouté leur carte.
- Sur iPhone, le client doit d'abord ajouter la carte à l'écran d'accueil, puis l'ouvrir de là (règle d'Apple, iOS 16.4 ou plus).
- Les clés d'envoi sont créées toutes seules dans la table `push_keys`. Ne les supprime pas : tous les clients devraient réactiver les notifications.
- Toute l'équipe peut modifier les 4 suggestions dans **Réglages**. Les textes de départ sont dans `src/config/suggestions.ts`.

## Offre d'anniversaire automatique

Chaque matin, entre 9 h et 11 h (heure du Maroc), Vercel appelle `/api/anniversaires`. Le site crée une offre d'un jour pour les clients dont c'est l'anniversaire et envoie la notification, sans action du gérant.

- Le client donne le jour et le mois à l'inscription (obligatoire tant que l'offre est activée). Le gérant peut aussi les ajouter dans la fiche du client.
- L'offre s'affiche sur la carte web jusqu'à minuit. L'équipe la valide depuis **Scanner** ou la fiche du client, une seule fois.
- Le gérant l'active, la coupe et choisit le pourcentage dans **Réglages**.
- Le site passe 3 fois (9 h, 10 h, 11 h) pour rattraper un envoi raté. Un client déjà prévenu ne reçoit rien de plus.
- Rien à régler dans Vercel. Les horaires sont dans `vercel.json`, le texte dans `src/config/birthday.ts`.

## Dessin de la carte de fidélité

Le gérant choisit la carte de ses clients dans **Réglages**, parmi six dessins. La carte à tampons est celle par défaut.

- Les dessins sont dans `src/components/loyalty-card.tsx`, leur liste dans `src/config/card-designs.ts`. Un nouveau dessin s'ajoute aussi dans la contrainte `card_design` de la table `businesses`.
- Le choix change la carte web. L'image de Google Wallet reste la même.
- Sous chaque carte, **Personnaliser** change ses couleurs : fond, texte, cafés et détail. Elles sont dans la colonne `card_colors` de la table `businesses`. Les couleurs de départ, les mélanges tout prêts et les règles de lisibilité sont dans `src/config/card-colors.ts`.

## Préparer la plaque du comptoir

Page **Cartes** : copie le lien, écris-le sur la plaque avec NFC Tools, et imprime le QR code pour les téléphones sans NFC.

## Préparer les cartes NFC individuelles

1. Page **Cartes** : génère un lot, puis exporte le CSV.
2. Avec l'app NFC Tools : Écrire > Ajouter un enregistrement > URL, colle un lien, approche une carte.
3. N'ouvre pas les liens avant de donner les cartes : la première ouverture crée un client.

## Où modifier quoi

- Seuils des groupes (Fidèles, À relancer…) : `src/config/segments.ts`
- Couleurs de la carte par café : `src/config/themes.ts`
- Règles des cafés et des récompenses : `supabase/migrations/20261223190200_functions.sql` (en créant une nouvelle migration)
- Contenu de la carte Google Wallet : `src/lib/wallet/pass.ts`
- Formulaire d'inscription : `src/app/rejoindre/[slug]`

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
