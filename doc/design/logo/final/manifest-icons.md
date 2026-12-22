# Logo et icônes finaux : quel fichier sert à quoi

Décision du PO : **longue ombre** à 45° vers le bas-gauche. Logo = « trouvetaprod » ; icônes = « prod. » (4 lettres et point final, même tracé Unbounded Bold que le logo).
Variantes : **A** (principale : lettres #C4A4F4, ombre #4A1D78, fond #0B0614), **C** (fonds clairs, PDF : lettres #8B4AE3, ombre #190B2E, fond #F0E8FF), **D** (discrète : lettres #C4A4F4, ombre #2A1250, fond #0B0614).
Contrôle visuel : ouvrir `apercu.html`.

## Icônes (`icones/a/`, `icones/c/`, `icones/d/`, mêmes noms dans les trois)

| Fichier | Taille | Sert à | Usage Yony |
|---|---|---|---|
| `icon-512.png` | 512 | Icône PWA « any » (coins arrondis 20 %) | manifest, `purpose: "any"` |
| `icon-192.png` | 192 | Icône PWA « any » ; aussi icône du service worker | manifest, `sw.js`, `metadata.icons` |
| `icon-maskable-512.png` | 512 | Icône adaptative Android, fond plein, lettres dans la zone sûre (cercle de 80 %) | manifest, `purpose: "maskable"` |
| `icon-maskable-192.png` | 192 | Idem en 192 | manifest, `purpose: "maskable"` |
| `apple-touch-icon.png` | 180 | Écran d'accueil iOS (carré plein, iOS arrondit seul) | `metadata.icons.apple` |
| `favicon.ico` | 16, 32, 48 | Favicon universel (anciens navigateurs, onglets) | à placer dans `web/src/app/favicon.ico` |
| `favicon.svg` | vectoriel | Favicon moderne (version 32 px) | `metadata.icons.icon` avec `type: "image/svg+xml"` |
| `favicon-32.png`, `favicon-48.png` | 32, 48 | Favicon PNG, écrans denses, raccourcis Windows | facultatif |
| `favicon-16.png`, `favicon-16.svg` | 16 | Favicon 16 px (mot sur 2 lignes, voir ci-dessous) | déjà inclus dans `favicon.ico` |
| `icon.svg` | vectoriel | Source de l'icône 512 arrondie (avatars, impression) | pas pour le web |
| `icon-maskable.svg`, `icon-apple.svg` | vectoriel | Sources des maskable et apple-touch | pas pour le web |

Seule la variante **A** est utilisée dans l'application. C et D sont livrées pour d'autres supports (PDF, réseaux sociaux, thème futur).

## Logos (`logo/`)

| Fichier | Sert à |
|---|---|
| `logo-a-horizontal.svg` / `-sans-fond.svg` | Logo principal (ratio 6 : 1). En-tête, écran de démarrage. Sans fond : à poser sur le grain et la lueur. |
| `logo-a-empile.svg` / `-sans-fond.svg` | Logo sur 2 lignes (« trouve / taprod. ») sous 200 px de large. |
| `logo-c-horizontal.svg`, `logo-c-empile.svg` (+ sans fond) | Fonds clairs : contrat PDF, facture, impression. |
| `logo-d-horizontal.svg`, `logo-d-empile.svg` (+ sans fond) | Version discrète : pied de page, en-têtes de petite taille. |

L'ombre du logo horizontal est coupée à plat 64 unités sous la ligne de base (lettres : 72), soit environ 1 fois la hauteur des lettres. Dans les icônes elle file jusqu'au bord du carré.

## Particularités

- **Cadrage** : le mot « prod. » est environ 3,5 fois plus large que haut. Il occupe 86 % de la largeur de l'icône 512 et 76 % de la maskable (rayon maximal des lettres : 200 px pour 205 permis). L'ombre remplit le bas-gauche jusqu'au bord.
- **Maskable** : testée en rond, squircle et carré arrondi (`apercu.html`, section 4). Ne pas la réduire ni ajouter de marge : la marge est déjà dans le fichier.
- **32 px** : même composition sur une ligne, lettres à 93 % de la largeur. Lisible.
- **16 px** : le mot sur une ligne (lettres de 2,5 px) devient une bande floue. Simplification retenue : le mot est **réécrit sur 2 lignes « pr / od. »** (lettres de 7 px de large), sans liseré autour des lettres. Le mot reste « prod. », mais à cette taille il se lit surtout comme deux blocs lilas sur violet : l'identité vient de la couleur et de la forme. Le navigateur prend le 32 px sur écran dense.
- **Pas de transparence** dans les maskable et apple-touch (fond plein, comme exigé).
- Les PNG sont en 8 bits, sans métadonnées. Les SVG sont des tracés (aucune police à installer).

## Régénérer

`outils/construire.sh` régénère SVG, PNG et favicon.ico (python3 + shapely, ImageMagick). Les lettres viennent de `../piste-2.svg`. Les couleurs et le cadrage sont en tête de `outils/generer_icones.py` (`VARIANTES`, `MODES`).
