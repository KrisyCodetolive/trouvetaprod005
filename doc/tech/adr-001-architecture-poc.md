# ADR-001 : architecture technique du POC

**Statut : Accepté pour la pile technique** (décision du Product Owner, 10 décembre 2026). Le prestataire de paiement reste à confirmer.
Auteur : Yony (Développement). Date : 10 décembre 2026.

*Un ADR (« Architecture Decision Record ») est une fiche qui explique un choix technique : le problème, les options, la décision et ses conséquences. Le POC est la première version, faite pour tester l'idée.*

Repères : **[Vérifié]** = lu sur la page officielle citée ; **[Secondaire]** = résumé de recherche ou site tiers ; **[Estimation]** = mon jugement ; **[Hypothèse]** = supposé, à confirmer sur le terrain.

## 1. La décision en bref

| Sujet | Choix |
|---|---|
| Forme du produit | **Site web pour téléphone**, installable sur l'écran d'accueil (PWA) |
| Code | **Next.js 16** en full stack (écrans et serveur), TypeScript |
| Composants d'interface | **shadcn/ui** (outil `shadcn` 4), avec Tailwind CSS 4 |
| Base de données | **PostgreSQL** |
| Cache | **Redis** |
| Comptes utilisateurs | Better Auth (proposition de Yony) |
| Accès à la base depuis le code | Drizzle (proposition de Yony) |
| Fichiers audio | Disque du VPS (proposition de Yony) |
| Hébergement | **VPS du Product Owner, avec Docker** |
| Paiement | Un agrégateur : **PayDunya à contacter en premier**, Paystack en repli. **Pas encore confirmé** |
| Coût mensuel | Environ 600 FCFA (nom de domaine), hors VPS déjà disponible [Estimation] |

Dernières versions publiées sur npm le 10 décembre 2026 [Vérifié] : next 16.5.1, react 19.3.1, shadcn 4.24.1, tailwindcss 4.3.5, better-auth 1.7.30, drizzle-orm 0.45.4.

## 2. Contexte

Il faut permettre d'écouter des prods en swipant, de les acheter par Mobile Money, de télécharger fichiers et contrat, puis de commander sur mesure (`../product/mvp_v1.2.md`). Pilote visé : 10 beatmakers et 50 artistes pendant 6 semaines.

À ce jour, je n'ai trouvé ni les PRD du lot 1 ni les maquettes du lot 2.

## 3. Contraintes

| Contrainte | Nature | Conséquence technique |
|---|---|---|
| Marché : Côte d'Ivoire | Donnée du projet | Paiement en FCFA par Mobile Money, interface en français |
| Téléphones d'entrée de gamme | **[Hypothèse]** | Pages légères, rien de lourd à calculer sur le téléphone |
| Données mobiles chères | **[Hypothèse]** | Extraits compressés, un seul extrait chargé d'avance |
| Petit budget | **[Hypothèse]** sur le montant | Logiciels gratuits, réutiliser le VPS disponible |
| Commission de 5 % | Décidée | Le beatmaker doit recevoir 95 % ; chaque frais compte |
| Fichiers payants protégés | Exigence | Aucun fichier vendu accessible par une adresse publique |
| Exclusive vendue une seule fois | Exigence | La base de données doit l'imposer, pas seulement l'écran |

## 4. Options comparées

### 4.1 Site web ou application ?

| | Site web installable (PWA) | Application native (Android, iPhone) |
|---|---|---|
| Accès | Un lien partagé sur WhatsApp suffit | Il faut passer par un magasin et installer |
| Données consommées au départ | Faibles | Téléchargement de l'application |
| Coût de développement | Un seul produit | Plus élevé (publication, deux systèmes) |
| Paiement | Libre choix du prestataire | Les magasins imposent des règles et des frais sur les contenus numériques [Estimation, règles en évolution, non vérifiées en détail] |
| Limites | Lecture automatique du son restreinte, notifications moins fiables | Meilleure fluidité |

**Choix : PWA.** C'est le moyen le moins cher de tester si les artistes paient. Une application pourra venir ensuite.

### 4.2 Pile technique et hébergement

Décidés par le Product Owner : Next.js, shadcn/ui, PostgreSQL, Redis, Docker sur son VPS.

Conséquence : tout est au même endroit, sans abonnement, mais les mises à jour, la sécurité, les pannes et les sauvegardes sont à notre charge. Options écartées : SvelteKit, Cloudflare, Supabase.

### 4.3 Rôle de chaque base

| | Ce qu'on y met |
|---|---|
| **PostgreSQL** | Tout ce qui ne doit jamais se perdre : comptes, mots de passe (chiffrés de façon irréversible), prods, ventes, contrats |
| **Redis** | Ce qui est temporaire : cache du flux, sessions de connexion, limite des tentatives de mot de passe |

L'exclusivité est garantie par PostgreSQL, pas par Redis.

### 4.4 Stockage des fichiers audio

| Option | Avis |
|---|---|
| **Disque du VPS** (volume Docker) | **Proposé** : gratuit et simple pour un POC. Limité par la taille du disque |
| Stockage en ligne (Cloudflare R2) | À envisager si le disque se remplit ou si l'écoute ralentit |

### 4.5 Prestataire de paiement

| | PayDunya | Paystack | CinetPay |
|---|---|---|---|
| Sur la [liste BCEAO](https://www.bceao.int/sites/default/files/2025-09/LISTE_DES_ETABLISSEMENTS_DE_PAIEMENT_AGREES_15_septembre_2025.pdf) des agréés en Côte d'Ivoire (étude de Luc) | Oui, sous un nom proche [Estimation] | Pas sous ce nom | Oui |
| Frais d'encaissement Mobile Money | Non publiés de façon fiable | **1,95 % hors taxes** (Wave, Orange, MTN ; Moov non cité) [Vérifié : [tarifs](https://support.paystack.com/en/articles/2130306)] | Non vérifiés |
| Donner sa part au beatmaker | Redistribution vers son compte PayDunya [Secondaire : [documentation](https://developers.paydunya.com/doc/EN/dmp)] | Partage automatique, mais seuls des comptes **bancaires** sont cités pour la Côte d'Ivoire [Vérifié : [partage](https://support.paystack.com/en/articles/2132802), [versements](https://support.paystack.com/en/articles/2125314)] | Transferts vers Mobile Money [Secondaire : [documentation](https://docs.cinetpay.com/api/1.0-en/transfert/annexe)] |
| Démarrer sans entreprise | Non vérifié | Oui, plafond total de 3 000 000 FCFA, **sans les « transferts »** (envois d'argent à des tiers) [Vérifié : [types de compte](https://support.paystack.com/en/articles/2128898)] | Non, a priori [Secondaire] |

**Choix proposé : PayDunya en premier**, pour son agrément apparent et sa fonction prévue pour les places de marché. **Paystack en repli** : prix clair et démarrage possible en particulier, mais il semble obliger chaque beatmaker à avoir un compte bancaire.

Aucun des trois n'est confirmé pour notre cas. Questions à leur poser par écrit **dès maintenant** :

1. Acceptez-vous une place de marché qui vend des fichiers audio ?
2. Pouvez-vous verser automatiquement 95 % au beatmaker, sur son Mobile Money ? Que doit-il fournir ?
3. Quels frais à l'encaissement et au versement ?
4. Faut-il une entreprise déclarée (RCCM, le registre du commerce) ?
5. Comment rembourse-t-on un acheteur ?

Le code isolera le paiement dans un module séparé, pour pouvoir changer de prestataire.

## 5. Comment ça marche

```
Téléphone ──> VPS (Docker)
                ├── Caddy        : adresse sécurisée (https)
                ├── Next.js      : écrans et serveur ──> Agrégateur de paiement
                ├── PostgreSQL   : données                (95 % beatmaker, 5 % plateforme)
                ├── Redis        : cache
                └── Fichiers     : extraits publics, fichiers vendus privés
```

Si le VPS a déjà un outil qui gère le https, on le garde à la place de Caddy.

### Protéger les fichiers payants
- Les fichiers vendus (WAV, MP3 sans signature, pistes séparées) sont dans un dossier **privé**, jamais servi directement.
- Le serveur vérifie l'achat avant chaque téléchargement.
- Le public n'entend qu'un extrait d'une minute, compressé, créé automatiquement à la publication.
- Limite : un son qu'on entend peut toujours être réenregistré, et un acheteur peut repartager son fichier. Le contrat reste la protection juridique.

### Vendre une exclusive une seule fois
1. Quand un artiste clique sur « Payer », la prod est **réservée** pour lui. La base de données refuse une deuxième réservation, même à la même seconde.
2. Le second artiste voit « réservée » et **ne peut pas lancer de paiement** : il n'est donc pas débité.
3. La vente n'est validée que lorsque le prestataire la confirme au serveur (jamais sur la seule parole du téléphone).
4. Paiement réussi : la prod est retirée de la vente. Échec confirmé : elle est libérée.
5. Cas rare d'une confirmation très tardive ou incohérente : alerte à l'administrateur et remboursement.

Proposition à valider : pendant une réservation, les ventes Standard de cette prod sont aussi suspendues.

### Économiser les données
Extrait à 64 kbit/s, soit environ 0,5 Mo par minute (20 prods écoutées : environ 10 Mo) [Estimation]. La qualité sera à valider à l'oreille avec des beatmakers.

## 6. Conséquences

**Ce qu'on gagne :** un seul code, aucun abonnement, les données restent sur notre serveur, mise à jour immédiate pour tous.

**Ce qu'on accepte :**
- Pas de présence sur Google Play ni l'App Store pendant le POC.
- Le son ne démarre qu'après un premier toucher de l'écran (règle des navigateurs). Le design doit le prévoir.
- Le VPS est à entretenir et à sécuriser par nos soins ; s'il tombe, tout s'arrête.
- Si le VPS est hors de Côte d'Ivoire, à inclure dans la démarche ARTCI (données personnelles).
- Connexion par e-mail et mot de passe. Les codes par SMS sont payants ; pour le pilote, l'administrateur vérifie à la main le téléphone des beatmakers avant leur première vente.

## 7. Risques

| Risque | Gravité | Parade |
|---|---|---|
| Aucun prestataire ne verse les 95 % sur Mobile Money dans nos conditions | **Élevée**, bloque le lot 4 | Poser les questions maintenant. Un reversement à la main serait à faire valider par un juriste (réglementation BCEAO) |
| Entreprise exigée plus tôt que prévu | Élevée | À savoir avant le lot 4 ; la créer coûte environ 15 000 à 30 000 FCFA [Secondaire, étude de Luc] |
| Les frais absorbent la commission | Élevée | Avec Paystack, sur 5 000 FCFA : commission 250, frais environ 115 TVA comprise, **reste environ 135** avant frais de versement [Estimation] |
| Vente sans avis du BURIDA ni juriste | Moyenne à élevée | Démarches de la section 10 du MVP |
| Envoi de gros fichiers sur une connexion faible | Moyenne | Envoi direct vers le stockage ; tester sur un vrai téléphone et réseau mobile, prévoir la reprise |
| Perte de données | Élevée | Sauvegarde quotidienne de la base, des fichiers et des contrats **hors du VPS**, avec un essai de restauration avant les ventes réelles |
| VPS trop petit | Moyenne | Vérifier mémoire et disque avant de commencer |
| Intrusion sur le serveur | Élevée | Base et Redis inaccessibles depuis internet, mots de passe hors du code, mises à jour régulières |

## 8. Coût mensuel estimé

Environ 600 FCFA par mois pour le nom de domaine [Estimation]. Les logiciels sont gratuits et le VPS est déjà disponible. Un espace de sauvegarde externe peut être gratuit pour de petits volumes [Estimation].

Non compris : frais de paiement, SMS, entreprise, juriste, BURIDA, temps de développement.

## 9. Plan de réalisation

Chaque lot est validé par le Product Owner avant le suivant. Chaque étape est testée avant d'être annoncée terminée.

### Lot 3 : écouter

| Étape | Ce que vous pourrez voir |
|---|---|
| **3.1 Premier livrable démontrable** | Un lien à ouvrir sur votre téléphone : on swipe entre quelques prods d'exemple et l'extrait se lance |
| 3.2 | Inscription et connexion, artiste ou beatmaker |
| 3.3 | Un beatmaker publie une prod avec ses offres, après avoir certifié ses droits |
| 3.4 | Un artiste sauvegarde une prod et la retrouve |

L'étape 3.1 utilise des sons dont nous avons le droit de nous servir. Son écran est provisoire tant que les maquettes d'Ony n'existent pas.

### Lot 4 : acheter
**Préalable : compte de paiement ouvert et réponses écrites du prestataire.**

| Étape | Résultat |
|---|---|
| 4.1 | Maquette gratuite téléchargeable (MP3 signé, fourni par le beatmaker) |
| 4.2 | Achat en mode test (argent fictif) : contrat PDF, téléchargement, historique |
| 4.3 | Exclusivité, avec un test de deux paiements simultanés |
| 4.4 | Une vraie vente : le beatmaker reçoit 95 % |

### Lot 5 : commander et piloter

| Étape | Résultat |
|---|---|
| 5.1 | Publier une inspiration et recevoir des propositions |
| 5.2 | Acheter une proposition en exclusivité |
| 5.3 | Signalement et administration |
| 5.4 | Mentions légales, confidentialité, consentement |

Le pilote commence après le lot 4. Les mentions légales, le consentement et le signalement (étapes 5.3 et 5.4) seraient utiles dès son ouverture : je propose de les avancer, si vous l'acceptez.

## 10. Décisions attendues du Product Owner

1. Contacter PayDunya (et Paystack en parallèle) avec les 5 questions de la section 4.5.
2. Autoriser l'étape 3.1 avant la fin des lots 1 et 2, ou les attendre.
3. Dire si les ventes Standard sont suspendues pendant la réservation d'une exclusive.
4. Dire si le signalement et les mentions légales sont avancés avant le pilote.
