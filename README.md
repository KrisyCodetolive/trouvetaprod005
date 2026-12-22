# TrouveTaprod

**Le déploiement par défaut sert uniquement la [liste d’attente et son back-office](waitlist/README.md).** Un conteneur, un volume SQLite sur `/data`, un mot de passe administrateur et des paramètres SMTP pour les confirmations.

## Plateforme complète

Le reste de ce guide concerne la plateforme Next.js. Elle utilise `Dockerfile.full` et `docker-compose.full.yml`.

Plateforme de découverte musicale et de mise en relation entre artistes, beatmakers et arrangeurs. Marché prioritaire : Côte d'Ivoire.

Les artistes écoutent des prods (instrumentales) dans un fil vertical façon TikTok, choisissent une offre et achètent. Ils peuvent aussi publier une **demande** (une idée fredonnée ou décrite) et recevoir des propositions d'arrangeurs. La plateforme prélève une commission de 5 %.

> État : **POC**. Le paiement est simulé (`PAYMENT_MODE=simulation`) et la liste d'attente est ouverte. Voir « Limites actuelles ».

## Fonctionnalités

- **Fil de prods** : lecture, j'aime, sauvegarde, partage, recherche.
- **Offres** : Maquette (gratuite), Standard (5 000 FCFA), Exclusive (50 000 FCFA). L'exclusivité est garantie en base de données (index uniques et verrous `SELECT … FOR UPDATE`).
- **Demandes** : l'artiste enregistre un message vocal, les arrangeurs répondent par des propositions.
- **Espace arrangeur** : inscription, profil, publication de prods.
- **Landing arrangeurs** (`/arrangeur`) : liste d'attente avec e-mail de bienvenue automatique.
- **Back-office** (`/backoffice`) : liste des inscrits, invitations bêta par lien personnel, export CSV.
- **Contrats PDF**, PWA installable, mode hors ligne minimal.

## Technologies

Next.js 16 (App Router, Server Actions), React 19, TypeScript, Tailwind CSS 4, shadcn/ui, Better Auth (e-mail + mot de passe, Google), Drizzle ORM, PostgreSQL, Redis, Nodemailer (SMTP), ffmpeg, Docker.

## Structure

```
src/app/        pages et routes (App Router)
src/components/ composants d'interface
src/lib/        logique métier : commandes, e-mails, liste d'attente, authentification…
src/db/         schéma Drizzle
drizzle/        migrations SQL générées
emails/         modèles HTML des e-mails (modifiables)
scripts/        migration, données d'exemple, création d'un administrateur
public/         icônes, images, service worker
doc/            documentation produit, design et technique
```

## Lancer en local

Prérequis : Node 22, Docker, ffmpeg.

```bash
npm install
cp .env.example .env     # puis compléter (voir « Variables d'environnement »)
docker compose -f docker-compose.dev.yml up -d     # PostgreSQL (5440), Redis (6390), Mailpit (1026 / 8026)
npm run db:migrate
npm run seed             # 3 prods d'exemple (facultatif)
npm run dev              # http://localhost:3100
```

Pour le développement, ajoutez à `.env` :
`DATABASE_URL=postgres://ttp:ttp_dev@127.0.0.1:5440/ttp`, `REDIS_URL=redis://127.0.0.1:6390`, `BETTER_AUTH_SECRET=<chaîne aléatoire>`, `BETTER_AUTH_URL=http://localhost:3100`, `STORAGE_DIR=./storage`, `PAYMENT_MODE=simulation`.

### Scripts

| Commande | Rôle |
|---|---|
| `npm run dev` / `build` / `start` | développement, compilation, production |
| `npm run typecheck` / `lint` | vérifications |
| `npm run db:generate` | crée une migration après un changement de `src/db/schema.ts` |
| `npm run db:migrate` | applique les migrations |
| `npm run seed` | prods d'exemple |
| `npm run admin -- email@exemple.com` | donne le rôle administrateur à un compte existant |

## Variables d'environnement

Le modèle est dans `.env.example`. Ne commitez jamais `.env` ni `.env.production`.

| Variable | Rôle |
|---|---|
| `DATABASE_URL`, `REDIS_URL` | connexions base et cache |
| `BETTER_AUTH_SECRET`, `BETTER_AUTH_URL` | secret de session, adresse publique de l'appli |
| `GOOGLE_CLIENT_ID`, `GOOGLE_CLIENT_SECRET` | connexion Google (facultatif) |
| `PAYMENT_MODE` | `simulation` tant qu'aucun prestataire de paiement n'est branché |
| `STORAGE_DIR` | dossier des fichiers audio |
| `APP_URL` | adresse publique, utilisée dans les liens d'invitation |
| `SMTP_HOST`, `SMTP_PORT`, `SMTP_SECURE`, `SMTP_USER`, `SMTP_PASS`, `MAIL_FROM` | envoi des e-mails |
| `BACKOFFICE_PASSWORD` | mot de passe du back-office |

### Connexion Google

Console Google Cloud → écran de consentement OAuth → ID client OAuth (application Web). URI de redirection : `http://localhost:3100/api/auth/callback/google` et `https://votre-domaine.com/api/auth/callback/google`. Renseignez l'ID et le secret dans `.env`.

## Liste d'attente et back-office

- `/arrangeur` : « Réserver ma place » enregistre un nom et un e-mail puis envoie le mail de bienvenue.
- `/backoffice` : connexion par mot de passe. Liste, recherche, filtres, export CSV, invitation à la bêta (lien personnel `/invitation/<jeton>`), renvoi du mail, suppression.
- Dans **Liens de test**, saisis un prénom ou un pseudo, crée le lien et copie-le pour le partager. Aucun e-mail n’est envoyé. Le lien reste valable jusqu’à révocation. La première ouverture peut provenir d’un aperçu automatique. Révoquer un lien ne désactive pas un compte existant.
- **Modifier les e-mails** : `emails/bienvenue.html` et `emails/invitation.html`. Variables `{{prenom}}`, `{{nom}}`, `{{lien}}`. Le sujet est la balise `<title>`. Le logo est joint automatiquement (`<img src="cid:logo">`). En production, reconstruire l'image après modification.
- **En local**, les e-mails arrivent dans Mailpit : http://localhost:8026. Pour un vrai envoi, renseignez les variables `SMTP_*` (par exemple Brevo) et une adresse `MAIL_FROM` validée chez le fournisseur.

## Variables de déploiement

- Définis `APP_URL` avec l’origine publique du site, par exemple `https://app.example.org`, sans chemin. Cette valeur a priorité sur `BETTER_AUTH_URL`. Si tu renseignes les deux, utilise la même valeur.
- Avec le Redis privé du fichier Compose, laisse `REDIS_URL`, `REDIS_USERNAME` et `REDIS_PASSWORD` non définies.
- Avec un Redis externe, utilise son URL de connexion complète, en conservant le protocole fourni (`redis://` ou `rediss://`). Si le fournisseur présente les identifiants séparément, utilise l’URL sans identifiants et renseigne `REDIS_PASSWORD` et, si nécessaire, `REDIS_USERNAME`. Ces variables authentifient le client et ne configurent pas le serveur Redis.

## Déploiement (VPS, Docker)

Il faut un nom de domaine qui pointe vers le serveur : sans HTTPS, ni la connexion Google ni l'installation sur téléphone ne fonctionnent.

```bash
cp .env.example .env.production      # puis remplir
docker compose -f docker-compose.full.yml --env-file .env.production up -d --build
```

- Si les ports 80 et 443 sont libres, ajoutez `-f docker-compose.caddy.yml` avant `up` : le certificat est obtenu automatiquement.
- Sinon, faites pointer votre serveur web existant vers `127.0.0.1:3100` en transmettant l'en-tête `Host` et en acceptant des envois de 120 Mo (`client_max_body_size 120m;` avec nginx).
- Premier administrateur :
  `docker compose -f docker-compose.full.yml --env-file .env.production run --rm migrate npx tsx scripts/make-admin.ts votre@email.com`

## Limites actuelles

- **Paiement simulé** : n'importe quel acheteur peut « payer » sans argent. Ne pas ouvrir au public avec de vraies prods.
- Pas de versement automatique de 95 % au beatmaker (dépend du prestataire de paiement).
- Pas de sauvegarde automatique hors du serveur.
- Pas de vérification d'e-mail ni de mot de passe oublié.
- La liste d'attente n'est pas un verrou : les invitations ne bloquent pas la création de compte.
- Mentions légales à compléter ; contrat et politique de confidentialité à faire relire par un juriste.

## Documentation

Tout est dans [`doc/`](doc/README.md) : périmètre du POC (`doc/product/mvp_v1.2.md`), décisions du Product Owner, parcours arrangeur, design system et logos, architecture technique (`doc/tech/adr-001-architecture-poc.md`).
