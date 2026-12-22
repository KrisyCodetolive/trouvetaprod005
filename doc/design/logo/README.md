# Logo « trouvetaprod » : décision finale

**Le PO retient la longue ombre** (aplat à 45° vers le bas-gauche, sans flou ni dégradé, lettres Unbounded Bold en minuscules avec point final rond).

| Variante | Rôle | Lettres / ombre / fond |
|---|---|---|
| **A nuit** | logo principal (fonds sombres) | #C4A4F4 / #4A1D78 / #0B0614 |
| **C clair** | fonds clairs, PDF, contrats | #8B4AE3 / #190B2E / #F0E8FF |
| **D sobre** | version discrète (pieds de page, petits en-têtes) | #C4A4F4 / #2A1250 / #0B0614 |

B (violet) n'est pas retenue pour le POC.

- **Logo** : « trouvetaprod ». Horizontal et empilé. L'ombre du horizontal fait environ 1 fois la hauteur des lettres (coupée à plat).
- **Icônes** (app, favicon, PWA, maskable) : le mot **« prod. »** (et non « t. »), même ombre à 45° qui file jusqu'au bord du carré.
- **Livrables finaux** : `final/` (logos, icônes PNG/SVG/ico, `manifest-icons.md`, `apercu.html`, script de génération dans `final/outils/`). C'est la seule source à utiliser.
- `../assets/` contient des copies des logos finaux ; les anciens logos provisoires sont dans `../assets/obsolete/`.
- Particularité à connaître : à **16 px** « prod. » sur une ligne devient une bande floue ; l'icône 16 px est donc réécrite sur 2 lignes « pr / od. » (détail dans `final/manifest-icons.md`).

Reste à vérifier sur de vrais téléphones (Android d'entrée de gamme, iPhone) lors du pilote.

## Historique des pistes écartées

Tout ce qui suit est conservé pour mémoire : le dossier `ombre-longue/` contient les propositions de travail (A, B, C, D, icônes « t. », test du sens bas-droite), `etiquette/` le bloc étiquette écarté, et `piste-1` à `piste-5` les pistes initiales. Les icônes « t. » de ces dossiers sont **remplacées** par « prod. ».

---

# Historique : proposition ombre longue (avant la décision finale)

## Décision du PO : ombre longue (référence « R. », aplat à 45°)

Le PO a écarté le bloc étiquette : il veut une **longue ombre** (aplat sombre net, sans flou ni dégradé, qui part des lettres en diagonale à 45° vers le bas-gauche). Les lettres sont toujours celles de `piste-2.svg` (Unbounded Bold, minuscules, point final rond). Propositions dans `ombre-longue/` ; ouvre `ombre-longue/apercu.html` (fond sombre avec grain et lueur, fond clair, tailles réelles, masques Android, test du sens).

Fabrication : l'ombre est le **contour balayé** de la forme des lettres le long d'un vecteur (union de la forme, de sa copie décalée et d'un parallélogramme par arête, via shapely), pas des copies empilées. Un petit liseré de 2 unités entoure les lettres comme dans la référence. Test : aucun trou dans le rendu (ombre + lettres), et SVG de 8 à 9 Ko par logo. Le script de génération n'est pas livré dans le dépôt (il reste à régénérer au besoin).

| Variante | Lettres | Ombre | Fond | Usage prévu |
|---|---|---|---|---|
| A nuit | #C4A4F4 | #4A1D78 | #0B0614 | principale, fonds sombres |
| B violet | #F0E8FF | #8B4AE3 | #190B2E | accroche, bannières |
| C clair | #8B4AE3 (violet vif) | #190B2E | #F0E8FF | fonds clairs, PDF, contrats |
| D sobre | #C4A4F4 | #2A1250 | #0B0614 | la plus discrète, en-têtes, petits formats |

Fichiers (`<lettre>-<nom>-<format>.svg`, nom : `a-nuit`, `b-violet`, `c-clair`, `d-sobre`) :
- `*-horizontal.svg` : ratio 6 : 1. L'ombre part vers le bas-gauche et est **coupée à plat** 64 unités sous la ligne de base (hauteur des lettres : 72), ce qui donne un bandeau propre avec une diagonale à gauche et une petite pointe à droite.
- `*-empile.svg` : « trouve / taprod. » sur 2 lignes, ratio 2,7 : 1, même principe.
- `*-icone.svg` : 512 x 512, coins arrondis 20 %, « t. » : l'ombre file jusqu'au bord du carré (coupée par le cadre).
- `*-icone-maskable.svg` : fond plein sans arrondi, ombre jusqu'au bord, « t. » entièrement dans le cercle de zone sûre (rayon maxi 190 pour 205 permis, soit 80 % du diamètre). À fournir tel quel pour les icônes adaptatives Android.
- `sans-fond/` : horizontal et empilé sans rectangle de fond.
- `essai-sens/` : le test bas-droite (non retenu).

### Sens de l'ombre : bas-gauche retenu

J'ai testé les deux (voir section 6 de l'aperçu). Bas-gauche : conforme à la référence, le point final reste « libre » à droite, l'ombre dessine une diagonale nette à gauche. Bas-droite : la diagonale finit contre le point, qui se fond dans l'ombre, et le mot semble pousser vers le vide. J'ai aussi testé une coupe « naturelle » (ombre qui s'arrête en copie des lettres, avec des festons) : trop agitée, remplacée par la coupe à plat.

### Lisibilité (vérifiée à l'écran)

- Horizontal à 24 px de hauteur **totale** (ombre comprise) : les lettres font environ 10 px, lisible mais limite. À 32 px confortable. Si « 24 px » désigne la hauteur des lettres, le logo fait environ 55 px de haut : net.
- Empilé : net à 48 px de haut, c'est le choix sous 200 px de large.
- Icône à 16 px : « t. » reste reconnaissable en A, B et D ; C (violet sur nuit sur clair) devient chargée à 16 px. À 24 px et plus tout va bien.
- D : l'ombre (#2A1250 sur #0B0614) se voit à peine et le mot reste lisible sans lourdeur : c'est voulu.

## Recommandation d'Ony

1. **A comme logo principal** (fonds sombres) et **icône « t. » A** pour l'appli et le favicon ; **maskable A** pour Android.
2. **D** pour les endroits où l'ombre doit rester discrète (en-tête de l'appli, pied de page).
3. **C** sur fond clair (PDF, contrats, impression).
4. **B** en accroche (bannières, réseaux sociaux) seulement.
5. **Empilé** sous 200 px de large ; horizontal sinon.

Reste à faire après choix du PO : mettre à jour `design-system.md` §3 et `assets/` (encore en Inter), et vérifier sur de vrais téléphones. L'ombre étant un aplat, elle ne s'anime pas avec les orbes : à ne pas combiner avec la lueur directement derrière le mot.

---

# Historique : piste 2, bloc « étiquette » (écartée par le PO)

## Décision précédente : piste 2 (Unbounded Bold), « ombre » en étiquette

Le PO a retenu la piste 2 mais veut remplacer l'extrusion en escalier par un **bloc plein à coins coupés** (référence : logo « ma. »). Les propositions sont dans `etiquette/` ; ouvre `etiquette/apercu.html` pour tout comparer (fond sombre avec grain et lueur, fond clair, tailles réelles). Les lettres sont les tracés de `piste-2.svg` (aucune police à installer), en minuscules, suivies d'un point final rond.

Principe du bloc : étiquette dont le coin haut-gauche et le coin bas-droit sont coupés en diagonale, côtés droits, aplat net sans flou. Le mot est décentré (plus de bloc à gauche qu'à droite, comme la référence). Comme le mot est très long, le bloc est un rectangle large et bas : coupes de 74 x 40 unités (horizontal) et 70 x 44 (empilé), soit des diagonales plus douces que la référence pour ne pas manger les lettres.

| Variante | Bloc | Lettres | Point | Usage prévu | Contraste lettres / bloc |
|---|---|---|---|---|---|
| A nuit | #4A1D78 sur fond #0B0614 | lilas #C4A4F4 | lilas | principale, fonds sombres | 5,7:1 |
| B violet | #8B4AE3 | #F0E8FF | clair | accroche, bannières | 4,2:1 (limite) |
| C clair | #F0E8FF | nuit #190B2E | nuit | fonds clairs, PDF, contrats | 15,7:1 |
| D ombre | A + second bloc #190B2E décalé de 8 unités | lilas | violet #8B4AE3 | grands formats seulement | 5,7:1 (point : 2,4:1) |

Fichiers (nom : `<lettre>-<nom>-<format>.svg`) :
- `*-horizontal.svg` : un seul mot, ratio environ 6,5 : 1.
- `*-empile.svg` : « trouve » / « taprod. » sur 2 lignes, ratio environ 2,4 : 1, pour les petits formats et les espaces étroits.
- `*-icone-t.svg` et `*-icone-tp.svg` : 512 x 512, coins arrondis 20 %.
- `sans-fond/` : les logos horizontaux et empilés sans rectangle de fond (à poser sur le grain et la lueur du design system). Les `-icone` gardent leur fond. L'icône C a un fond violet pour que le bloc clair se voie.

### Lisibilité (vérifiée à l'écran dans `apercu.html`)

- Horizontal à **24 px de haut** : lisible mais limite (hauteur d'x d'environ 7 px). En dessous, passer à l'empilé ou à l'icône. À 32 px, confortable.
- Empilé à 32 px : lisible de justesse ; à 48 px, net. Il est donc le bon choix quand la largeur disponible est inférieure à environ 140 px.
- Icône à **16 px** : « t. » reste lisible comme un t sur bloc ; « tp. » devient une tache. Donc `t.` pour favicon et 16-24 px, `tp.` à partir de 32 px.
- D : à 24 px l'ombre (contraste 1,1:1 sur le fond) disparaît et l'ensemble devient plus lourd ; B a le contraste le plus faible (4,2:1), correct pour un logo (texte large) mais le plus fragile à 24 px.

## Recommandation d'Ony

1. **A (nuit) comme logo principal** sur fond sombre : le plus sobre, contraste suffisant (5,7:1), reste dans les violets de la charte.
2. **C (clair) comme version inversée** sur fond clair (PDF, contrats, impression).
3. **Empilé** dès que la largeur est étroite (en-têtes mobiles, réseaux sociaux) ; horizontal sinon.
4. **Icône « t. » en A** pour l'appli et le favicon ; « tp. » possible en 32 px et plus.
5. **B** en usage secondaire (bannières, accroche) ; **D** seulement pour les grands formats (couverture, écran de lancement) : l'ombre est quasi invisible sur le fond sombre et n'ajoute rien en petit.

Reste à valider / à faire après choix :
- Choix de la variante par le PO.
- Icône « maskable » Android (fond plein sans arrondi, bloc réduit dans la zone sûre de 66 %) : les icônes actuelles ont un bloc large, non prévu pour un masque rond.
- Mise à jour de `design-system.md` §3 et de `assets/` (encore en Inter) : après validation seulement.
- Vérifier sur de vrais téléphones.

---

# Historique : les 5 pistes initiales (proposition d'Ony)

Ouvre `logos.html` dans un navigateur pour comparer. Le nom s'écrit en minuscules, en un seul mot. Les lettres sont des **tracés SVG** : aucune police à installer. Les polices viennent de Google Fonts / Fontsource, toutes sous licence SIL OFL 1.1 (libres, usage commercial autorisé).

| N° | Police | Ombre | Fichiers |
|---|---|---|---|
| 1 | Syne ExtraBold | décalage simple, violet #8B4AE3 | `piste-1.svg`, `piste-1-icone.svg` |
| 2 | Unbounded Bold | extrusion en escalier, violet profond #4A1D78 | `piste-2.svg`, `piste-2-icone.svg` |
| 3 | Bricolage Grotesque ExtraBold | double ombre : lilas #C4A4F4 puis #4A1D78 | `piste-3.svg`, `piste-3-icone.svg` |
| 4 | DM Serif Display | ombre pleine décalée, empattements éditoriaux | `piste-4.svg`, `piste-4-icone.svg` |
| 5 | Space Grotesk Bold | ombre rayée (hachures) | `piste-5.svg`, `piste-5-icone.svg` |

Les `-icone.svg` font 512×512 (« t » avec la même ombre, lettre à ~56 % du carré, donc compatible masque rond Android).

## Ancienne recommandation : piste 3 (Bricolage Grotesque, double ombre), remplacée par le choix du PO ci-dessus

- **Caractère** : lettres épaisses un peu irrégulières, plus vivantes qu'Inter ; la double ombre lilas + violet foncé donne le côté brut et graphique, avec seulement les couleurs de la palette.
- **Lisibilité mobile** : de bonne hauteur d'x et assez serrée, elle reste nette à 24 px de haut ; son logo est compact (plus court que Syne et Unbounded, très larges).
- **Sobriété** : texte clair, ombres dans les violets de la charte, aucun flou.
- **Seconde option** : la 4 (DM Serif Display), plus éditoriale et plus calme, mais moins « musique urbaine ».
- À éviter : la 1 (le « t » de Syne ressemble à une croix en icône) ; la 2 est très large, donc petite à 24 px.

## Reste à valider

1. Le choix de la piste par le PO.
2. Au-dessous de 24 px de haut, prévoir une version à ombre simplifiée (un seul décalage) : à faire une fois la piste choisie.
3. Une version une couleur pour fond clair (contrats PDF) : à faire après le choix.
4. Mise à jour de `design-system.md` §3 et de `assets/` (les logos actuels, provisoires, utilisent encore Inter) : après validation seulement.
5. Vérifier sur de vrais téléphones, et que la zone de protection (hauteur du « t ») est respectée.
