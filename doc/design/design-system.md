# Design system TrouveTaprod

**Version 0.1** (16 décembre 2026) · Auteur : Ony · Statut : **proposition, à valider par le Product Owner**
Périmètre : `../product/mvp_v1.2.md`. Ce document ne change aucune règle métier.

Fichiers liés : `tokens.css` (variables à coller dans le code), `apercu.html` (à ouvrir dans un navigateur pour voir le rendu), `assets/` (logos SVG provisoires).

---

## 1. En une phrase

> **Une salle d'écoute de nuit : sombre, calme, avec une lueur violette qui respire en arrière-plan.**

L'écran appartient à la musique et aux prix. Le décor reste discret.

## 2. Principes

| # | Principe | Ce que ça veut dire en pratique |
|---|---|---|
| 1 | **Sobre** | Un seul bouton principal par écran. Pas plus de 2 couleurs vives visibles en même temps. |
| 2 | **Discret** | Le violet vif (`#8B4AE3`) ne sert qu'aux lueurs. L'action utilise un lilas doux (`#C4A4F4`). |
| 3 | **Sombre** | Fond noir teinté de violet (`#0B0614`), pas de noir pur sauf en haut des dégradés. Un seul thème dans le POC. |
| 4 | **Grain** | Une texture fine sur les grands fonds, comme sur l'affiche « Last Light ». Elle adoucit les dégradés. |
| 5 | **Distorsion mesurée** | Flou, lueur, léger effet liquide : **uniquement en décor**, jamais sur du texte, un prix ou un bouton. |
| 6 | **Lisible d'abord** | Contrastes AA minimum partout. Si un effet gêne la lecture, l'effet disparaît. |
| 7 | **Léger** | Le design doit rester beau sans effets coûteux (téléphones modestes, connexion lente). Voir §12. |

Ton de voix : tutoiement, phrases courtes, mots simples (« Choisis ton offre », pas « Sélectionnez une licence »). Les droits sont écrits en phrases simples, comme le demande le MVP.

## 3. Identité et logo (définitif pour le POC)

### Concept
**La longue ombre.** Le nom s'écrit en un seul mot minuscule, « trouvetaprod. », en Unbounded Bold (tracés SVG, aucune police à installer), avec un point final rond. Une ombre en aplat, nette (ni flou ni dégradé), part des lettres à 45° vers le bas-gauche. Sur le logo horizontal elle est coupée à plat à environ 1 fois la hauteur des lettres ; dans les icônes elle file jusqu'au bord du carré. Les icônes portent le mot **« prod. »** (la prod qu'on vient de trouver).

### Variantes
| Variante | Lettres | Ombre | Fond | Usage |
|---|---|---|---|---|
| **A nuit** (principale) | #C4A4F4 | #4A1D78 | #0B0614 | **Logo** dans l'interface sombre (en-têtes, landing). Pas utilisée pour l'icône de l'app. |
| **C clair** | #8B4AE3 | #190B2E | #F0E8FF | Fonds clairs : contrat PDF, facture, impression. **Et icône de l'application** (choix du PO). |
| **D sobre** | #C4A4F4 | #2A1250 | #0B0614 | Discrète : pied de page, petits en-têtes. |

### Fichiers
Source unique : `logo/final/` (détail fichier par fichier : `logo/final/manifest-icons.md` ; contrôle visuel : `logo/final/apercu.html`).

| Dossier / fichier | Usage |
|---|---|
| `logo/final/logo/logo-a-horizontal(-sans-fond).svg` | Logo principal : en-tête, écran de démarrage. |
| `logo/final/logo/logo-a-empile(-sans-fond).svg` | Sous 200 px de large. |
| `logo/final/logo/logo-c-*.svg`, `logo-d-*.svg` | Fonds clairs / version discrète. |
| `logo/final/icones/c/` | **Icône de l'application (choix du PO : variante C)** : PWA, maskable, apple-touch, favicon (PNG, SVG, .ico). A et D : mêmes noms, non utilisées pour l'icône. |
| `assets/logo-mark.svg`, `logo-wordmark.svg`, `logo-mono-clair.svg` | Copies pratiques : icône A, logo A horizontal sans fond, logo C horizontal. Anciens logos : `assets/obsolete/` (ne pas utiliser). |

### Règles
- Zone de protection : la hauteur d'une lettre (x) autour du logo.
- Tailles minimales : logo horizontal 24 px de **hauteur de lettres** (environ 55 px de hauteur totale) ; empilé 48 px de haut ; icône « prod. » 32 px. À 16 px (favicon) l'icône passe sur 2 lignes « pr / od. » et se lit surtout par sa couleur.
- Ne pas étirer, ne pas changer l'angle ni la longueur de l'ombre, ne pas ajouter de flou ou de lueur directement derrière l'ombre (c'est un aplat), ne pas mettre A ou D sans fond sur un fond clair (utiliser C).
- Maskable : fournie telle quelle (marge de zone sûre déjà incluse) ; ne pas la réduire.
- Les logos sont des tracés : pas de police à installer. À vérifier sur de vrais téléphones lors du pilote.

### Consigne pour Yony : brancher les icônes (ne rien changer avant que Yony intègre)
1. Copier depuis `doc/design/logo/final/icones/c/` (variante C, choix du PO) vers `web/public/icons/` (en remplaçant les fichiers actuels) :
   - `icon-192.png`, `icon-512.png` : mêmes noms ;
   - `icon-maskable-512.png` et `icon-maskable-192.png` : **nouveaux noms** (l'ancien fichier s'appelait `maskable-512.png`, à supprimer) ;
   - `apple-touch-icon.png` : même nom ;
   - `favicon.svg`, `favicon-32.png`, `favicon-16.png` (nouveaux).
2. Copier `favicon.ico` vers `web/src/app/favicon.ico` (Next le sert tout seul).
3. `web/src/app/manifest.ts` : dans `icons`, garder 192 et 512 en `purpose: "any"`, remplacer l'entrée maskable par `/icons/icon-maskable-512.png` (et ajouter `/icons/icon-maskable-192.png`), toujours avec `purpose: "maskable"`. Remplacer `background_color` et `theme_color` `#0a0a0a` par `#0B0614`.
4. `web/src/app/layout.tsx` : `metadata.icons` devient `{ icon: [{ url: "/icons/favicon.svg", type: "image/svg+xml" }, { url: "/icons/favicon-32.png", sizes: "32x32" }, { url: "/icons/favicon-16.png", sizes: "16x16" }], apple: "/icons/apple-touch-icon.png" }` ; `viewport.themeColor` passe à `#0B0614`.
5. `web/public/sw.js` : la ligne de pré-cache utilise déjà `/icons/icon-192.png` (inchangé).
6. Pour le logo dans l'en-tête ou l'écran de démarrage : utiliser `logo-a-horizontal-sans-fond.svg` (ou `logo-a-empile-sans-fond.svg` en étroit), copié dans `web/public/`.
7. Vérifier : Chrome DevTools, onglet Application, Manifest (pas d'avertissement, aperçu maskable), puis Lighthouse PWA.

## 4. Palette

### 4.1 Couleurs de base
Tirées de ta palette d'inspiration (#190B2E, #4A1D78, #8B4AE3, #C4A4F4, #F0E8FF), complétées par des fonds plus sombres et la lavande de l'affiche.

| Nom | Hex | Rôle |
|---|---|---|
| Nuit 950 | `#0B0614` | **Fond** de l'application |
| Nuit 900 | `#150C26` | Surface 1 : cartes, barre de navigation |
| Nuit 800 | `#1F1236` | Surface 2 : champs de saisie, fenêtres |
| Nuit 700 | `#2A1A47` | Surface 3 : survol, boutons secondaires |
| Encre 900 | `#190B2E` | Texte posé sur fond clair (boutons lilas) |
| Violet 800 | `#4A1D78` | Halos, fonds discrets |
| Violet 600 | `#6D32C0` | Bouton principal enfoncé |
| Violet 500 | `#8B4AE3` | Orbes et lueurs. **Pas pour du texte** |
| Violet 400 | `#A777EE` | Liens, icônes actives, texte accentué |
| Lilas 300 | `#C4A4F4` | **Action principale**, focus |
| Lilas 200 | `#D6BEF8` | Survol de l'action principale |
| Brume 100 | `#F0E8FF` | **Texte principal** |
| Lavande affiche | `#8B7FE0` | Aplats éditoriaux (bannières, pages de contenu), texte `#190B2E` dessus |

### 4.2 Rôles
| Rôle | Valeur | Notes |
|---|---|---|
| Fond | `#0B0614` | |
| Surfaces | `#150C26` / `#1F1236` / `#2A1A47` | du plus bas au plus haut |
| Texte principal | `#F0E8FF` | |
| Texte secondaire | `#B9ABD4` | métadonnées (BPM, genre) |
| Texte discret | `#8F80AD` | aides, légendes. **Ne pas plus foncé** |
| Action | `#C4A4F4`, texte `#190B2E` | |
| Accent décoratif | `#8B4AE3` | lueurs |
| Succès | `#6EE0B0` | « Payé », « Publié » |
| Attente | `#F3C15A` | « En attente de validation du paiement » |
| Erreur | `#FF7A8E` | « Paiement refusé », champ invalide |
| Information | `#A777EE` | |
| Bordure douce | lilas à 12 % | séparateurs, cartes |
| Bordure de champ | `#7C6D9B` | champs, cases : 3:1 exigé pour les contrôles |
| Focus | anneau `#C4A4F4` de 2 px | toujours visible au clavier |

### 4.3 Contrastes vérifiés (WCAG 2.1, calculés)
Seuil : **4,5:1** pour le texte normal, **3:1** pour le texte ≥ 24 px, les icônes et les bordures de contrôles.

| Texte | Fond | Ratio | Verdict |
|---|---|---|---|
| Brume `#F0E8FF` | Fond `#0B0614` | 16,8 | AA et AAA |
| Brume | Surface 2 `#1F1236` | 14,8 | AA et AAA |
| Brume | Surface 3 `#2A1A47` | 13,2 | AA et AAA |
| Secondaire `#B9ABD4` | Fond | 9,4 | AA et AAA |
| Secondaire | Surface 2 | 8,2 | AA et AAA |
| Secondaire | Surface 3 | 7,4 | AA et AAA |
| Discret `#8F80AD` | Fond | 5,6 | AA |
| Discret | Surface 1 `#150C26` | 5,3 | AA |
| Encre `#190B2E` | Lilas `#C4A4F4` (bouton) | 8,8 | AA et AAA |
| Encre | Lilas clair `#D6BEF8` (survol) | 11,2 | AA et AAA |
| Blanc | Violet 600 `#6D32C0` (bouton enfoncé) | 7,3 | AA et AAA |
| Brume | Violet 800 `#4A1D78` | 10,2 | AA et AAA |
| Lilas `#C4A4F4` | Fond | 9,5 | AA et AAA |
| Lilas | Surface 3 | 7,5 | AA et AAA |
| Violet 400 `#A777EE` | Fond | 6,2 | AA |
| Violet 400 | Surface 2 | 5,4 | AA |
| Encre | Brume (badge Exclusive) | 15,7 | AA et AAA |
| Encre | Lavande `#8B7FE0` (affiche) | 5,5 | AA |
| Succès `#6EE0B0` | Fond / Surface 2 | 12,3 / 10,8 | AA et AAA |
| Attente `#F3C15A` | Fond / Surface 2 | 12,0 / 10,5 | AA et AAA |
| Erreur `#FF7A8E` | Fond / Surface 2 | 8,0 / 7,0 | AA et AAA |
| Bordure de champ `#7C6D9B` | Fond / Surface 2 | 4,1 / 3,8 | AA (contrôles, 3:1) |

**À ne jamais faire**
- Violet 500 `#8B4AE3` en texte sur fond sombre (4,0:1 : insuffisant). Utiliser Violet 400.
- Texte sur une image ou un dégradé sans le voile de protection `fx-scrim-bottom`.
- Information portée par la couleur seule : toujours un mot ou une icône avec (« Payé », « Échec »).

## 5. Typographie

**Police : Inter** (libre, gratuite, licence OFL), très proche d'Helvetica Neue. Chargée avec `next/font` (hébergée avec l'application, pas de requête vers Google, donc plus rapide et plus privé). Secours : Helvetica Neue, Arial, police du système. Pour les chiffres tabulaires (prix, durées) : `font-variant-numeric: tabular-nums`.

Graisses : **Regular 400** (texte), **Medium 500** (libellés, navigation), **Semibold 600** (titres, boutons). Rien de plus gras : la sobriété passe par la finesse.

| Style | Taille / interligne | Graisse | Usage |
|---|---|---|---|
| Titre XL | 48 / 1,05 | 600, espacement -0,03 em | accueil, écran de démarrage |
| Titre L | 36 / 1,1 | 600, -0,02 em | titre de page |
| Titre M | 28 / 1,15 | 600, -0,02 em | titre de section, titre de prod en plein écran |
| Titre S | 22 / 1,25 | 600 | titre de carte, de fenêtre |
| Corps L | 18 / 1,5 | 400 | texte des offres et des droits |
| **Corps** | **16 / 1,5** | 400 | texte courant (**jamais moins de 16 px** dans les champs : sinon iPhone zoome) |
| Secondaire | 14 / 1,4 | 400 | nom du beatmaker, BPM, aide |
| Bouton | 15 à 16 | 600 | |
| Micro | 12 / 1,3, majuscules, espacement +0,08 em | 500 | style « Vol. 006 · Archive » : genre, BPM, étiquettes |

Le style **Micro** vient de l'affiche « Last Light » : c'est la signature éditoriale de la marque. S'en servir pour les métadonnées, pas pour des phrases (les majuscules se lisent mal sur plus de 5 mots).

## 6. Espacements, rayons, ombres

**Espacement** : grille de 4 px. Valeurs : 4, 8, 12, 16, 20, 24, 32, 40, 48, 64. Marge latérale d'un écran mobile : 16 px. Espace entre deux blocs : 24 px.

**Cibles tactiles** : 44 × 44 px minimum, 8 px d'écart entre deux cibles. Bouton principal d'achat : 52 px de haut, pleine largeur, dans la zone du pouce (bas de l'écran).

**Rayons**
| Élément | Rayon |
|---|---|
| Champs, petites cartes | 12 px |
| Cartes, fenêtres | 14 à 20 px |
| Écrans / grands blocs | 28 px |
| Boutons, badges, pastilles | totalement arrondi (pilule) |

**Ombres et lueurs** : pas d'ombre noire dure. On élève avec un fin reflet clair en haut (`inset 0 1px 0 rgba(255,255,255,.04)`) et, pour ce qui est actif, une **lueur violette** diffuse (`0 0 32px -8px rgba(139,74,227,.45)`). Une seule lueur forte par écran.

## 7. Grain

Un bruit fin posé sur les grands fonds (feed, accueil, en-têtes) : il casse la platitude des dégradés et évite les « bandes » sur écrans bon marché.

Recette (déjà dans `tokens.css`, classe `.fx-grain`) :
- Image SVG `feTurbulence` (`fractalNoise`, fréquence 0,8, 2 octaves), tuile de **180 × 180 px**, en `background-image` d'un pseudo-élément.
- Opacité **0,07** (jamais au-dessus de 0,10).
- Pourquoi c'est léger : une image SVG en arrière-plan est dessinée **une fois** puis répétée. Il ne faut **pas** appliquer le filtre `feTurbulence` directement sur un grand élément (recalculé en permanence : très lent sur mobile).
- Pas de grain sur les zones de lecture dense (formulaires, contrats, listes) : fond uni.

## 8. Effets distordus et flous

Règle d'or : **les effets sont du décor, à l'arrière-plan, et facultatifs**. Ordre du plus léger au plus coûteux :

| # | Effet | Coût | Où |
|---|---|---|---|
| 1 | Dégradé maillé + grain | quasi nul | partout |
| 2 | Orbe / lueur d'horizon en dégradé radial | très faible | feed, accueil |
| 3 | Verre dépoli (`backdrop-filter`) | moyen | petites pastilles, barre du haut |
| 4 | Flou réel (`filter: blur`) | élevé | 1 élément par écran, mode complet seulement |
| 5 | Distorsion (`feDisplacementMap`) | élevé | 1 fond décoratif, statique, mode complet seulement |

### 8.1 Dégradé maillé (« mesh »)
Plusieurs `radial-gradient` superposés sur une base verticale. Aucun filtre.
```css
/* « Horizon » : noir en haut, indigo, lilas en bas (inspiration 2) */
.fx-mesh-horizon {
  background:
    radial-gradient(120% 60% at 20% 105%, rgb(214 190 248 / .85) 0%, transparent 60%),
    radial-gradient(90% 55% at 85% 95%,  rgb(139 74 227 / .75) 0%, transparent 65%),
    radial-gradient(100% 70% at 60% 70%, rgb(74 29 120 / .65) 0%, transparent 70%),
    linear-gradient(180deg, #000 0%, #0B0614 35%, #190B2E 100%);
}
```
Variante `fx-mesh-calm` (très discrète) pour les écrans de travail : formulaires, paiement, espaces personnels.

### 8.2 Orbes et lueur d'horizon
Le flou vient **du dégradé** (il finit en transparent), pas d'un filtre :
```css
.fx-orb { position:absolute; border-radius:50%; pointer-events:none;
  background: radial-gradient(closest-side, rgb(139 74 227 / .55), rgb(74 29 120 / .25) 55%, transparent 100%); }
.fx-horizon { position:absolute; left:-20%; right:-20%; bottom:-40%; height:70%; border-radius:50%;
  background: radial-gradient(closest-side, rgb(214 190 248 / .9), rgb(139 74 227 / .5) 45%, transparent 75%); }
```
Maximum **2 orbes** par écran, dont un seul animé.

### 8.3 Verre dépoli
```css
.fx-glass { background: rgb(31 18 54 / .88); border: 1px solid rgb(196 164 244 / .12); } /* repli sans flou */
html[data-fx="full"] .fx-glass {
  background: rgb(42 26 71 / .45);
  backdrop-filter: blur(18px) saturate(140%);
}
```
À réserver aux **petits** éléments (boutons ronds du feed, pastilles, barre du haut). Jamais sur un écran entier, jamais deux couches de verre l'une sur l'autre. Le repli (fond presque opaque) est lisible même sans flou.

### 8.4 Flou réel
`.fx-orb--blur { filter: blur(60px) }` pour un halo encore plus doux. **Un seul par écran**, uniquement si `data-fx="full"`. Sinon, l'orbe en dégradé suffit.

### 8.5 Distorsion subtile (effet « liquide »)
Un filtre SVG qui déforme très légèrement un fond décoratif, pour des bords ondulés au lieu de cercles parfaits.
```html
<svg width="0" height="0" style="position:absolute" aria-hidden="true">
  <filter id="tt-distort" x="-10%" y="-10%" width="120%" height="120%">
    <feTurbulence type="fractalNoise" baseFrequency="0.006 0.012" numOctaves="2" seed="7" result="n"/>
    <feDisplacementMap in="SourceGraphic" in2="n" scale="38" xChannelSelector="R" yChannelSelector="G"/>
  </filter>
</svg>
```
```css
html[data-fx="full"] .fx-distort { filter: url(#tt-distort); }
```
Règles : sur un **fond décoratif seulement** (jamais sur du texte, un bouton, une photo de prod, un logo) ; **statique** (ne pas animer le filtre, c'est ce qui coûte cher) ; `scale` entre 20 et 50 ; faire déborder le fond de 20 px pour éviter les bords coupés.

### 8.6 Texte sur effets
Sous tout texte posé sur le feed : voile `fx-scrim-bottom` (de transparent à `#0B0614` à 92 %). Le contraste doit être vérifié sur la **zone la plus claire** du dégradé.

### 8.7 Où utiliser quoi
| Écran | Effets |
|---|---|
| Feed (plein écran) | mesh horizon + grain + 1 orbe animé + verre sur les boutons ronds |
| Accueil / connexion | mesh horizon + lueur d'horizon + grain |
| Choix des offres, paiement, contrat | `mesh-calm` seulement, **pas de grain, pas de verre** |
| Espaces personnels, listes | fond uni `#0B0614` |
| Bannières éditoriales (page « À propos », annonces) | aplat lavande `#8B7FE0` + grain + micro-textes |

## 9. Mouvement

| Usage | Durée | Courbe |
|---|---|---|
| Retour au toucher (bouton, case) | 120 ms | `cubic-bezier(.22,1,.36,1)` (ease-out) |
| Apparition d'un élément, fenêtre | 220 ms | ease-out |
| Changement de prod (swipe), panneau des offres | 420 ms | `cubic-bezier(.65,0,.35,1)` |
| Dérive d'un orbe (ambiance) | 24 s en boucle | ease-in-out |

- N'animer que `transform` et `opacity` (rapide). Jamais `top`, `left`, `width`, `filter`.
- Bouton : léger rétrécissement à l'appui (`scale(.97)`).
- **`prefers-reduced-motion: reduce`** : toutes les animations sont coupées (dérive, rebonds) ; le changement de prod devient un simple fondu. C'est déjà dans `tokens.css`.
- Rien ne clignote ni ne bouge plus de 5 secondes sans pouvoir être arrêté, hors dérive décorative très lente (autorisée, coupée en mode économe).

## 10. Composants clés

Les noms correspondent aux composants shadcn/ui que Yony utilisera (`Button`, `Badge`, `Card`, `Input`, `Drawer`, `Slider`…).

### 10.1 Carte prod du feed (plein écran)
Inspirée du feed vertical TikTok vu dans ton inspiration, mais plus sobre : pas de photo, la prod est un **visuel généré** (disque ou orbe sur dégradé).

```
┌──────────────────────────┐
│  Pour toi · Récents · Demandes   ← onglets, texte 15 px, actif souligné lilas
│                          │
│        ( disque / orbe )  │ ← visuel central, léger mouvement
│                       ♡  │ ← colonne d'actions à droite (verre) :
│                       ↗  │   sauvegarder, partager, signaler
│                       ⚑  │   cibles 48 px
│ AFRO-TRAP · 92 BPM · Fa m│ ← micro (majuscules 12 px)
│ Nuit d'Abidjan           │ ← titre M
│ par Beat Kouassi         │ ← le beatmaker est TOUJOURS cité
│ ▮▮▮▯▯▯▯▯▯ onde + 0:24    │ ← lecteur compact
│ [ Voir les offres ]  [♡] │ ← CTA lilas, pleine largeur
├──────────────────────────┤
│ Découvrir Sauvegardes Demander Achats Profil
└──────────────────────────┘
```
- **Swipe vertical** : prod suivante / précédente, l'extrait (~1 min) démarre automatiquement. Le son démarre après un premier toucher si le navigateur l'exige (afficher « Touche pour écouter »).
- Toucher le visuel : pause / lecture.
- « Voir les offres » ouvre un **panneau qui monte du bas** (drawer, 420 ms) avec les 3 offres (voir 10.4).
- Zone sûre : garder 16 px de marge et tenir compte de la barre du bas de l'appareil (`env(safe-area-inset-bottom)`).
- Précharger **uniquement la prod suivante** (économie de données).
- Une prod Exclusive vendue disparaît du feed.

### 10.2 Lecteur audio
- Version compacte (dans la carte) : barre d'onde 28 px, temps écoulé / durée, bouton lecture 44 px.
- Version étendue (page de prod, comparaison de propositions) : onde 56 px, glisser pour avancer (curseur 44 px de zone tactile), vitesse non proposée dans le POC.
- Onde : partie jouée en lilas `#C4A4F4`, reste en `#8F80AD`. Si l'onde ne peut pas se charger (réseau lent) : simple barre de progression.
- États : chargement (barre qui pulse doucement), lecture, pause, erreur (« Impossible de lire l'extrait. Réessayer »).
- Accessible : bouton « Lecture / Pause » avec libellé, curseur avec valeur annoncée (« 24 secondes sur 60 »).
- Pas de signature audio audible à masquer : l'extrait est celui fourni par le beatmaker.

### 10.3 Boutons
| Variante | Style | Usage |
|---|---|---|
| Principal | fond lilas `#C4A4F4`, texte `#190B2E`, survol `#D6BEF8`, enfoncé `#6D32C0` + texte blanc | **un par écran** : Acheter, Payer, Publier |
| Secondaire | fond `#2A1A47`, texte clair | Écouter, Voir le contrat |
| Fantôme | contour `#7C6D9B`, fond transparent | Sauvegarder, Annuler |
| Danger | contour et texte `#FF7A8E` | Signaler, Supprimer |
| Désactivé | fond `#1F1236`, texte `#7C6D9B` | explique pourquoi (« Accepte le contrat pour payer ») |

Taille : 44 px (standard), 52 px (grand : achat). Pilule. Pas de bouton principal en verre dépoli. Pendant le chargement : libellé conservé + petit cercle, bouton non cliquable (évite les doubles paiements).

### 10.4 Badges et cartes des 3 offres

| Offre | Badge | Style | Phrase affichée (rappel du MVP, à valider par un juriste) |
|---|---|---|---|
| **Maquette** | MAQUETTE | contour `#7C6D9B`, texte `#B9ABD4` | « Pour t'entraîner et partager. Tu ne peux pas gagner d'argent avec. » |
| **Standard** | STANDARD | fond lilas 16 %, texte `#C4A4F4` | « 1 morceau monétisable, 3 ans, 100 000 écoutes. La prod reste en vente. » |
| **Exclusive** | EXCLUSIVE | **plein** `#F0E8FF`, texte `#190B2E` | « Tu es le seul acheteur. La prod est retirée de la vente. » |

Montée en gamme visuelle : contour, teinte, plein. L'offre la plus chère se voit sans crier. Les badges de statut (Payé en vert, En attente en jaune, Échec en rose) ont la même forme mais une teinte à 14 % et toujours un **mot**.

Carte d'offre : badge, prix en 26 px semibold (« 5 000 FCFA », espace insécable, chiffres tabulaires), 1 à 2 phrases de droits, liste des fichiers (MP3, WAV, pistes séparées), bouton. L'offre sélectionnée a une bordure lilas et la lueur douce. Une offre non activée par le beatmaker n'apparaît pas. Pas de pourcentage de commission affiché sur la carte : le prix affiché est le prix payé.

### 10.5 Barre de navigation (bas)
5 entrées : **Découvrir · Sauvegardes · Demander · Achats · Profil** (côté beatmaker : Découvrir · Mes prods · Demandes · Ventes · Profil).
- Fond `rgb(21 12 38 / .96)` (presque opaque, **pas de verre** : lisible et léger), filet supérieur lilas 12 %.
- Icône 24 px + libellé 11 à 12 px, **toujours le libellé** (pas d'icône seule). Zone 56 × 44 px minimum.
- Entrée active : lilas + petite lueur autour de l'icône. Pastille de notification : rose `#FF7A8E`, avec le nombre.
- Reste affichée sur le feed (comme TikTok) mais masquée pendant le paiement pour concentrer l'attention.

### 10.6 Formulaires
- Champ : fond `#1F1236`, bordure `#7C6D9B`, rayon 12 px, hauteur 48 px, texte 16 px. Libellé **au-dessus** (jamais seulement un texte à l'intérieur).
- Focus : bordure lilas + halo lilas 25 %. Aide en `#8F80AD` 13 px sous le champ.
- Erreur : bordure et message `#FF7A8E`, message **concret** (« Il manque des chiffres : un numéro ivoirien en a 10 »), annoncé aux lecteurs d'écran.
- Clavier adapté : `inputmode="tel"` pour les numéros, `inputmode="numeric"` pour les montants.
- Cases à cocher et accords (certification des droits du beatmaker, acceptation du contrat) : case de 20 px, texte à côté cliquable, jamais précochée.
- Publication d'une prod (beatmaker) : étapes courtes (fichier audio → infos → offres et prix → certification des droits). Les prix sont saisis en FCFA avec rappel des minimums conseillés (3 000 et 25 000), sans les imposer.

### 10.7 Écrans de paiement Mobile Money
Parcours : **Offre → Contrat → Paiement → Confirmation → Téléchargement.** Fond calme, pas de grain, pas de verre : le moment demande de la confiance.

1. **Récapitulatif** : titre de la prod, badge de l'offre, beatmaker, **prix total en gros**. Le prix affiché est le prix payé : pas de frais cachés.
2. **Contrat** : résumé des droits en 3 à 4 lignes, lien « Lire le contrat » (PDF), case « J'ai lu et j'accepte ». Le bouton Payer reste désactivé tant que la case n'est pas cochée, avec explication.
3. **Moyen de paiement** : grille de choix (Orange Money, MTN MoMo, Moov Money, Wave, carte, selon l'agrégateur retenu). Utiliser le **nom** en texte ; n'ajouter les logos officiels qu'avec l'autorisation de chaque marque (pas de couleurs de marque dans l'interface).
4. **Numéro** : champ téléphone, format `07 00 00 00 00`, validation au fur et à mesure.
5. **Bouton** : « Payer 5 000 FCFA » (52 px, lilas, pleine largeur, montant dans le libellé).
6. **Attente de validation** : écran dédié : « Valide le paiement sur ton téléphone avec ton code secret. » Indicateur discret, minuteur visible, bouton « Je n'ai rien reçu » (renvoyer la demande). **Ne jamais bloquer l'utilisateur** : si le téléphone se met en veille ou la connexion coupe, l'achat se retrouve dans **Achats** avec le statut « En attente ».
7. **Succès** : coche `#6EE0B0`, « Paiement reçu », boutons « Télécharger mes fichiers » et « Voir mon contrat ». Une seule animation douce (halo qui s'allume).
8. **Échec** : cause claire (solde insuffisant, délai dépassé, annulé), bouton « Réessayer », autre moyen de paiement proposé. Aucun ton accusateur.
9. **Exclusive déjà vendue pendant le paiement** : message calme (« Cette prod vient d'être achetée par quelqu'un d'autre. Tu n'as pas été débité. »), retour à des prods proches. À valider avec Yony (cas du MVP : deux paiements simultanés).

Rassurer sans surcharger : cadenas + « Paiement sécurisé » en texte discret, nom du beatmaker visible.

### 10.8 Demandes sur mesure (REQUEST), en bref
Mêmes composants : carte d'inspiration (lecteur de l'extrait fredonné + texte), liste de propositions comparables côte à côte (lecteur + prix + bouton « Choisir »), badge **EXCLUSIVE** fixé (la prod sur commande est exclusive par défaut, on l'indique avant le paiement). Les écrans détaillés viendront avec les maquettes du lot 2.

## 11. Accessibilité

- Contrastes AA vérifiés (§4.3). Cibles tactiles 44 px. Texte jamais sous 12 px, corps 16 px.
- Le texte peut être agrandi jusqu'à 200 % sans casser la mise en page (unités `rem`).
- Focus clavier toujours visible (anneau lilas 2 px). Ordre de tabulation logique.
- Le feed doit aussi se commander **sans swipe** : boutons « Précédent / Suivant » accessibles aux lecteurs d'écran et au clavier.
- Lecture audio jamais automatique **avec** un son fort au chargement d'un autre écran : le son démarre dans le feed, s'arrête en le quittant.
- Information jamais portée par la seule couleur ; icônes avec libellé ; images décoratives (orbes, grain) cachées aux lecteurs d'écran (`aria-hidden`).
- Respect de `prefers-reduced-motion`, `prefers-reduced-transparency` (verre remplacé par un aplat) et `prefers-contrast: more` (grain coupé, bordures renforcées).
- Langue de page `fr`. Montants lus correctement : « 5 000 francs CFA » (`aria-label` si besoin).

## 12. Performance et téléphones modestes

Contexte : en Côte d'Ivoire, beaucoup de téléphones Android d'entrée de gamme et une connexion mobile variable. Le design doit **rester beau sans effets coûteux**.

### 12.1 Deux modes
`<html data-fx="full">` (par défaut) ou `data-fx="lite"` (économe). Le mode économe coupe : grain, flou réel, verre dépoli, distorsion, animations d'ambiance. Il garde : dégradés, couleurs, formes. Les rendus sont presque identiques, sans le grain ni le flou.

À poser au chargement (petit script dans le layout) :
```js
const nav = navigator;
const lite =
  matchMedia("(prefers-reduced-motion: reduce)").matches ||
  nav.connection?.saveData ||
  ["slow-2g", "2g", "3g"].includes(nav.connection?.effectiveType) ||
  (nav.deviceMemory && nav.deviceMemory <= 2) ||
  (nav.hardwareConcurrency && nav.hardwareConcurrency <= 4);
document.documentElement.dataset.fx = lite ? "lite" : "full";
```
Prévoir plus tard un réglage « Économiser les effets » dans Profil (le choix de l'utilisateur l'emporte). Le script est une aide : en cas de doute (navigateur qui ne dit rien), choisir `lite` pour la première visite.

### 12.2 Budget
| Sujet | Règle |
|---|---|
| Effets par écran | 1 flou réel max, 1 animation d'ambiance max, 0 verre sur grands blocs |
| Verre dépoli | rayon ≤ 18 px, surface < 25 % de l'écran |
| Grain | image SVG répétée (jamais de filtre temps réel), coupé en `lite` |
| Images | aucune image pour les fonds : tout est en CSS (0 octet réseau) |
| Police | Inter variable en sous-ensemble latin, `font-display: swap`, 2 graisses utilisées au chargement |
| Audio | extrait ≈ 1 min compressé (ex. 96 à 128 kbit/s), précharger seulement la prod suivante, pas de préchargement en `saveData` |
| Animations | `transform` et `opacity` seulement, `will-change` seulement pendant l'animation |
| Écrans de paiement | aucun effet, chargement minimal |
| Mode hors-ligne | l'interface (PWA) s'affiche ; les extraits non chargés montrent « Hors connexion » |

### 12.3 À tester avant le pilote
Un téléphone Android d'entrée de gamme (2 Go de RAM), connexion lente simulée (Chrome DevTools : « Slow 3G »). Critères : le feed défile sans à-coups, le premier extrait démarre en moins de 3 s sur 4G, le paiement fonctionne en `lite`.

## 13. Pour Yony (mise en œuvre)

1. Coller `tokens.css` dans `web/src/app/globals.css` : les variables `:root` **remplacent** les valeurs shadcn actuelles (fond clair), le bloc `@theme inline` s'**ajoute** à l'existant (ne pas dupliquer les lignes déjà présentes).
2. Mettre `<html lang="fr" class="dark" data-fx="full">` dans `layout.tsx`, ajouter le script du §12.1.
3. Charger Inter avec `next/font/google` (ou fichiers locaux), relié à `--font-ui`.
4. Déclarer le filtre `#tt-distort` (§8.5) une fois dans le layout.
5. Composants shadcn : garder les composants par défaut, surcharger seulement avec les variables. Ajouter la variante `offer-*` du `Badge` (§10.4).
6. Le fichier `apercu.html` sert de référence visuelle : si le rendu de l'application diffère, c'est l'aperçu qui fait foi, ou on le signale à Ony.
7. Logo et icônes : suivre la « Consigne pour Yony » du §3 (copie des fichiers, `manifest.ts`, `layout.tsx`).

## 14. Ce qui n'est pas encore fait

- Maquettes détaillées de tous les écrans et parcours artiste / beatmaker (suite du lot 2).
- Positionnement marketing et ton de marque détaillés.
- Thème clair : volontairement absent du POC.
- Vérification des contrastes sur appareils réels, en plein soleil (cas fréquent en extérieur) : à tester lors du pilote.
