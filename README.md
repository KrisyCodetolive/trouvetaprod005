# Déployer la liste d’attente

Le site sert la landing sur `/` et `/arrangeur`. Le back-office privé est sur `/backoffice`. Il permet de consulter les coordonnées, de cliquer sur une adresse pour écrire à son propriétaire, de renvoyer le mail de bienvenue et d’exporter la liste en CSV.

## Hébergeur Docker

1. Utiliser la racine du dépôt pour le déploiement. Sélectionner `docker-compose.yml`, service `app`, port HTTP interne `80` et contrôle de santé `/health`. Si l’hébergeur demande un Dockerfile, choisir `Dockerfile` et monter un volume persistant sur `/data`.
2. Pour activer le back-office, définir `BACKOFFICE_PASSWORD` dans les variables d’exécution. Générer un mot de passe unique avec `openssl rand -hex 24`.
3. Pour Gmail, renseigner uniquement `GMAIL_USER` avec l’adresse complète et `GMAIL_APP_PASSWORD` avec un [mot de passe d’application Google](https://myaccount.google.com/apppasswords) après activation de la validation en deux étapes. Le serveur utilise cette adresse comme expéditeur sur `smtp.gmail.com` (TLS, port 465). Stocker le secret dans les variables d’exécution de l’hébergeur. Toute variable Gmail renseignée donne priorité à Gmail. Si la paire est incomplète, les envois sont suspendus et les réservations sont conservées.

   Pour un autre fournisseur, laisser les deux variables Gmail vides et renseigner `SMTP_HOST`, `SMTP_PORT`, `SMTP_SECURE`, `SMTP_USER`, `SMTP_PASS` et `MAIL_FROM` avec une adresse d’envoi validée. Utiliser `false` sur le port 587 avec STARTTLS et `true` sur le port 465 avec TLS direct.
4. Activer HTTPS sur le domaine. Avec un seul proxy de confiance qui transmet les en-têtes du client et si le conteneur est accessible uniquement via ce proxy, régler `PROXY_HOPS=1`. Par défaut, les limites de requêtes utilisent l’adresse de la connexion directe. Derrière un proxy non déclaré, les visiteurs se partagent ce quota.

## Lancement sur un serveur

Depuis la racine du projet, copier `.env.example` dans `.env.waitlist`, remplir les valeurs puis lancer la commande suivante.

```sh
docker compose --env-file .env.waitlist up -d --build
```

Le proxy de l’hôte peut joindre `127.0.0.1:3100`. Le conteneur écoute sur le port 80. Pour publier également le port 80 sur l’hôte, définir `APP_PORT=80` uniquement si ce port est libre. La configuration du serveur utilise uniquement les variables indiquées pour la liste d’attente.

## Hébergeur Node.js

Utiliser Node.js 22.13 ou supérieur. Installer avec `npm ci --include=dev`, compiler avec `npm run build` puis lancer `npm start`. Définir `DATA_DIR` sur un dossier persistant accessible en écriture, par exemple `/data`. Par défaut, Node utilise `./storage` et le port 80. La route `/health` indique `trouvetaprod-waitlist`. Sans mot de passe, seul le back-office est désactivé.

## Données

- Garder une seule instance et le même volume `inscriptions` à chaque déploiement. Sauvegarder régulièrement le fichier SQLite `/data/waitlist.sqlite` hors du serveur, conteneur arrêté. Ne pas supprimer le volume avec `docker compose down -v`.
- La liste démarre vide. Les éventuelles inscriptions PostgreSQL de la plateforme restent séparées. Un redémarrage déconnecte les administrateurs.
- Sans SMTP, le formulaire enregistre les demandes. Après configuration du SMTP, utiliser le back-office pour envoyer les messages en attente ou en échec. Les doublons ne déclenchent pas de nouvel envoi automatique.

## Suivi des confirmations

Dans `/backoffice`, le bouton **Tester la connexion** vérifie la connexion au serveur de messagerie sans envoyer de mail. Si des variables manquent, le bandeau indique leurs noms. Les changements de variables prennent effet au redémarrage du conteneur.

Les indicateurs comptent les inscrits selon le dernier état d’envoi, une seule fois par adresse. **Envoyé** signifie que le serveur SMTP a accepté le message. La date du dernier envoi réussi reste visible même si un renvoi échoue. Les dates sont en UTC.

- **Envoyer** traite une inscription en attente, y compris les inscriptions antérieures à la configuration SMTP.
- **Réessayer** relance un envoi en échec.
- **Renvoyer** demande confirmation avant un nouvel envoi à une adresse déjà traitée.

La recherche par nom ou adresse et le filtre par statut s’appliquent au tableau. L’export CSV contient toute la liste.
