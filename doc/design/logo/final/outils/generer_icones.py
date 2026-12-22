#!/usr/bin/env python3
"""Génère les icônes « prod. » (longue ombre 45° bas-gauche) en SVG.
Source des lettres : doc/design/logo/piste-2.svg (Unbounded Bold, tracés).
Usage : python3 generer_icones.py <dossier_sortie>
Dépendance : shapely. Les PNG et le .ico sont faits ensuite avec magick (voir manifest-icons.md)."""
import re, sys, os
from shapely.geometry import Polygon, Point, box
from shapely.ops import unary_union
from shapely import affinity

HERE = os.path.dirname(os.path.abspath(__file__))
SRC = os.path.join(HERE, '..', '..', 'piste-2.svg')
VARIANTES = {  # lettres, ombre, fond
    'a': ('#C4A4F4', '#4A1D78', '#0B0614'),
    'c': ('#8B4AE3', '#190B2E', '#F0E8FF'),
    'd': ('#C4A4F4', '#2A1250', '#0B0614'),
}
DOT = (865.7, -9.4, 11)  # point final, mêmes coordonnées que le logo

def flatten(sub, n=14):
    toks = re.findall(r'[MLHVQZ]|-?\d*\.?\d+', sub)
    pts, i, cur, cmd = [], 0, (0, 0), None
    while i < len(toks):
        t = toks[i]
        if t in 'MLHVQZ': cmd = t; i += 1
        if cmd in 'ML':
            cur = (float(toks[i]), float(toks[i+1])); i += 2; pts.append(cur)
        elif cmd == 'H': cur = (float(toks[i]), cur[1]); i += 1; pts.append(cur)
        elif cmd == 'V': cur = (cur[0], float(toks[i])); i += 1; pts.append(cur)
        elif cmd == 'Q':
            c = (float(toks[i]), float(toks[i+1])); e = (float(toks[i+2]), float(toks[i+3])); i += 4
            for k in range(1, n+1):
                u = k/n
                pts.append(((1-u)**2*cur[0]+2*(1-u)*u*c[0]+u*u*e[0], (1-u)**2*cur[1]+2*(1-u)*u*c[1]+u*u*e[1]))
            cur = e
        elif cmd == 'Z': break
    return pts

def charger():
    d = re.search(r'id="ga" d="([^"]+)"', open(SRC).read()).group(1)
    subs = ['M'+x for x in d.split('M') if x.strip()]
    keep = [(s, Polygon(flatten(s))) for s in subs]
    keep = [(s, p) for s, p in keep if p.bounds[0] >= 550]  # p r o d
    x0 = min(p.bounds[0] for _, p in keep)
    keep.sort(key=lambda sp: -sp[1].area)
    outers = []
    for s, p in keep:
        for o in outers:
            if o['poly'].contains(p): o['holes'].append(p); o['strs'].append(s); break
        else: outers.append({'poly': p, 'holes': [], 'strs': [s]})
    lettres = []
    for o in outers:
        sh = o['poly'].difference(unary_union(o['holes'])) if o['holes'] else o['poly']
        lettres.append({'paths': o['strs'], 'shape': sh})
    lettres.append({'paths': None, 'shape': Point(DOT[0], DOT[1]).buffer(DOT[2], 32)})
    return lettres, x0

def balayer(shape, v):
    parts = [shape, affinity.translate(shape, *v)]
    geoms = shape.geoms if hasattr(shape, 'geoms') else [shape]
    for g in geoms:
        for ring in [g.exterior] + list(g.interiors):
            c = list(ring.coords)
            for a, b in zip(c, c[1:]):
                q = Polygon([a, b, (b[0]+v[0], b[1]+v[1]), (a[0]+v[0], a[1]+v[1])])
                if q.area > 1e-9: parts.append(q.buffer(0))
    return unary_union(parts)

def path_de(geom, nd=1):
    out = []
    geoms = geom.geoms if hasattr(geom, 'geoms') else [geom]
    for g in geoms:
        if g.geom_type != 'Polygon': continue
        for ring in [g.exterior] + list(g.interiors):
            c = list(ring.coords)[:-1]
            out.append('M' + ' L'.join(f'{round(x, nd):g} {round(y, nd):g}' for x, y in c) + 'Z')
    return ''.join(out)

# mode -> (largeur du mot / 512, centre y / 512, arrondi, ombre jusqu'au bord)
MODES = {
    'any':       (0.86, 0.43, 102),   # coins arrondis 20 %
    'maskable':  (0.76, 0.47, 0),     # zone sûre : cercle de 80 % du diamètre
    'apple':     (0.88, 0.45, 0),     # carré plein (iOS arrondit lui-même)
    'petit':     (0.93, 0.46, 80),    # 32 px (mot sur une ligne)
    'pile':      (0.94, 0.47, 70),    # 16 px : « pr / od. » sur 2 lignes
}

def composer(lettres, pile):
    """Retourne (forme, svg des lettres, dans un même repère). pile=True : « pr » / « od. » sur 2 lignes."""
    shapes, svg = [], ''
    for l in lettres:
        dx = dy = 0
        if pile and l['shape'].centroid.x >= 690: dx, dy = -131.0, 92.0
        sh = affinity.translate(l['shape'], dx, dy); shapes.append(sh)
        inner = ''.join(f'<path d="{p}"/>' for p in l['paths']) if l['paths'] else f'<circle cx="{DOT[0]}" cy="{DOT[1]}" r="{DOT[2]}"/>'
        svg += f'<g transform="translate({dx:g} {dy:g})">{inner}</g>' if (dx or dy) else inner
    return unary_union(shapes), svg

def icone(var, mode, lettres, pile=False, rx_override=None):
    lettres_c, ombre, fond = VARIANTES[var]
    w, cy, rx = MODES[mode]
    if rx_override is not None: rx = rx_override
    shape, letters = composer(lettres, pile)
    minx, miny, maxx, maxy = shape.bounds
    s = (w*512)/(maxx-minx)
    tx = 256 - s*(minx+maxx)/2
    ty = cy*512 - s*(miny+maxy)/2
    base = shape.buffer(0.5 if pile else 2.0, join_style=1)             # liseré de 2 unités, comme le logo
    sw = balayer(base, (-900, 900))
    sw = affinity.affine_transform(sw, [s, 0, 0, s, tx, ty])
    sw = sw.intersection(box(-1, -1, 513, 513)).simplify(0.05)
    clip = f'<clipPath id="r"><rect width="512" height="512" rx="{rx}"/></clipPath>' if rx else ''
    g0, g1 = ('<g clip-path="url(#r)">', '</g>') if rx else ('', '')
    return (f'<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 512 512" role="img" aria-label="prod.">'
            f'<title>icône prod. ({mode}{", 2 lignes" if pile else ""}) : ombre longue {var}</title>{clip}{g0}'
            f'<rect width="512" height="512" fill="{fond}"/>'
            f'<path d="{path_de(sw)}" fill="{ombre}"/>'
            f'<g fill="{lettres_c}" transform="translate({tx:.2f} {ty:.2f}) scale({s:.4f})">{letters}</g>{g1}</svg>')

if __name__ == '__main__':
    out = sys.argv[1]; os.makedirs(out, exist_ok=True)
    lettres, x0 = charger()
    for var in VARIANTES:
        d = f'{out}/{var}'; os.makedirs(d, exist_ok=True)
        for mode, name in [('any', 'icon'), ('maskable', 'icon-maskable'), ('apple', 'icon-apple'), ('petit', 'favicon')]:
            open(f'{d}/{name}.svg', 'w').write(icone(var, mode, lettres))
        open(f'{d}/favicon-16.svg', 'w').write(icone(var, 'pile', lettres, pile=True))
