# Parcours de l'arrangeur (user flow)

**Version 0.1** (16 décembre 2026) · Auteur : Luc (PM) · Statut : **proposition, à valider par le Product Owner**
Périmètre : `mvp_v1.2.md` (il l'emporte en cas de contradiction). Décisions déjà prises : `decisions.md`.

Vocabulaire : « arrangeur » = « beatmaker » du MVP. On garde « arrangeur » dans l'application, comme aujourd'hui.

Légende : **[DÉCISION]** = ce que je propose de retenir. **[À VALIDER]** = je fais une hypothèse, le PO tranche. Les points sont regroupés au §9.

---

## 1. Objectif et public

**Public** : un arrangeur débutant ou confirmé, en Côte d'Ivoire, sur téléphone, souvent avec une connexion lente, qui a des prods dans son ordinateur ou dans des conversations WhatsApp.

**Objectif** : qu'il passe de « je découvre » à « ma première prod est dans le feed » le plus vite possible, sans formulaire pénible. Chaque écran doit donner l'impression : *« j'ai du talent, on me met en avant. »*

**Ce que ce document ne couvre pas** : le parcours de l'artiste (DISCOVER), la commande sur inspiration (REQUEST), le paiement. Ils existent dans `mvp_v1.2.md`.

---

## 2. Vue d'ensemble

```mermaid
flowchart TD
    A[Landing : 1 écran, 1 bouton] -->|CTA| B[Google, une touche]
    B -->|refus ou erreur| A
    B -->|compte Google reconnu, profil déjà créé| F
    B -->|nouveau| C[Étape 2 : nom d'arrangeur + où il produit]
    C --> D[Compte créé : arrivée sur SON PROFIL]
    D --> E{Première visite ?}
    E -->|oui| G[Invitation : Ajouter ma première prod]
    G --> H[Studio : 5 étapes]
    D --> H
    H --> I[Prod envoyée]
    I --> F[Feed, onglet Mes prods]
    F -->|onglet Pour toi| J[Feed de tous les arrangeurs]
    D --- K[Profil : onglets Moi, Mes prods, Mes chiffres]
```

En clair, 3 temps :
1. **Entrer** : landing, Google, nom d'arrangeur. Moins d'une minute.
2. **Se voir** : son profil, aéré, en 3 onglets.
3. **Publier** : le Studio, puis le feed.

---

## 3. Étape 1 : la landing (POC)

### 3.1 Principe
**[DÉCISION]** Une seule section « hero » : un écran fixe, **sans scroll**, un seul bouton. Elle lance un défi à l'arrangeur. Nouvelle adresse : `/arrangeur`. Le feed reste sur `/` pour tout le monde.

### 3.2 Contenu (version de départ, texte du PO)

> **Esprit du texte (précision du PO).** Ce n'est pas une promesse de rapidité (« en quelques secondes », jugé bizarre) mais un **défi personnel** : « Tu as 30 secondes… ». L'arrangeur se lance un challenge à lui-même, de façon professionnelle, pour mûrir sa démarche. Ton direct, tutoiement, sans fanfaronnade. **Pas de mention de la commission de 5 %** sur la landing (inutile à ce stade). Le bouton « Commencer avec Google » et le lien discret « Tu cherches des instrus ? Écouter les prods » sont **validés**. Le design est laissé à Ony, on y reviendra.

| Élément | Texte |
|---|---|
| Titre | **Tu as 30 secondes pour trouver un artiste pour ta prod et la vendre.** |
| Sous-titre | Tes prods méritent mieux que de rester dans un disque dur ou des conversations WhatsApp. |
| Bouton (CTA) | **Commencer avec Google** |
| Lien discret en bas | Tu cherches des instrus ? Écouter les prods |

Variantes à tester (une seule affichée à la fois, tirée au hasard ou une semaine chacune) :

| | Titre | Bouton |
|---|---|---|
| **A** (départ, validée par le PO) | Tu as 30 secondes pour trouver un artiste pour ta prod et la vendre. | Commencer avec Google |
| **B** | Ta prod est prête. Il ne lui manque qu'un artiste. | Publier ma première prod |
| **C** | Montre ton talent. Les artistes t'attendent. | S'inscrire avec Google |

Le sous-titre reste identique. **[À VALIDER]** : on teste les variantes, ou on fige A pour le pilote (10 arrangeurs : trop peu pour comparer, voir §8).

### 3.3 Éléments visuels (design system violet sobre, `doc/design/design-system.md`)
- Fond Nuit `#0B0614`, une lueur violette douce derrière le texte, grain léger. Pas d'effet sur le texte ni sur le bouton.
- Logo A horizontal en haut (`logo-a-horizontal-sans-fond.svg`).
- Texte Brume `#F0E8FF`. Bouton lilas `#C4A4F4`, texte `#190B2E`. C'est le **seul** bouton plein de l'écran.
- Au centre, un petit visuel qui montre le résultat : une **onde sonore** qui bouge doucement, avec une carte de prod (« @tonnom · Zouglou · 5 000 FCFA ») qui apparaît. Léger : pas de vidéo, une animation CSS. Coupée si l'appareil demande « réduire les animations ».
- Ton : tutoiement, phrases courtes (comme le design system).

### 3.4 Comportement sur téléphone et petit écran
- Hauteur = l'écran visible (`100dvh`), jamais de scroll, même quand la barre du navigateur apparaît.
- Contenu centré, bouton en bas, à portée du pouce, hauteur 48 px minimum, largeur presque totale.
- Texte : titre 28 à 32 px sur téléphone.
- **Écran court** (moins de 600 px de haut, ou téléphone couché) : le visuel disparaît, le titre, le sous-titre et le bouton restent toujours visibles.
- Ordinateur : même écran, colonne centrée (environ 480 px) sur le fond sombre.
- La barre de navigation du bas n'est **pas** affichée sur la landing.

### 3.5 Qui arrive sur la page

| Cas | Ce qui se passe |
|---|---|
| Pas connecté | Il voit la landing. Le bouton lance Google directement (pas de page intermédiaire). |
| Connecté, **déjà arrangeur** | Pas de landing : il va directement au feed, onglet **Mes prods**. |
| Connecté, **artiste** (pas arrangeur) | Il voit la landing. Le bouton devient **« Devenir arrangeur »** et l'envoie à l'étape 2 (pas de nouvelle connexion). **[À VALIDER]** : un même compte peut être artiste et arrangeur. C'est déjà possible dans l'application. |
| Connecté, inscription arrangeur commencée mais pas finie | Il reprend à l'étape 2. |
| Artiste non connecté qui arrive par erreur | Il lit la landing, comprend que c'est pour les arrangeurs, et utilise le lien « Tu cherches des instrus ? Écouter les prods » qui l'amène au feed (écoute possible sans compte). |

### 3.6 Cas d'erreur
| Situation | Message |
|---|---|
| Il ferme la fenêtre Google ou refuse | « Connexion annulée. Tu peux réessayer quand tu veux. » (retour à la landing) |
| Google ne répond pas / pas de réseau | « Impossible de te connecter pour le moment. Vérifie ta connexion et réessaie. » |
| Lien ouvert dans WhatsApp ou Facebook | Google bloque souvent la connexion dans ces mini-navigateurs. Message : « Ouvre ce lien dans Chrome pour continuer » avec un bouton « Copier le lien ». **Risque réel, à tester sur de vrais téléphones**, car beaucoup de liens seront partagés par WhatsApp. |

---

## 4. Étape 2 : inscription (Google) et informations complémentaires

### 4.1 Inscription : Google seulement
**[DÉCISION]** Depuis la landing, il n'y a **que** le bouton Google. Pas de mot de passe, pas de formulaire. Une touche, puis il revient dans l'application.
Prérequis technique : les clés Google doivent être configurées (aujourd'hui l'application affiche « Google sera actif dès que les clés Google seront configurées »).

Donnée collectée : nom, e-mail et photo du compte Google (fournis par Google).

### 4.2 Écran « Dernière étape » (2 champs)

| Élément | Détail |
|---|---|
| Titre | Dernière étape |
| Sous-titre | Dis-nous comment on t'appelle. |
| Champ 1 | **Ton nom d'arrangeur** (obligatoire). Aide : « Le nom qui s'affiche sur tes prods, comme un nom de scène. » Pré-rempli avec le nom Google, modifiable. |
| Champ 2 | **Ton style musical** : le style dans lequel tu produis (voir ci-dessous) |
| Engagements | Une case : « J'accepte les engagements » + lien « Lire » (fenêtre avec les 4 phrases déjà dans l'application) |
| Bouton | **Créer mon compte** |

**Le champ 2 : le style musical (décision du PO).** L'étape 2 demande le nom d'arrangeur **et le style musical qu'il produit**. (Ce n'est ni le logiciel ni un lien vers une plateforme : ces idées sont abandonnées.)

**[DÉCISION]** : pastilles à toucher parmi la liste de genres **déjà dans l'application** : Zouglou, Coupé-décalé, Rap ivoire, Afrobeats, Gospel, Autre. L'arrangeur en choisit **1 à 3**. Obligatoire. Affiché sur le profil : « Style : Zouglou, Afrobeats ». Ce champ correspond à la colonne `specialties` qui existe déjà (aucune nouvelle colonne). Il sert aussi à relier l'arrangeur aux demandes des artistes du même genre.

### 4.3 Règles du nom d'arrangeur
- 2 à 30 caractères, lettres, chiffres, espaces, `.` `-` `_`.
- **Unique** (sans tenir compte des majuscules et accents) : il sert d'identifiant `@nom` dans le feed. **[À VALIDER]**, aujourd'hui rien n'empêche deux arrangeurs de porter le même nom.

### 4.4 Cas d'erreur
| Situation | Message |
|---|---|
| Nom vide | « Dis-nous ton nom d'arrangeur. » |
| Nom trop court / trop long | « Entre 2 et 30 caractères. » |
| Caractères interdits | « Lettres, chiffres, espaces, point, tiret et underscore seulement. » |
| Nom déjà pris | « Ce nom est déjà pris. Essaie [nom]2 ou [nom]_prod. » |
| Aucun style choisi | « Choisis au moins un style (3 au maximum). » |
| Case non cochée | « Accepte les engagements pour continuer. » |
| Il quitte avant la fin | Son compte Google existe, mais pas son profil. À sa prochaine connexion il revient sur cette étape. |

### 4.5 Ce qu'on ne demande plus à l'inscription
Aujourd'hui l'assistant d'inscription (3 écrans) demande aussi : ville, présentation, spécialités, téléphone, opérateur et numéro Mobile Money, numéro BURIDA. **[DÉCISION]** : tout cela quitte l'inscription et passe dans l'onglet « Moi » du profil (§5), sans bloquer la publication.
Une seule information devient **obligatoire plus tard** : le numéro Mobile Money, nécessaire pour recevoir l'argent d'une vente. Un bandeau le rappelle (« Ajoute ton numéro pour être payé »).
**[DÉCISION du PO]** : **plus aucune validation ni vérification** de l'arrangeur au POC (voir §6.3). Le téléphone n'est donc plus nécessaire à l'inscription.

---

## 5. Étape 3 : son profil

### 5.1 Arrivée
Juste après « Créer mon compte » : écran de bienvenue très court puis le profil.
- Message : « Bienvenue @nom ! Ton compte est prêt. »
- Bouton principal : **Ajouter ma première prod**.
Au profil, un seul bouton plein (« Ajouter une prod »). Les autres actions sont discrètes.

### 5.2 Structure : 3 onglets
Accès : bouton « Profil » de la barre du bas. En haut : pastille avec l'initiale (ou la photo Google), `@nom`, « Style : Zouglou, Afrobeats ». Pas de badge de validation. Dessous, 3 onglets.

#### Onglet 1 : « Moi » (informations personnelles)
Trois **cartes** séparées, chacune avec un bouton « Modifier » qui ouvre une petite fenêtre (jamais un long formulaire).

| Carte | Contenu | Obligatoire ? |
|---|---|---|
| **Mon identité** | Nom d'arrangeur, styles musicaux (1 à 3, liste existante : Zouglou, Coupé-décalé, Rap ivoire, Afrobeats, Gospel, Autre), ville, présentation (500 caractères max) | Nom et style seuls |
| **Où je reçois mon argent** | Opérateur (Orange Money, Wave, MTN MoMo, Moov Money), numéro Mobile Money, téléphone / WhatsApp | Avant la première vente |
| **Mon compte** | E-mail Google (non modifiable), numéro BURIDA (facultatif), engagements acceptés, **Se déconnecter** | Non |

Jauge discrète « Profil complet à 60 % » qui pousse à remplir sans bloquer. Elle compte la ville, la présentation, les genres, le numéro Mobile Money.

#### Onglet 2 : « Mes prods »
- Liste de **cartes** (une prod par carte) : titre, genre et ambiance, offres actives avec prix, statut, nombre de j'aime et de sauvegardes.
- Statuts : **En ligne**, **Masquée**, **Vendue en exclusivité**. (Plus de statut « En vérification » : tout est en ligne tout de suite.)
- Touche sur une carte : ouvre la prod dans le feed (onglet Mes prods).
- Bouton « Ajouter une prod » en haut.
- Vide : « Aucune prod pour l'instant. Ta première prod peut être en ligne en 5 minutes. » + bouton.
- **Hors POC** : modifier une prod, la retirer, changer un prix. Au POC, pour retirer une prod, l'arrangeur écrit à l'équipe. **[À VALIDER]**

#### Onglet 3 : « Mes chiffres » (KPI de vente)
Vocabulaire simple, chaque chiffre a une phrase d'aide (touche sur « ? »).

| KPI | Explication affichée | Faisable au POC ? |
|---|---|---|
| **Ventes** | Nombre de prods vendues | **Oui** (commandes payées) |
| **Revenus nets** | Ce que tu reçois : le prix payé moins 5 % de commission. Ex. : 5 000 FCFA payés = 4 750 FCFA pour toi | **Oui** (prix moins commission déjà calculés) |
| **J'aime** | Combien de personnes ont aimé tes prods | **Oui** |
| **Sauvegardes** | Combien de personnes ont gardé tes prods pour plus tard | **Oui** |
| **Détail par prod** | Un petit tableau : prod, j'aime, sauvegardes, ventes, revenu | **Oui** |
| **Dernières ventes** | Prod, offre, acheteur, montant net, date | **Oui** (existe déjà) |
| **Écoutes** | Combien de fois ton extrait a été écouté (au moins 3 secondes) | **Pas encore mesuré.** Petit ajout possible (**[À VALIDER]**) : c'est le chiffre qui motive le plus un débutant |
| **Taux de conversion** | Sur 100 écoutes, combien finissent par un achat (ventes ÷ écoutes) | Plus tard (dépend des écoutes) |
| **Prod la plus aimée / la plus vendue** | Aide à savoir quoi refaire | Plus tard |
| **Évolution (7 jours, 30 jours)** | Courbe ou flèche « en hausse » | Plus tard. Au POC : total depuis le début seulement |
| **À recevoir / déjà versé** | Suivi des versements | Plus tard (dépend du paiement réel) |
| Partages, ouvertures de la fiche d'offres | | Plus tard |

Présentation : en haut **4 grosses cartes** (Ventes, Revenus nets, J'aime, Sauvegardes), puis le détail par prod, puis les dernières ventes. Pas de graphique au POC. Si aucune vente : « Pas encore de vente. Une prod avec une offre Maquette gratuite attire plus d'artistes. » (conseil, pas une règle).
Rappel : `mvp_v1.2.md` §9 laisse les « statistiques détaillées » hors périmètre. Ici on ne met que ce qui est déjà en base ou presque.

### 5.3 Cas particuliers
| Situation | Affichage |
|---|---|
| Numéro Mobile Money manquant | Bandeau doux : « Ajoute ton numéro pour être payé quand tu vends. » (voir §4.5) |
| Profil refusé | « Ton profil n'a pas été accepté. » + comment contacter l'équipe |
| Compte suspendu | « Ton compte est suspendu. Contacte l'équipe. » |

---

## 6. Étape 4 : ajouter une prod (le « Studio »)

### 6.1 Principe
Un écran par étape, une seule chose à faire à la fois, barre de progression en haut (« Étape 2 sur 5 »), bouton « Retour » partout. Accès : bouton **+** de la barre du bas, ou « Ajouter une prod » du profil.
**Objectif de temps** : première prod publiée en moins de 5 minutes après l'inscription.

### 6.2 Les 5 étapes

**Étape 1 : Ta prod**
- Action : choisir **un fichier audio** (MP3, WAV, M4A, etc., 100 Mo maximum, limites actuelles).
- Texte : « Choisis ta prod. » / aide : « Prends le fichier le plus complet que tu as. »
- Une fois choisi : nom du fichier, durée, bouton « Changer de fichier ».
- Erreurs : « Format non accepté (mp3, wav, m4a…). » · « Fichier trop lourd (100 Mo maximum). » · « Impossible de lire ce fichier audio. » · « Ta prod doit durer au moins 10 secondes. »

**Étape 2 : Ton extrait** (le cœur du Studio)
- Ce qu'il voit : l'**onde sonore** de sa prod sur toute la largeur, avec une **zone surlignée** (l'extrait). Il règle :
  - **Début** et **fin** en faisant glisser les deux poignées, ou avec les boutons `−1 s` / `+1 s` (plus précis au doigt) ;
  - bouton **Écouter l'extrait** (il joue en boucle, c'est ce qu'entendront les artistes).
- Affichage : « Extrait : de 0:42 à 1:12 · 30 s ».
- **[DÉCISION proposée]** Longueur entre **10 s et 60 s** (60 s = limite actuelle). Par défaut : début à 0:00, longueur 30 s. **[À VALIDER]**
- Textes : « Choisis le moment le plus fort de ta prod. C'est ce que les artistes entendront dans le feed. » · conseil : « Mets ta signature audio dans l'extrait pour qu'on retienne ton nom. »
- Erreurs : « L'extrait doit durer au moins 10 secondes. » · « L'extrait ne peut pas dépasser 60 secondes. » · si la prod fait moins de 60 s, la fin ne dépasse pas la fin de la prod.
- Version simple si le téléphone ne peut pas dessiner l'onde (fichier lourd, téléphone modeste) : deux curseurs « Début » et « Longueur » + bouton Écouter. Même résultat, moins joli.
- Aujourd'hui : l'extrait est **les 60 premières secondes**, sans choix. C'est le principal changement du Studio.

**Étape 3 : Infos**
| Champ | Règle |
|---|---|
| Titre | Obligatoire, 80 caractères max |
| Genre | Liste (Zouglou, Coupé-décalé, Rap ivoire, Afrobeats, Gospel, Autre) |
| Ambiance | Obligatoire, 40 caractères max, avec pastilles de suggestion : Festif, Mélancolique, Sombre, Chill, Énergique, Romantique |
Ces mots deviennent les `#hashtags` du feed.
Erreurs : « Champ obligatoire : Titre. » · « Choisis un genre. » · « Titre : 80 caractères maximum. »

**Étape 4 : Offres et prix**
Trois cartes, une par offre, avec un interrupteur. Au moins une offre active.

| Offre | Prix | Fichier à fournir | Aide affichée |
|---|---|---|---|
| **Maquette** | Gratuit | MP3 avec ta signature audio | « Pour s'entraîner et partager, sans gagner d'argent. » |
| **Standard** | 5 000 FCFA conseillé (minimum 3 000) | MP3 ou WAV sans signature | « 1 morceau, 3 ans, 100 000 écoutes. Ta prod reste en vente. » |
| **Exclusive** | 50 000 FCFA conseillé (minimum 25 000) | WAV, ou archive avec pistes séparées | « Un seul acheteur, ta prod est retirée de la vente. » |

- Sous chaque prix, le net en direct : « Tu reçois 4 750 FCFA » (95 %).
- Bouton « Utiliser le fichier de l'étape 1 » pour éviter de renvoyer le même fichier (hypothèse : accepté pour Standard et Exclusive ; la Maquette demande un MP3 avec signature).
- Erreurs : « Active au moins une offre. » · « Prix invalide (minimum 3 000 FCFA). » · « Fichier obligatoire : Standard. »
- Les droits sont rappelés en phrases simples (textes existants).

**Étape 5 : Vérifier et publier**
- Récapitulatif en une carte : titre, genre, ambiance, extrait (bouton écouter), offres et prix.
- Case obligatoire : **« Je certifie détenir tous les droits sur cette prod, échantillons compris. »**
- Bouton : **Publier ma prod**.
- Erreur : « Tu dois certifier détenir les droits. »

### 6.3 Après « Publier » : mise en ligne immédiate, sans validation

**[DÉCISION du PO]** : **pas de validation, et pas de compte administrateur pour l'instant.** Dès que l'arrangeur a fini l'inscription, il n'y a plus d'attente : sa prod est **en ligne dans le feed immédiatement** après « Publier ».

- Le profil de l'arrangeur est créé directement **« en ligne »** (le statut « en attente » n'existe plus au POC).
- Aucune écoute ni vérification des droits par l'équipe avant la mise en ligne.
- Le **signalement** des prods reste dans l'application (bouton « Signaler »), mais **il n'y a pas d'écran d'administration utilisé au POC** : on traite à la main si besoin (voir le risque ci-dessous).

**Risque à connaître (à confirmer par le PO).** Sans validation, rien n'empêche quelqu'un de publier une prod qui ne lui appartient pas. Les protections au POC : la case « je certifie détenir les droits » (déjà dans le Studio), le contrat PDF, le bouton « Signaler », et le fait que le pilote ne compte que quelques arrangeurs connus (10 prévus). Il faut garder **au minimum un moyen de retirer une prod** (via la base de données, sans écran) si un artiste ou un ayant droit se plaint. Une vraie modération reviendra après le pilote.

Message après publication : « Ta prod est en ligne ! » + « La voir dans le feed ».

### 6.4 Erreurs générales du Studio
| Situation | Comportement |
|---|---|
| Connexion perdue pendant l'envoi | « La connexion a coupé. Ta prod n'est pas perdue : réessaie. » Les champs déjà remplis restent. |
| Envoi long (gros fichiers) | Barre de progression, « Envoi en cours, ne ferme pas l'application. » |
| Il quitte le Studio en cours de route | Message : « Si tu quittes, ta prod ne sera pas gardée. » Pas de brouillon au POC. |
| Non connecté, ou pas arrangeur | Redirection vers la landing |
| Profil refusé / compte suspendu | Publication bloquée avec message clair |

### 6.5 Mesure
Chaque étape est comptée (arrivée, abandon, erreur) pour savoir où les gens bloquent pendant le pilote.

---

## 7. Étape 5 : le feed vu par l'arrangeur

**[DÉCISION]** L'arrangeur voit **le même feed que les artistes** (les prods de tout le monde) et **un onglet de plus**.

- Haut de l'écran : **Mes prods** · **Pour toi** (même emplacement et même style que « Sauvegardées » · « Pour toi » côté artiste). Recherche (loupe) inchangée à droite.
- **Onglet de départ** : « Pour toi » quand il ouvre l'application ; **« Mes prods »** juste après une publication, et à sa toute première connexion.
- **« Mes prods »** : ses prods seulement, dans le même format (swipe vertical, extrait lancé automatiquement, mêmes boutons j'aime / sauvegarder / partager). Particularités :
  - il voit **toutes** ses prods, y compris « masquée » ou « vendue », avec une petite étiquette de statut ;
  - à la place de « Voir les offres », le bouton montre ses offres et ses prix (« Mes offres »).
- **Vide** : « Tu n'as pas encore de prod. Publie la première ! » + bouton **Ajouter une prod**.
- **« Sauvegardées »** : **[À VALIDER]** masqué pour l'arrangeur pour garder 2 onglets simples (il peut tout de même sauvegarder une prod).
- Barre du bas pour l'arrangeur : le bouton du centre devient **+** (ajouter une prod) à la place de « Fredonner une idée ». **[À VALIDER]** : « Studio » reste réservé à l'espace artiste « bientôt disponible ».

---

## 8. Ce qui est dans le POC et ce qui vient plus tard

| Élément | POC | Plus tard |
|---|---|---|
| Landing hero unique, un bouton | Oui | Page longue, preuves sociales, vidéos |
| Variantes de texte | Au choix du PO (§3.2) | Test A/B outillé |
| Inscription Google seule | Oui | E-mail, Apple, autres |
| Nom d'arrangeur + style musical | Oui | Lien YouTube / SoundCloud, vérification d'identité |
| Profil à 3 onglets | Oui | Photo de profil personnalisée, page publique de l'arrangeur |
| Modifier ses infos personnelles | Oui | |
| KPI : ventes, revenus nets, j'aime, sauvegardes, détail par prod | Oui | |
| Écoutes | À décider | Conversion, évolution dans le temps, versements |
| Studio : fichier, extrait choisi, infos, offres, droits | Oui | Fondu d'entrée/sortie, brouillons, plusieurs extraits |
| Modifier / retirer une prod soi-même | Non | Oui |
| Onglet « Mes prods » dans le feed | Oui | |
| Validation admin | **Aucune** (mise en ligne immédiate) | Modération, écran d'administration |
| Paiement réel | Dépend du lot 4 | |

### Critères de réussite (à mesurer pendant le pilote)

Pilote de référence : 10 arrangeurs, 6 semaines (`livrables-poc.md`). Seuils **proposés**, à ajuster.

| Mesure | Comment | Seuil proposé |
|---|---|---|
| Inscription terminée | Profils créés ÷ connexions Google réussies depuis la landing | **au moins 85 %** |
| Temps d'inscription | De la touche sur le bouton à l'arrivée sur le profil (médiane) | **moins de 60 s** |
| Première prod publiée | Temps entre la fin d'inscription et la première prod envoyée (médiane) | **moins de 5 min** |
| Activation | Arrangeurs inscrits qui publient au moins 1 prod en 7 jours | **au moins 70 %** (7 sur 10) |
| Réussite du Studio | Studios commencés qui finissent par une publication | **au moins 75 %** |
| Volume | Prods en ligne | **au moins 30** (déjà dans `livrables-poc.md`) |
| Landing | Touches sur le bouton ÷ visites | À mesurer d'abord, pas de seuil au premier test |

Note : « visites de la landing » demande un outil de mesure simple (compteur respectueux de la vie privée). Sans lui, on ne mesure que ce qui est en base. **[À VALIDER]**

---

## 9. À VALIDER par le Product Owner

| # | Sujet | Mon hypothèse |
|---|---|---|
| V1 | ~~Le site de musique où il fait ses prods~~ | **TRANCHÉ par le PO : c'est le STYLE MUSICAL** produit (1 à 3 genres de la liste existante), obligatoire à l'étape 2. |
| V2 | **Validation admin** | **TRANCHÉ par le PO : aucune validation, pas de compte administrateur pour l'instant.** Tout est en ligne immédiatement. Risque sur les droits à suivre (§6.3). |
| V3 | Téléphone | Sans vérification, le téléphone / WhatsApp devient facultatif dans « Moi ». Seul le numéro Mobile Money est obligatoire avant la 1re vente. |
| V4 | Le reste de l'ancien formulaire (ville, bio, genres, Mobile Money, BURIDA) | Déplacé dans l'onglet « Moi », seul le Mobile Money est obligatoire (avant la 1re vente). |
| V5 | Engagements | Une case à l'étape 2 (obligation de consentement, à confirmer avec le juriste). |
| V6 | Nom d'arrangeur unique | Oui, car il sert de `@nom`. |
| V7 | Longueur de l'extrait | 10 à 60 secondes, 30 s par défaut. |
| V8 | Un compte artiste peut devenir arrangeur | Oui, avec le même compte Google. |
| V9 | Variantes de landing (A, B, C) | **TRANCHÉ : on part sur A** (« Tu as 30 secondes pour trouver un artiste pour ta prod et la vendre »). Test sérieux seulement après le pilote. |
| V10 | Écoutes dans « Mes chiffres » | Je recommande de les ajouter au POC (petit compteur), même si « statistiques détaillées » est hors périmètre du MVP. |
| V11 | Onglets du feed arrangeur | Mes prods · Pour toi (« Sauvegardées » masqué). Départ sur Pour toi, sauf après publication. |
| V12 | Barre du bas arrangeur | Bouton central « + » vers le Studio de publication. |
| V13 | Pas de modification ni suppression de prod au POC | L'arrangeur contacte l'équipe. |
| V14 | Mesure de la landing | Ajouter un compteur de visites simple. |
| V15 | Appel par WhatsApp/Facebook | Prévoir le message « Ouvre dans Chrome » (risque de blocage Google). |

---

## 10. Ce qui change par rapport à l'application actuelle (pour Yony)

État actuel observé dans `web/` : `/devenir-arrangeur` (assistant en 3 écrans qui demande 10 champs), `/bienvenue` (choix artiste / arrangeur), `/studio` (liste + ventes + propositions), `/studio/publier` (formulaire unique), `/moi` (profil commun), feed avec onglets « Sauvegardées » et « Pour toi ».

| # | Changement | Détail |
|---|---|---|
| 1 | **Nouvelle landing** `/arrangeur` | Titre : « Tu as 30 secondes pour trouver un artiste pour ta prod et la vendre. » ; sous-titre et lien discret du §3.2 ; pas de mention des 5 %. Hero unique, sans scroll, sans barre du bas, un bouton qui appelle directement `signIn.social("google")` avec retour sur l'étape 2. Redirections du §3.5. Message « ouvre dans Chrome » pour les navigateurs intégrés. Aspects visuels : `doc/design/` (tokens et logo A). |
| 2 | **Connexion Google seule** depuis la landing | Variante de `login-form.tsx` sans e-mail ni mot de passe. La page `/connexion` actuelle peut rester pour les artistes. |
| 3 | **Inscription réduite** | `devenir-arrangeur/wizard.tsx` (3 écrans) remplacé par un écran à 2 champs + case d'engagements. `registerCreator` ne demande plus que **nom d'arrangeur, style musical (1 à 3 genres, colonne `specialties`)** et acceptation des engagements. |
| 4 | **Base de données** | `creator_profile` : `bio`, `city`, `phone`, `payout_operator`, `payout_number` doivent devenir **facultatifs** (ils sont obligatoires aujourd'hui). `specialties` reste **obligatoire** (c'est le style musical demandé à l'étape 2) ; **aucune colonne `software`**. Nom d'arrangeur **unique** (sans tenir compte des majuscules ni des accents). |
| 5 | **Contrôle avant paiement** | Le numéro Mobile Money devient obligatoire seulement avant la première vente (bandeau dans le profil, blocage au moment de payer). |
| 6 | **Profil à 3 onglets** | `/moi` pour un arrangeur : onglets **Moi / Mes prods / Mes chiffres**. Reprend le contenu de l'actuel `/studio` (prods, ventes). Nouvelle action « modifier mon profil » (elle n'existe pas). Les « propositions envoyées » restent accessibles par un lien en bas de « Mes chiffres ». |
| 7 | **KPI** | Requêtes sur les commandes payées (ventes, revenus nets = prix − commission), j'aime, sauvegardes, détail par prod. Écoutes : nouvelle table ou compteur (V10). |
| 8 | **Studio en 5 étapes** | `/studio/publier` devient un assistant. Étape extrait : onde sonore (ou curseurs si le téléphone ne suit pas), poignées début / fin, lecture en boucle. |
| 9 | **Extrait choisi** | `savePreview` coupe aujourd'hui `-t 60` depuis le début. Il doit prendre un **début** et une **durée** (`-ss` et `-t`), vérifiés côté serveur (10 à 60 s, dans la durée de la prod). `publishBeat` reçoit ces deux valeurs. |
| 10 | **Un seul fichier de départ** | L'extrait est tiré du fichier de l'étape 1 (au lieu d'un fichier « extrait » séparé). Les fichiers par offre restent, avec le raccourci « utiliser le fichier de l'étape 1 ». À vérifier : envoyer le fichier dès l'étape 1 pour ne pas tout envoyer à la fin sur une connexion lente. |
| 11 | **Fin de la validation** | `registerCreator` crée le profil directement en statut **`approved`** (plus de « pending »). Plus de badge ni de bandeau « En vérification ». Message de publication unique : « Ta prod est en ligne ! ». |
| 12 | **Feed arrangeur** | `components/feed.tsx` : onglets **Mes prods / Pour toi** pour un arrangeur (au lieu de Sauvegardées / Pour toi). Nouvelle requête « mes prods » qui inclut les prods non visibles (`getFeed` ne montre que les prods publiées). Étiquette de statut et bouton « Mes offres ». |
| 13 | **Barre du bas** | `bottom-nav.tsx` : pour un arrangeur, bouton central « + » vers le Studio de publication. Masquée sur la landing et sur l'étape 2. |
| 14 | **Redirections** | Arrangeur existant : accueil sur le feed. Inscription non terminée : retour étape 2. `/bienvenue` reste pour ceux qui se connectent par la page `/connexion` normale. |
| 15 | **Administration** | **Ne rien construire.** Pas de compte ni d'écran admin utilisé au POC. L'écran `/admin` existant peut rester sans être utilisé. Prévoir un moyen simple de retirer une prod (commande ou requête, sans écran). |
| 16 | **Textes** | Tutoiement partout (certains messages d'erreur actuels vouvoient : « Choisissez… »). Textes de ce document à reprendre tels quels. |
| 17 | **Mesures** | Compter les étapes du Studio et les événements d'inscription (début, fin) pour les critères du §8. |

Ordre conseillé : 4 → 3 → 1 et 2 → 6 → 8 et 9 → 12 et 13 → 7 → reste.
