# Déployer la liste d’attente

Le site sert la landing sur `/` et `/arrangeur`. Le back-office privé est sur `/backoffice`. Il permet de consulter les coordonnées, de cliquer sur une adresse pour écrire à son propriétaire, de renvoyer le mail de bienvenue et d’exporter la liste en CSV.

## Hébergeur Docker

1. Utiliser le répertoire qui contient ce dossier `waitlist` comme racine du projet. Sélectionner `docker-compose.yml`, service `app`, port HTTP interne `3000` et contrôle de santé `/health`. Si l’hébergeur demande un Dockerfile, choisir `Dockerfile` et monter un volume persistant sur `/data`.
2. Définir `BACKOFFICE_PASSWORD` dans les variables d’exécution. Générer un mot de passe unique avec `openssl rand -hex 24`.
3. Pour les confirmations, renseigner `SMTP_HOST`, `SMTP_PORT`, `SMTP_SECURE`, `SMTP_USER`, `SMTP_PASS` et `MAIL_FROM` avec une adresse d’envoi validée. Utiliser `false` sur le port 587 avec STARTTLS et `true` sur le port 465 avec TLS direct.
4. Activer HTTPS sur le domaine. Avec un seul proxy de confiance qui transmet les en-têtes du client et si le conteneur est accessible uniquement via ce proxy, régler `PROXY_HOPS=1`. Par défaut, les limites de requêtes utilisent l’adresse de la connexion directe. Derrière un proxy non déclaré, les visiteurs se partagent ce quota.

## Lancement sur un serveur

Depuis la racine du projet, copier `waitlist/env.example` dans `.env.waitlist`, remplir les valeurs puis lancer la commande suivante.

```sh
docker compose --env-file .env.waitlist up -d --build
```

Le proxy de l’hôte peut joindre `127.0.0.1:3100`. Pour changer le port local, ajouter `APP_PORT` dans le fichier. La configuration du serveur utilise uniquement les variables indiquées pour la liste d’attente.

## Données

- Garder une seule instance et le même volume `inscriptions` à chaque déploiement. Sauvegarder régulièrement le fichier SQLite `/data/waitlist.sqlite` hors du serveur, conteneur arrêté. Ne pas supprimer le volume avec `docker compose down -v`.
- La liste démarre vide. Les éventuelles inscriptions PostgreSQL de la plateforme restent séparées. Un redémarrage déconnecte les administrateurs.
- Sans SMTP, le formulaire enregistre les demandes. Après configuration du SMTP, utiliser le back-office pour envoyer les messages en attente ou en échec. Les doublons ne déclenchent pas de nouvel envoi automatique.
