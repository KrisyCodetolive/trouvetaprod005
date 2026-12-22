# Interfaces de l'arrangeur : écrans, états, consignes

**Version 0.1** (16 décembre 2026) · Auteur : Ony (Marketing et Design) · Statut : **proposition, à valider par le Product Owner**
Source du parcours : `../../product/parcours-arrangeur.md` (Luc, v0.1). Périmètre : `../../product/mvp_v1.2.md` (il l'emporte). Design system : `../design-system.md`, `../tokens.css`. Je ne change aucune règle métier : tout ce qui n'est pas dans le parcours de Luc est marqué **[HYPOTHÈSE]** et repris dans « À VALIDER ».

**Où voir les maquettes** : ouvrir `maquettes/index.html` dans un navigateur. Chaque écran est une page HTML seule (cadre téléphone 390 x 844, aucune dépendance, aucune image : tout est en CSS et SVG). Les écrans sont reliés entre eux : landing → Google (simulé) → dernière étape → profil → Studio → feed. Les sources et le script d'assemblage sont dans `maquettes/_src/` (`python3 build.py` régénère les pages).

| Fichier | Écran |
|---|---|
| `maquettes/landing-a.html` | Landing /arrangeur, direction A (sobre, typographique) |
| `maquettes/landing-b.html` | Landing /arrangeur, direction B (onde sonore et carte de prod) |
| `maquettes/etape2.html` | « Dernière étape » : nom d'arrangeur, style musical, engagements |
| `maquettes/profil.html` | Profil : Moi / Mes prods / Mes chiffres (états nouveau compte et compte actif) |
| `maquettes/studio.html` | Studio en 5 étapes + « Ta prod est en ligne ! » |
| `maquettes/feed.html` | Feed de l'arrangeur : Pour toi / Mes prods |

Sur chaque page, un panneau à droite du téléphone (ordinateur) permet de forcer les états : vide, chargement, hors-ligne, coupure pendant l'envoi, téléphone modeste. Ajouter `?small` à l'adresse affiche le cadre en 360 x 560 pour voir l'écran court.

---

## À VALIDER

Ce sont mes choix là où le parcours de Luc ne tranchait pas. Dites-moi oui ou non ; sans réponse, je garde la colonne « Ma proposition ».

| # | Sujet | Ma proposition |
|---|---|---|
| D1 | **Direction de la landing** | **B** (onde sonore et carte de prod). A sert de repli : elle est affichée si le téléphone est en mode économe. Raisons au §1.3. |
| D2 | **4e bouton de la barre du bas** pour l'arrangeur | Aujourd'hui : Accueil, Demandes, bouton central, **Studio**, Profil. Comme le « + » prend le rôle de « Studio » pour l'arrangeur, le 4e bouton devient **« Chiffres »** (raccourci vers Profil > Mes chiffres). Pas dans le parcours de Luc. Alternative : « Sauvegardes ». |
| D3 | **Mes chiffres : les « Écoutes »** | Carte pointillée « À valider » dans la maquette. Si le PO dit non, on retire la carte (rien d'autre ne change). Rappel de Luc (V10) : c'est le chiffre qui motive le plus un débutant. |
| D4 | **Studio, offres au départ** | Standard activée et préremplie à 5 000 FCFA avec le fichier de l'étape 1 ; Maquette et Exclusive désactivées (elles demandent chacune un choix). Le conseil « une Maquette gratuite attire plus d'artistes » est dans Mes chiffres, pas imposé. |
| D5 | **Extrait au départ** | De 0:00 à 0:30 (règle de Luc). L'arrangeur déplace ensuite les poignées. Le déplacement de toute la zone d'un coup (glisser au milieu) est un ajout de ma part. |
| D6 | **Quitter le Studio** | La croix en haut à droite ouvre « Si tu quittes, ta prod ne sera pas gardée. » avec « Rester » (bouton plein) et « Quitter ». Texte de Luc, fenêtre de ma part. |
| D7 | **Statuts d'une prod** | En ligne = vert, Masquée = jaune avec un œil barré, Vendue en exclusivité = blanc cassé avec une étiquette. Toujours un mot, jamais la couleur seule. |
| D8 | **Bouton Google** | Le « G » officiel en couleurs dans une pastille blanche, posée sur notre bouton lilas. Google impose ses règles de marque : à vérifier avec Yony au branchement. |
| D9 | **Icône de l'application** | Variante **C** (choix du PO). J'ai mis à jour `../design-system.md` (§3) : l'icône vient de `logo/final/icones/c/`, le logo dans l'interface reste la variante A. |
| D10 | **Taille du texte sous les icônes de la barre du bas** | 11 px au lieu de 10 px dans le code actuel (le design system interdit moins de 12 px pour du texte courant ; 11 px est mon minimum pour une étiquette de navigation). |
| D11 | **Landing A sur écran court** | Le grand « 30 » disparaît sous **660 px** de haut (et pas 600) : à 640 px il ferait déborder le bouton. Le titre, le sous-titre, le bouton et le lien restent toujours visibles. |
| D12 | **Se déconnecter** | Placé dans la carte « Mon compte » de l'onglet Moi (Luc l'y avait mis). |
| D13 | **Photo de profil** | La maquette montre l'initiale. Si on prend la photo du compte Google, même cadre rond, l'initiale reste le repli. |

---

## 0. Ce qui est commun à tous les écrans

### 0.1 Repris tel quel du feed codé (`web/`)
- Ambiance TikTok plein écran, trois fonds en dégradé (`BACKDROPS` de `feed.tsx`) et grain léger, colonne d'actions à droite (avatar, j'aime, sauvegarder, partager, disque qui tourne), texte en bas à gauche (@nom, titre, #mots-clés), barre de progression fine.
- Bouton d'appel : ombre décalée nette `4px 4px 0 violet-800`, dégradé lilas, qui s'enfonce de 3 px à l'appui (c'est la classe `.cta-offers`). **Je l'ai généralisée** à tous les boutons pleins (`.btn-primary`) : un seul bouton plein par écran.
- Barre du bas : fond de l'application, filet clair en haut, icône « bold » pleine pour l'entrée active et « light » (contour fin) pour les autres. Bouton central en trois couches (violet, lilas, blanc cassé), comme `bottom-nav.tsx`.
- Fenêtre qui monte du bas (`OffersSheet`) : même fond, mêmes coins, même poignée.

### 0.2 Icônes
Le code utilise le paquet `react-iconly` (jeux « light » et « bold »). Dans les maquettes (sans dépendance), j'ai dessiné des SVG simples dans le même esprit : trait de 1,6 px arrondi pour le « light », forme pleine pour le « bold ». **Ce ne sont pas les vrais glyphes Iconly** : en code, utiliser le paquet. Correspondance :

| Maquette | Iconly (nom probable) | Où |
|---|---|---|
| home, message, user, search, heart, bookmark, send, play | Home, Message, User, Search, Heart, Bookmark, Send, Play | Déjà utilisées dans le code |
| plus | Plus (bold) | Bouton central « + » |
| chart | Chart | « Chiffres » dans la barre du bas |
| wallet | Wallet | Bandeau et carte « Où je reçois mon argent » |
| eyeoff | Hide | Statut « Masquée » |
| upload, note, file | Upload, Voice ou Volume, Document | Studio, étape 1 |
| loop, pause | Swap ou Activity, Pause | Studio, étape 2 |
| help, lock, edit, tag, alert, wifioff, logout, star | Info Circle, Lock, Edit, Ticket Star ou Discount, Danger, (aucune : garder le SVG), Logout, Star | Aides, compte, états |

Si un nom n'existe pas dans le paquet, garder le SVG de la maquette plutôt que changer de style.

### 0.3 Composants nouveaux (absents du code actuel)
Pastille à choix (`.pill`, 44 px, coche quand choisie) · interrupteur (`.switch`, zone de 56 x 44) · case à cocher 22 px (`.check`) · carte (`.card`) · badge de statut (`.badge`) · bandeau (`.banner`, jaune pour une aide, rose pour une erreur) · onglets de profil (`role="tablist"`) · poignée glissante avec curseur accessible (`role="slider"`) · jauge de progression · barre d'étapes à 5 segments · carte de chiffre avec « ? » · squelette de chargement (`.skel`).

### 0.4 Règles de tous les états
- **Chargement** : squelette (blocs qui pulsent doucement) pour les listes ; libellé conservé + bouton inactif pour les envois. Jamais d'écran blanc.
- **Erreur** : phrase concrète sous le champ, en rose `#FF7A8E`, avec `role="alert"`, jamais la couleur seule (le texte dit quoi faire). Le bouton reste actif : l'erreur apparaît à l'appui (c'est plus clair qu'un bouton grisé sans explication).
- **Hors-ligne** : bandeau fin en haut « Hors connexion. … » (icône + texte). Ce qui est déjà affiché reste ; ce qui demande le réseau (envoi, connexion Google) dit pourquoi il attend.
- **Petit écran** (moins de 600 px de haut ou 360 px de large) : le décor disparaît d'abord, jamais le texte ni le bouton ; le contenu des écrans de saisie défile au-dessus d'un pied de page collé en bas avec le bouton.
- **États décrits mais non dessinés** : pour ne pas multiplier les maquettes, les erreurs réseau de la landing et de l'étape 2, le message « Ouvre ce lien dans Chrome », le profil suspendu, l'erreur de chargement et l'erreur de lecture du feed sont décrits ici en texte avec les composants existants (bandeau rose, bouton « Réessayer »). Tous les autres états cités sont dans les maquettes (panneau de droite).
- **Mode économe** (`data-fx="lite"`) : grain, animations d'ambiance et d'onde coupés. L'écran garde ses couleurs et ses formes.
- **Mouvement réduit** : toutes les animations sont coupées (`prefers-reduced-motion`), y compris l'onde de la landing B et l'apparition de la carte.

---

## 1. Landing `/arrangeur`

### 1.1 Rôle
Lancer le défi à l'arrangeur et le mener à Google en une touche. Une seule section, fixe, sans défilement, sans barre du bas.

### 1.2 Éléments (identiques en A et B)
| Élément | Contenu |
|---|---|
| Logo | Variante A, horizontal sans fond (`logo-a-horizontal-sans-fond.svg`), ~340 px de large : les lettres font ~24 px de haut, le minimum du design system |
| Étiquette | « Pour les arrangeurs » (micro-texte en capitales) |
| Titre | « Tu as **30 secondes** pour trouver un artiste pour ta prod et la vendre. » (« 30 secondes » en lilas, insécable) |
| Sous-titre | « Tes prods méritent mieux que de rester dans un disque dur ou des conversations WhatsApp. » |
| Bouton (le seul plein) | « Commencer avec Google », 56 px de haut, pleine largeur |
| Lien discret | « Tu cherches des instrus ? **Écouter les prods** » (zone de 44 px, mène au feed sans compte) |
| Pas de | mention des 5 %, barre du bas, deuxième bouton, scroll |

Fond : Nuit `#0B0614`, une lueur violette douce derrière le texte, lueur sombre en bas, grain léger. Aucune image : 0 octet réseau pour le décor.

**Direction A, sobre et typographique.** Un grand « 30 » lilas (176 px) avec la **longue ombre du logo** (aplat `#4A1D78` à 45° vers le bas-gauche, coupé à plat), puis le titre. Aucune animation. C'est la plus légère et la plus « pro ».

**Direction B, plus visuelle.** Au centre, une **onde sonore** (43 barres) dont la zone « extrait » est en lilas vif et le reste en gris violet, qui respire doucement (animation de `transform`). Après 0,9 s, une **carte de prod** apparaît (« Nuit d'Abidjan · @tonnom · ZOUGLOU · 5 000 FCFA ») avec l'ombre décalée du logo, côté bas-gauche. L'arrangeur voit le résultat avant même de commencer.

### 1.3 Ma recommandation : B
1. **Elle montre la promesse « et la vendre »** : la carte affiche un genre et un prix, donc « ma prod, vue par un artiste ». A répète le « 30 » que dit déjà le titre.
2. **Elle prépare le Studio** : l'onde avec la zone lilas est exactement l'écran « Ton extrait ». L'arrangeur reconnaît l'outil ensuite.
3. **Le coût est faible** : animation CSS seulement, aucune image ni vidéo. En mode économe, l'onde et la carte sont **fixes** ; sur écran court (moins de 600 px) le visuel disparaît et il reste le titre, le texte, le bouton et le lien, comme en A.
4. **Le risque** : sur un téléphone très modeste, l'animation peut saccader. D'où la règle : si `data-fx="lite"`, afficher A (ou B sans mouvement). À tester sur un vrai Android d'entrée de gamme pendant le pilote.
Si le PO préfère l'austérité, A est livrable telle quelle.

### 1.4 Comportements
| Cas | Comportement |
|---|---|
| Touche sur le bouton | Google directement (pas de page intermédiaire). Dans la maquette : va à « Dernière étape ». |
| Chargement | Pendant l'ouverture de Google : libellé conservé, petit cercle, bouton inactif (évite le double lancement). |
| Erreur : fenêtre Google fermée | Bandeau rose au-dessus du bouton : « Connexion annulée. Tu peux réessayer quand tu veux. » |
| Erreur : Google ne répond pas | « Impossible de te connecter pour le moment. Vérifie ta connexion et réessaie. » |
| Ouvert dans WhatsApp ou Facebook | Le bouton est remplacé par : « Ouvre ce lien dans Chrome pour continuer. » + bouton « Copier le lien » (+ une phrase d'aide). **Non maquetté** (même composant bandeau + bouton) ; risque réel signalé par Luc (§3.6). |
| Hors-ligne | Bandeau « Hors connexion. Connecte-toi au réseau pour continuer. » ; le bouton reste visible mais l'appui affiche le message. |
| Déjà arrangeur | Pas de landing, redirection (règles de Luc §3.5). Pour un artiste connecté, le bouton devient « Devenir arrangeur ». |
| Écran court | Voir §0.4 : A cache le « 30 » sous 660 px, B cache l'onde et la carte sous 600 px ; entre 600 et 720 px, B met la carte **sous** l'onde plus basse. Testé en 360 x 640 et 360 x 520 : pas de défilement. |
| Ordinateur | Même écran, colonne centrée d'environ 480 px. |

### 1.5 Accessibilité
Un seul `h1`. L'onde, la carte et le « 30 » sont décoratifs (`aria-hidden`). Contraste Brume sur le fond : 16,8:1 ; texte du sous-titre `#B9ABD4` : ≥ 8:1 ; bouton `#190B2E` sur lilas : 8,8:1 (valeurs du design system, pas remesurées sur la lueur). Lien discret : 15 px, lilas souligné, zone de 44 px. Focus visible (anneau lilas). Le bouton est un vrai lien/bouton avec un nom complet (« Commencer avec Google »), le « G » est décoratif.

### 1.6 Nouveau par rapport à `web/`
Page entière nouvelle. Aujourd'hui `/connexion` propose e-mail et mot de passe ; ici Google seul. Nouveaux : logo en tête, hero sans barre du bas, onde et carte (B), ombre longue sur du texte (A, usage décoratif unique du logo).

---

## 2. « Dernière étape » (`maquettes/etape2.html`)

### 2.1 Rôle
Créer le profil en deux champs et une case, après Google. Moins d'une minute.

### 2.2 Éléments
| Élément | Détail |
|---|---|
| En-tête | Étiquette « Compte Google connecté », titre « Dernière étape », « Dis-nous comment on t'appelle. » |
| Carte compte | Initiale ou photo, « Connecté avec Google », e-mail (rassure : on sait qui il est) |
| Nom d'arrangeur | Champ obligatoire, prérempli avec le nom Google. Aide : « Le nom qui s'affiche sur tes prods, comme un nom de scène. » Aperçu en direct « Sur le feed : @kevinbeats » |
| Style musical | 6 pastilles (Zouglou, Coupé-décalé, Rap ivoire, Afrobeats, Gospel, Autre), **1 à 3**, compteur « 2 sur 3 choisis » |
| Engagements | Case « J'accepte les engagements. » + lien « Lire » (fenêtre avec les 4 phrases déjà dans l'application) |
| Bouton (seul plein) | « Créer mon compte » |
| Pas de | barre du bas, téléphone, ville, bio, Mobile Money (déplacés dans Profil > Moi) |

### 2.3 Comportements et états
| Situation | Affichage |
|---|---|
| Nom vide | « Dis-nous ton nom d'arrangeur. » |
| Nom trop court ou trop long | « Entre 2 et 30 caractères. » |
| Caractères interdits | « Lettres, chiffres, espaces, point, tiret et underscore seulement. » |
| Nom déjà pris (essayer « beatking ») | « Ce nom est déjà pris. Essaie beatking2 ou beatking_prod. » + deux pastilles cliquables qui remplissent le champ |
| 0 style à l'envoi | « Choisis au moins un style (3 au maximum). » |
| 4e style touché | La pastille « secoue » et : « 3 styles au maximum. Retire-en un pour changer. » (le 4e n'est pas coché) |
| Case non cochée | « Accepte les engagements pour continuer. » |
| Envoi | Bouton inactif avec cercle, libellé « Création… » ; échec réseau : bandeau rose « Impossible de créer ton compte pour le moment. Réessaie. » (tout reste rempli) |
| Hors-ligne | Bandeau en haut ; le bouton affiche l'erreur réseau à l'appui |
| Il quitte avant la fin | Il revient à cet écran à la prochaine connexion (règle de Luc §4.4) |
| Petit écran | Le contenu défile au-dessus du bouton collé en bas ; la carte compte disparaît sous 640 px de haut |

À l'envoi, l'erreur la plus haute reçoit le focus ; le nom est vérifié aussi quand on quitte le champ.

### 2.4 Accessibilité
Libellés au-dessus des champs, liés par `for`. Champ nom : `autocomplete="nickname"`, `aria-describedby` vers l'aide et l'erreur, `aria-invalid`. Les pastilles sont des boutons avec `aria-pressed` (la coche ne porte pas seule l'information : la couleur, la coche et l'état lu). Compteur et aperçu en `aria-live="polite"`. Erreurs en `role="alert"`. Case : cible de 44 px, texte cliquable ; lien « Lire » avec zone élargie à 44 px. Police 16 px dans les champs (pas de zoom iPhone).

### 2.5 Nouveau par rapport à `web/`
Remplace l'assistant de 3 écrans de `devenir-arrangeur/wizard.tsx` (10 champs). Nouveau : pastilles de style (`specialties`), aperçu `@nom`, vérification d'unicité avec suggestions, carte « Connecté avec Google ». Les textes des engagements sont ceux du code actuel.

---

## 3. Profil de l'arrangeur (`maquettes/profil.html`)

### 3.1 Rôle
Se voir, remplir ses informations sans pression, retrouver ses prods et ses chiffres. Trois onglets aérés, en cartes. Accès : bouton « Profil » de la barre du bas.

### 3.2 Haut d'écran (commun aux trois onglets)
- Pastille ronde (initiale ou photo), `@nom`, « Style : Zouglou, Afrobeats ». Pas de badge de validation (plus de validation).
- **Nouveau compte seulement** : carte d'accueil « Bienvenue @kevinbeats ! Ton compte est prêt. Ta première prod peut être en ligne dans 5 minutes. » avec le bouton plein **« Ajouter ma première prod »**.
- Jauge « Profil complet à 60 % » (ville, présentation, style, numéro Mobile Money), barre fine, sans blocage.
- **Bandeau jaune** « Ajoute ton numéro pour être payé quand tu vends. » + bouton « Ajouter » (ouvre la fenêtre « Où je reçois mon argent »). Visible tant que le numéro manque. Ton doux : aide, pas alarme.
- Onglets **Moi · Mes prods · Mes chiffres**, 48 px, collants en haut quand on défile.

### 3.3 Onglet « Moi »
Trois cartes, chacune avec un bouton « Modifier » (44 px) qui ouvre une **petite fenêtre**, jamais un long formulaire.

| Carte | Contenu | Remarque |
|---|---|---|
| Mon identité | Nom d'arrangeur, styles (pastilles), ville, présentation (500 caractères) | Nom et style seuls obligatoires. « Pas encore renseignée » en gris pour le reste |
| Où je reçois mon argent | Opérateur (Orange Money, Wave, MTN MoMo, Moov Money), numéro Mobile Money, téléphone / WhatsApp (facultatif) | Mention jaune « Obligatoire avant ta première vente » tant que vide. Erreur : « Il manque des chiffres : un numéro ivoirien en a 10. » |
| Mon compte | E-mail Google (non modifiable), numéro BURIDA (facultatif), engagements « Acceptés » avec coche, bouton « Se déconnecter » | Le seul bouton à contour de la carte |

### 3.4 Onglet « Mes prods »
- **Rempli** : titre « 3 prods », bouton plein **« Ajouter une prod »**, puis une **carte par prod** : pochette générée (dégradé), titre, « Genre · Ambiance », pastilles des offres avec prix, j'aime et sauvegardes, **statut** en bas à droite avec un mot : « En ligne » (vert), « Masquée » (jaune, œil barré), « Vendue en exclusivité » (blanc cassé, étiquette). Toute la carte est un lien : elle ouvre la prod dans le feed, onglet Mes prods. Phrase d'aide en bas : « Pour retirer ou changer une prod, écris à l'équipe. » (modifier et retirer sont hors POC, V13).
- **Vide** : cadre en pointillés, onde à plat, « Aucune prod pour l'instant. Ta première prod peut être en ligne en 5 minutes. » + bouton **à contour** « Ajouter une prod ». (Le bouton plein reste celui de la carte de bienvenue ; une seule action pleine par écran.)

### 3.5 Onglet « Mes chiffres »
- **4 grosses cartes** en grille 2 x 2 : Ventes, Revenus nets (« 57 000 FCFA »), J'aime, Sauvegardes. Chaque carte a un « ? » (44 px) qui déplie une phrase d'aide sous la grille (ex. « Ce que tu reçois : le prix payé moins 5 %. Par exemple, 5 000 FCFA payés = 4 750 FCFA pour toi. »).
- **Écoutes** : carte à bordure pointillée avec l'étiquette « À valider » (voir D3).
- **Détail par prod** : une ligne par prod (« 24 j'aime · 9 sauvegardes · 2 ventes », revenu net à droite, 0 en gris).
- **Dernières ventes** : prod, offre, acheteur (prénom et initiale), date, montant net en vert avec « + ».
- Lien « Mes propositions envoyées » en bas (Luc §10, point 6).
- **Vide** : tous les chiffres à 0 et le conseil « Pas encore de vente. Une prod avec une offre Maquette gratuite attire plus d'artistes. » dans un encadré violet doux. Pas de graphique au POC.

### 3.6 États
| Situation | Affichage |
|---|---|
| Chargement | Squelettes à la place des cartes (voir le bouton « Chargement » du panneau) |
| Erreur de chargement | Bandeau rose « Impossible de charger ton profil. Réessayer » avec bouton (non maquetté) |
| Hors-ligne | Bandeau « Hors connexion. Ce que tu vois peut dater un peu. » ; les boutons « Enregistrer » disent qu'il faut le réseau |
| Enregistrement d'une fenêtre | « Enregistrer » prend l'état chargement, la fenêtre se ferme au succès ; erreur : message dans la fenêtre, rien n'est perdu |
| Compte suspendu | Bandeau rose « Ton compte est suspendu. Contacte l'équipe. » en haut, « Ajouter une prod » inactif (non maquetté, §5.3 de Luc) |
| Petit écran | Une seule colonne partout, cartes pleine largeur (testé en 360 x 560) |

### 3.7 Accessibilité
Onglets : `role="tablist"`, flèches gauche/droite, `aria-selected`, un seul tabulable à la fois. Fenêtres : `role="dialog"`, `aria-modal`, focus sur le premier champ puis retour sur le bouton d'origine, fermeture par Échap. Jauge : `role="progressbar"` avec valeur. Le statut d'une prod est un **mot** (pas la couleur seule). Les cartes de chiffres : « ? » avec `aria-expanded` et libellé « C'est quoi, les ventes ? ». Montants avec espace insécable (« 57 000 FCFA » à lire « francs CFA »). Cibles de 44 px partout (le « ? » a une zone de 44 px même si l'icône en fait 18).

### 3.8 Nouveau par rapport à `web/`
`/moi` est aujourd'hui un profil commun et `/studio` liste les prods et les ventes. Ici : trois onglets, **modification du profil** (n'existe pas), jauge, bandeau Mobile Money, cartes de chiffres et « ? », statuts sans « En vérification ». Le contenu de `/studio` (prods, ventes) est absorbé par Mes prods et Mes chiffres.

---

## 4. Studio d'ajout de prod (`maquettes/studio.html`)

### 4.1 Rôle
Mettre une prod en ligne en moins de 5 minutes, une chose à la fois. Accès : « + » de la barre du bas, ou « Ajouter une prod » du profil. Pas de barre du bas dans le Studio (on se concentre).

### 4.2 Structure commune
En haut : flèche « Retour » (44 px, masquée à l'étape 1), « Étape 2 sur 5 », croix « Quitter » (D6). Dessous, **5 segments de progression** (le segment de l'étape en cours est plein). Corps : titre, une phrase, le contrôle. En bas, collé : un seul bouton plein (« Continuer », puis « Publier ma prod »).

### 4.3 Les cinq étapes

**Étape 1 · Ta prod.** « Choisis ta prod. » / « Prends le fichier le plus complet que tu as. » Grande zone en pointillés « Choisir un fichier audio · MP3, WAV, M4A… · 100 Mo maximum ». Une fois choisi : carte verte avec nom, durée, poids et « Changer ». Erreurs (sous la zone) : « Format non accepté (mp3, wav, m4a…). » · « Fichier trop lourd (100 Mo maximum). » · « Impossible de lire ce fichier audio. » · « Ta prod doit durer au moins 10 secondes. » · sans fichier : « Aucun fichier choisi. » à l'appui de Continuer.

**Étape 2 · Ton extrait** (le cœur du Studio).
- **Onde sonore** pleine largeur (132 px de haut). La **zone de l'extrait** est entourée d'un filet lilas, ses barres sont lilas vif, le reste gris violet. Deux **poignées** lilas avec ombre décalée (zone de toucher de 44 px, largeur 14 px visible) : début à gauche, fin à droite. On peut aussi **glisser toute la zone**.
- Sous l'onde : « Extrait : de 0:42 à 1:12 » et « 30 s » ; deux boîtes **Début** et **Fin** avec `−1 s` / `+1 s` (boutons ronds de 44 px, plus précis qu'au doigt).
- Bouton secondaire **« Écouter l'extrait »** (devient « Pause »), avec « En boucle » ; une ligne blanche suit la lecture et reboucle de la fin au début.
- Conseil : « Mets ta signature audio dans l'extrait pour qu'on retienne ton nom. »
- **Règles** appliquées à la poignée (la valeur est bloquée et la phrase s'affiche en jaune, `role="status"`) : « L'extrait doit durer au moins 10 secondes. » · « L'extrait ne peut pas dépasser 60 secondes. » · « La fin ne dépasse pas la fin de ta prod. » Au départ : 0:00 à 0:30.
- **Version téléphone modeste (sans onde)** : deux curseurs « Début » et « Longueur » (44 px de haut) et le même bouton Écouter ; même résultat, moins joli. Voir le bouton « Téléphone modeste » du panneau.
- Chargement de l'onde : bloc qui pulse à la place de l'onde ; si l'onde ne vient pas, bascule automatique sur la version à curseurs.
- Dans la maquette l'aperçu est muet ; en vrai, il joue le son de la prod.

**Étape 3 · Infos.** Titre (obligatoire, compteur « 14 sur 80 caractères »), Genre (6 pastilles, un seul choix), Ambiance (champ de 40 caractères + 6 suggestions : Festif, Mélancolique, Sombre, Chill, Énergique, Romantique), et en dessous « Tes mots-clés : #zouglou #festif » (ce que verra le feed). Erreurs : « Champ obligatoire : Titre. » · « Choisis un genre. » · « Champ obligatoire : Ambiance. » · « Titre : 80 caractères maximum. »

**Étape 4 · Offres et prix.** Trois cartes, une par offre, avec interrupteur (56 x 44) :
| Offre | Badge | Quand activée |
|---|---|---|
| Maquette | contour gris | « Gratuit », droits (3 lignes), fichier « MP3 avec ta signature audio » à envoyer |
| Standard | lilas | Champ prix (20 px, chiffres tabulaires, clavier numérique) préréglé à 5 000, **« Tu reçois 4 750 FCFA »** en vert qui se met à jour à chaque chiffre, « Conseillé : 5 000 FCFA · minimum 3 000 FCFA », droits, fichier « MP3 ou WAV sans signature » |
| Exclusive | blanc cassé plein | Idem, conseillé 50 000, minimum 25 000, « Tu reçois 47 500 FCFA » ; fichier « WAV, ou archive avec pistes séparées » |

Bouton **« Utiliser le fichier de l'étape 1 »** (Standard et Exclusive ; pas la Maquette, qui demande un MP3 avec signature). Carte active : bordure lilas et lueur douce. Erreurs : « Active au moins une offre. » · « Prix invalide (minimum 3 000 FCFA). » (25 000 pour Exclusive) · « Fichier obligatoire : Standard. » Pas de mention du pourcentage : seul le net est montré (« Tu reçois… »). Le prix affiché à l'artiste est le prix payé.

**Étape 5 · Vérifie et publie.** Une carte récapitulative : pochette, titre, genre · ambiance, #mots-clés, bouton « Écouter » de l'extrait avec « Extrait : 0:20 à 1:20 · 60 s », puis une ligne par offre active (prix et « Tu reçois… »). Case **« Je certifie détenir tous les droits sur cette prod, échantillons compris. »** (jamais précochée). Erreur : « Tu dois certifier détenir les droits. » Bouton plein **« Publier ma prod »**.

### 4.4 Envoi et confirmation
- **Envoi** : le bouton devient « Envoi en cours… » (inactif) et une carte affiche une barre de progression, un pourcentage et « Ne ferme pas l'application. » (`role="status"`).
- **Coupure** (bouton « Coupure pendant l'envoi » du panneau) : bandeau rose « La connexion a coupé. Ta prod n'est pas perdue : réessaie. », le bouton devient « Réessayer », les choix restent.
- **Hors-ligne** : bandeau en haut du Studio « Hors connexion. Tes choix restent ici, l'envoi attendra le réseau. »
- **Confirmation « Ta prod est en ligne ! »** : grand rond vert avec coche (halo qui s'allume une fois), « Les artistes peuvent l'écouter dès maintenant. », mini-carte de la prod avec badge « En ligne », bouton plein **« La voir dans le feed »** (ouvre l'onglet Mes prods), bouton à contour « Partager le lien », lien discret « Ajouter une autre prod ». Pas de mot sur la validation : il n'y en a pas.

### 4.5 Accessibilité
- Les poignées sont des `role="slider"` avec `aria-valuemin/max/now` et `aria-valuetext` (« Début : 0:42 sur 3:24 »), **flèches ±1 s, PageUp/PageDown ±10 s**. Le glisser n'est jamais le seul moyen : `−1 s` / `+1 s`, flèches, et la version à curseurs.
- Annonce de l'étape (« Étape 2 sur 5 ») en `aria-live`. Barre de progression décorative (le texte porte l'information).
- Interrupteurs : `role="switch"` avec `aria-checked`. Pastilles de genre : `role="radio"` dans un `radiogroup`.
- Erreur : message en `role="alert"` et focus sur le premier champ en erreur.
- Cibles de 44 px (poignées, `±1 s`, interrupteurs, pastilles). Champs à 16 px minimum.
- Le son de l'extrait ne démarre que sur appui. Mouvement réduit : la ligne de lecture se déplace sans animation décorative.

### 4.6 Nouveau par rapport à `web/`
`/studio/publier` est aujourd'hui un formulaire unique ; ici un assistant de 5 étapes. **Nouveau** : l'extrait choisi par l'arrangeur (aujourd'hui `savePreview` coupe les 60 premières secondes), l'onde et ses poignées, la lecture en boucle, « Tu reçois X FCFA » en direct, « Utiliser le fichier de l'étape 1 », la progression d'envoi, la confirmation. Les textes d'offres reprennent `web/src/lib/offers.ts`.

---

## 5. Feed de l'arrangeur (`maquettes/feed.html`)

### 5.1 Rôle
Le **même feed que l'artiste**, avec un onglet de plus et un « + » qui ouvre le Studio.

### 5.2 Ce qui change par rapport au feed de l'artiste
| Élément | Artiste (code actuel) | Arrangeur |
|---|---|---|
| Onglets du haut | Sauvegardées · Pour toi | **Mes prods · Pour toi** (même place, même style, loupe à droite) |
| Bouton sous le titre | « Voir les offres » | « Pour toi » : inchangé. « Mes prods » : **« Mes offres »** (fenêtre en lecture seule avec ses offres et ses prix) |
| Barre du bas | Accueil · Demandes · Fredonner (centre) · Studio · Profil | Accueil · Demandes · **« + » (centre)** · **Chiffres** · Profil (voir D2) |
| Étiquette de statut | aucune | Pastille en haut à gauche dans « Mes prods » |

Onglet de départ : « Pour toi » à l'ouverture, « Mes prods » après une publication et à la toute première connexion (Luc §7). « Sauvegardées » est masqué pour l'arrangeur (il peut toujours sauvegarder une prod).

### 5.3 « Mes prods »
Même format que « Pour toi » (défilement vertical, extrait lancé tout seul, j'aime / sauvegarder / partager). Particularités :
- **En ligne** : pastille verte avec point et le mot.
- **Masquée** : pastille jaune avec œil barré ; ligne d'aide « Seul toi la vois. Les artistes ne la trouvent pas. »
- **Vendue en exclusivité** : pastille blanc cassé avec étiquette ; « Retirée de la vente : un artiste a l'exclusivité. » ; disque à l'arrêt.
- **Fenêtre « Mes offres »** : badges Maquette / Standard avec prix et « Tu reçois 4 750 FCFA par vente », pas de bouton d'achat. Phrase : « Pour changer un prix, écris à l'équipe. »
- **Vide** : fond calme, note de musique lilas, « Tu n'as pas encore de prod. » / « Publie la première ! » + bouton plein **« Ajouter une prod »**.

### 5.4 États
| Situation | Affichage |
|---|---|
| Chargement | Squelettes plein écran (titre, visuel, texte, bouton) |
| Hors-ligne | Bandeau sous les onglets ; les extraits déjà chargés se lisent, les autres montrent « Hors connexion » |
| Erreur de lecture | « Impossible de lire l'extrait. Réessayer » sous le titre (design system §10.2) |
| Petit écran | Identique ; la colonne d'actions garde ses 44 px ; le texte reste au-dessus de la barre du bas |

### 5.5 Accessibilité
Onglets en `role="tablist"` (flèches), panneau actif seul visible. Chaque prod a un nom (« Ta prod : Maquis à minuit, masquée »). Le statut est un mot. Boutons j'aime / sauvegarder en `aria-pressed` avec compteur. Le feed doit aussi se commander sans swipe (boutons Précédent / Suivant accessibles aux lecteurs d'écran, règle du design system §11) : **à ajouter côté code, pas encore dans la maquette**.

### 5.6 Nouveau par rapport à `web/`
`components/feed.tsx` n'a que deux modes (`"all"` et `"saved"`) ; il faut un mode « mes prods » qui inclut les prods non visibles. `bottom-nav.tsx` a un bouton central unique (« Fredonner une idée ») ; il devient « + » pour l'arrangeur.

---

## 6. Consignes pour Yony

1. **Ordre conseillé** (comme Luc §10) : base de données → inscription réduite → landing et connexion Google → profil → Studio et extrait → feed et barre du bas → chiffres. Les maquettes sont dans l'ordre inverse de la difficulté : l'onde du Studio est le morceau délicat.
2. **Style** : rien de nouveau dans `tokens.css`. Généraliser `.cta-offers` en une classe de bouton plein (`.btn-primary`, même ombre décalée `4px 4px 0 var(--violet-800)` et même dégradé, hors reflet qui passe) et ajouter les composants du §0.3. Le CSS de `maquettes/_src/base.css` est la référence : tout est en variables du design system. Copier les valeurs, ne pas recopier le fichier.
3. **Icônes** : `react-iconly`, tableau du §0.2. Actif = `set="bold"`, inactif = `set="light"`.
4. **Landing** : si `data-fx="lite"` ou `prefers-reduced-motion`, ne pas animer l'onde (B) ; sur `max-height` < 600 px (B) ou < 660 px (A), masquer le visuel. Détection du navigateur intégré (WhatsApp, Facebook) : afficher « Ouvre ce lien dans Chrome pour continuer » + « Copier le lien » à la place du bouton. Bouton Google : respecter les règles de marque de Google.
5. **Onde du Studio**. La maquette dessine une onde synthétique ; en vrai il faut des vrais pics. Trois options, **à trancher par toi** : (a) décoder le fichier côté navigateur (Web Audio) : fidèle mais lourd en mémoire sur un fichier de 100 Mo, risqué sur un Android modeste ; (b) calculer les pics côté serveur avec `ffmpeg` (déjà utilisé par `savePreview`) après l'envoi dès l'étape 1 : léger pour le téléphone, demande l'envoi précoce du fichier (Luc §10, point 10) ; (c) **repli obligatoire dans tous les cas** : les deux curseurs « Début » et « Longueur » (déjà dans la maquette) quand l'onde ne peut pas être dessinée. Les règles (10 à 60 s, début et fin dans la prod, arrondi à la seconde) sont dans le script de `maquettes/studio.html` (fonctions `setS`, `setE`, `shift`) et doivent être **revérifiées côté serveur** (`savePreview` avec `-ss` et `-t`).
6. **Glisser** : événements `pointer` (pas seulement `touch`), `touch-action: none` sur les poignées et la zone, capture du pointeur ; sinon la page défile pendant le geste.
7. **Chiffres** : montants avec espace insécable (`5 000 FCFA`), `font-variant-numeric: tabular-nums`. « Tu reçois » = prix − 5 %, arrondi à l'unité inférieure ; vérifier que le même calcul sert côté serveur.
8. **Statuts** : trois valeurs visibles par l'arrangeur (En ligne, Masquée, Vendue en exclusivité). Plus de « En vérification ».
9. **Barre du bas** : zone du bouton central de 56 x 44 px minimum. **Le code actuel donne 32 px de haut au bouton central (`h-8`) : sous le minimum de 44 px.** Étiquettes en 11 px (le code a 10 px). À corriger aussi pour l'artiste.
10. **Fenêtres** : focus piégé dans la fenêtre, retour sur le bouton d'origine, fermeture par Échap, fond inerte (`inert`, à faire en code : la maquette ne rend inerte que la fenêtre fermée).
11. **Feed** : ajouter les boutons Précédent / Suivant pour les lecteurs d'écran (règle existante du design system, absente du code).
12. **Contrôles** : les contrastes viennent du design system (§4.3) ; je ne les ai pas remesurés sur les maquettes. À passer à l'outil de contraste sur le rendu final, surtout le texte discret `#8F80AD` sur les cartes (`#150C26`, 5,3:1).
13. **Mesure** : compter l'arrivée et l'abandon de chaque étape du Studio (Luc §6.5).

Fichiers à ne pas modifier avant intégration : `maquettes/` est une référence visuelle ; en cas d'écart avec le rendu de l'application, signalez-le-moi.
