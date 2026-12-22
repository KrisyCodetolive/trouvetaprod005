#!/usr/bin/env python3
"""Assemble les maquettes autonomes : python3 build.py
Chaque page de pages/ devient ../<nom>.html avec CSS, JS, icônes et logo en ligne (aucune dépendance)."""
import re, pathlib, urllib.parse

SRC = pathlib.Path(__file__).parent
OUT = SRC.parent
LOGO_DIR = SRC.parent.parent.parent / "logo" / "final"

# ---- Icônes : style Iconly (contour fin "light" = l, plein "bold" = b). Grille 24 px. ----
L = '<g fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round">%s</g>'
B = '<g fill="currentColor" stroke="currentColor" stroke-width="1" stroke-linejoin="round" stroke-linecap="round">%s</g>'
BS = '<g fill="none" stroke="currentColor" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round">%s</g>'
HOME = 'M3.5 10.2 12 3.5l8.5 6.7V19a1.5 1.5 0 0 1-1.5 1.5h-3.5v-5.5h-7v5.5H5A1.5 1.5 0 0 1 3.5 19z'
HEART = 'M12 20.2C6 15.6 3.5 12.6 3.5 9.2 3.5 6.7 5.4 5 7.6 5c1.8 0 3.3 1 4.4 2.6C13.1 6 14.6 5 16.4 5c2.2 0 4.1 1.7 4.1 4.2 0 3.4-2.5 6.4-8.5 11z'
MARK = 'M6.5 4.5h11a1 1 0 0 1 1 1v14.2l-6.5-4.4-6.5 4.4V5.5a1 1 0 0 1 1-1z'
PLANE = 'M20.5 3.5l-6.3 17-4-6.7-6.7-4z'
MSG = 'M5 4.5h14a1.5 1.5 0 0 1 1.5 1.5v9.5a1.5 1.5 0 0 1-1.5 1.5h-8.2l-4.8 3.5V17H5a1.5 1.5 0 0 1-1.5-1.5V6A1.5 1.5 0 0 1 5 4.5z'
USERB = 'M4.5 20.5c.5-3.6 3.5-5.8 7.5-5.8s7 2.2 7.5 5.8z'
NOTE = 'M9 18V6l10-2v12M9 18a2.5 2.5 0 1 1-5 0 2.5 2.5 0 0 1 5 0zM19 16a2.5 2.5 0 1 1-5 0 2.5 2.5 0 0 1 5 0z'
ICONS = {
    "home": (L % HOME, B % ('<path fill-rule="evenodd" d="%s M10 15.5h4v5h-4z"/>' % HOME)),
    "search": (L % '<circle cx="11" cy="11" r="6.5"/><path d="M16 16l4.5 4.5"/>',
               B % '<circle cx="11" cy="11" r="7.2"/><path d="M16 16l4.5 4.5" stroke-width="2.6"/>'),
    "heart": (L % ('<path d="%s"/>' % HEART), B % ('<path d="%s"/>' % HEART)),
    "bookmark": (L % ('<path d="%s"/>' % MARK), B % ('<path d="%s"/>' % MARK)),
    "send": (L % '<path d="M20.5 3.5 10.2 13.8M20.5 3.5l-6.3 17-4-6.7-6.7-4z"/>', B % ('<path d="%s"/>' % PLANE)),
    "user": (L % '<circle cx="12" cy="8" r="3.8"/><path d="M4.5 20.5c.5-3.6 3.5-5.8 7.5-5.8s7 2.2 7.5 5.8"/>',
             B % ('<circle cx="12" cy="8" r="4"/><path d="%s"/>' % USERB)),
    "message": (L % ('<path d="%s"/>' % MSG), B % ('<path d="%s"/>' % MSG)),
    "plus": (L % '<path d="M12 5v14M5 12h14"/>', BS % '<path d="M12 5v14M5 12h14"/>'),
    "chart": (L % '<path d="M5.5 20v-8M12 20V4M18.5 20v-5.5"/>',
              B % '<rect x="4" y="10" width="3.2" height="10" rx="1"/><rect x="10.4" y="3.5" width="3.2" height="16.5" rx="1"/><rect x="16.8" y="13" width="3.2" height="7" rx="1"/>'),
    "play": (L % '<path d="M8 5.5v13l11-6.5z"/>', B % '<path d="M8 5.5v13l11-6.5z"/>'),
    "pause": (L % '<path d="M8 5.5v13M16 5.5v13"/>', B % '<rect x="6.5" y="5" width="3.6" height="14" rx="1"/><rect x="13.9" y="5" width="3.6" height="14" rx="1"/>'),
    "note": (L % ('<path d="%s"/>' % NOTE), B % ('<path d="%s"/>' % NOTE)),
    "upload": (L % '<path d="M12 15V4M7.5 8.5 12 4l4.5 4.5M4.5 15v3.5A1.5 1.5 0 0 0 6 20h12a1.5 1.5 0 0 0 1.5-1.5V15"/>', None),
    "edit": (L % '<path d="M4 20l1-4.5L16.5 4a1.8 1.8 0 0 1 2.5 0l1 1a1.8 1.8 0 0 1 0 2.5L8.5 19zM14.5 6l3.5 3.5"/>', None),
    "check": (L % '<path d="M5 12.5l4.5 4.5L19 7.5"/>', BS % '<path d="M5 12.5l4.5 4.5L19 7.5"/>'),
    "close": (L % '<path d="M6 6l12 12M18 6 6 18"/>', None),
    "back": (L % '<path d="M15 5l-7 7 7 7"/>', None),
    "help": (L % '<circle cx="12" cy="12" r="9"/><path d="M9.8 9.6a2.3 2.3 0 1 1 3.5 2c-.9.5-1.3 1-1.3 1.9M12 16.8v.1"/>', None),
    "eyeoff": (L % '<path d="M3.5 12S6.5 6 12 6s8.5 6 8.5 6-3 6-8.5 6-8.5-6-8.5-6zM12 14.5a2.5 2.5 0 1 0 0-5 2.5 2.5 0 0 0 0 5zM4.5 4.5l15 15"/>', None),
    "wallet": (L % '<path d="M4 7.5A2.5 2.5 0 0 1 6.5 5H18v3M4 7.5V17a2 2 0 0 0 2 2h12.5a1.5 1.5 0 0 0 1.5-1.5v-8A1.5 1.5 0 0 0 18.5 8H6a2 2 0 0 1-2-.5zM16 13.5h2"/>', None),
    "loop": (L % '<path d="M17 3l3 3-3 3M4 11V9.5A3.5 3.5 0 0 1 7.5 6H20M7 21l-3-3 3-3M20 13v1.5a3.5 3.5 0 0 1-3.5 3.5H4"/>', None),
    "headphones": (L % '<path d="M4 15v-3a8 8 0 0 1 16 0v3M4 15h3v5H5.5A1.5 1.5 0 0 1 4 18.5zM20 15h-3v5h1.5a1.5 1.5 0 0 0 1.5-1.5z"/>', None),
    "lock": (L % '<rect x="5" y="10.5" width="14" height="9.5" rx="2"/><path d="M8.5 10.5V8a3.5 3.5 0 0 1 7 0v2.5"/>', None),
    "wifioff": (L % '<path d="M2.5 9a15 15 0 0 1 19 0M5.5 12.5a10 10 0 0 1 13 0M9 16a5 5 0 0 1 6 0M12 19.5v.1M3.5 3.5l17 17"/>', None),
    "tag": (L % '<path d="M3.5 12.2V5.5a2 2 0 0 1 2-2h6.7l8.3 8.3a2 2 0 0 1 0 2.8l-6.7 6.7a2 2 0 0 1-2.8 0z"/><path d="M8.5 8.5v.1"/>', None),
    "minus": (L % '<path d="M5 12h14"/>', None),
    "logout": (L % '<path d="M10 4H6.5A1.5 1.5 0 0 0 5 5.5v13A1.5 1.5 0 0 0 6.5 20H10M15 8l4 4-4 4M19 12H9"/>', None),
    "alert": (L % '<path d="M12 4 3 19.5h18zM12 10v4.2M12 17v.1"/>', None),
    "star": (L % '<path d="M12 3.8l2.6 5.3 5.9.9-4.3 4.1 1 5.8-5.2-2.8-5.2 2.8 1-5.8-4.3-4.1 5.9-.9z"/>', None),
    "file": (L % '<path d="M7 3.5h7l4.5 4.5v11a1.5 1.5 0 0 1-1.5 1.5H7A1.5 1.5 0 0 1 5.5 19V5A1.5 1.5 0 0 1 7 3.5zM14 3.5V8h4.5"/>', None),
}

def sprite():
    out = ['<svg width="0" height="0" style="position:absolute" aria-hidden="true" focusable="false">']
    for name, (light, bold) in ICONS.items():
        out.append('<symbol id="i-%s-l" viewBox="0 0 24 24">%s</symbol>' % (name, light))
        out.append('<symbol id="i-%s-b" viewBox="0 0 24 24">%s</symbol>' % (name, bold or light.replace('stroke-width="1.6"', 'stroke-width="2.4"')))
    out.append('</svg>')
    return "".join(out)

def ic(m):
    name, kind, size = m.group(1), m.group(2), m.group(3) or "24"
    return '<svg class="ic" width="%s" height="%s" aria-hidden="true"><use href="#i-%s-%s"/></svg>' % (size, size, name, kind)

PAGES = [
    ("index.html", "Index"),
    ("landing-a.html", "1a · Landing A"),
    ("landing-b.html", "1b · Landing B"),
    ("etape2.html", "2 · Dernière étape"),
    ("profil.html", "3 · Profil"),
    ("studio.html", "4 · Studio"),
    ("feed.html", "5 · Feed"),
]

def nav(current):
    items = []
    for f, label in PAGES:
        cur = ' aria-current="page"' if f == current else ""
        href = f
        items.append('<a href="%s"%s>%s</a>' % (href, cur, label))
    return '<nav class="proto-nav" aria-label="Maquettes">%s</nav>' % "".join(items)

def wave():
    import math
    out = []
    n = 43
    for i in range(n):
        h = 0.28 + 0.62 * abs(math.sin(i * 0.55) * math.cos(i * 0.21 + 1)) + 0.1 * ((i * 37) % 7) / 7
        h = min(h, 1)
        on = " on" if 15 <= i <= 29 else ""
        out.append('<i class="w%s" style="--h:%.2f;--d:%.2fs"></i>' % (on, h, (i * 0.11) % 1.3))
    return "".join(out)

def main():
    css = (SRC / "base.css").read_text()
    js = (SRC / "base.js").read_text()
    logo = (LOGO_DIR / "logo" / "logo-a-horizontal-sans-fond.svg").read_text().strip()
    logo = logo.replace("<svg ", '<svg class="logo" ', 1)
    fav = (LOGO_DIR / "icones" / "c" / "favicon.svg").read_text().strip()
    fav_uri = "data:image/svg+xml," + urllib.parse.quote(fav)
    for page in sorted((SRC / "pages").glob("*.html")):
        t = page.read_text()
        name = page.name
        t = t.replace("{{CSS}}", css).replace("{{JS}}", js).replace("{{ICONS}}", sprite())
        t = t.replace("{{LOGO_A}}", logo).replace("{{FAVICON}}", fav_uri).replace("{{NAV}}", nav(name))
        t = t.replace("{{WAVE}}", wave())
        t = t.replace("{{LSHADOW}}", ",".join("-%dpx %dpx 0 #4a1d78" % (i, i) for i in range(1, 101)))
        t = re.sub(r"\{\{ic:([a-z]+):([lb])(?::(\d+))?\}\}", ic, t)
        (OUT / name).write_text(t)
        print("ok", name, len(t) // 1024, "Ko")

if __name__ == "__main__":
    main()
