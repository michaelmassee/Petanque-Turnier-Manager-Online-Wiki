#!/usr/bin/env python3
"""Erzeugt pages/<sprache>/index.html aus der deutschen pages/index.html.

Texte stehen in uebersetzungen/<sprache>.json (deutscher Text -> Übersetzung).
Fehlt eine Übersetzung oder ist eine überflüssig, bricht das Skript ab.
  python3 uebersetzungen/erzeugen.py           alle Seiten schreiben
  python3 uebersetzungen/erzeugen.py --liste   alle deutschen Texte ausgeben
Texte der Animationen stehen in pages/app.js (Objekt W).
"""
import html, json, re, sys
from pathlib import Path

HIER = Path(__file__).parent
PAGES = HIER.parent / 'pages'
BASIS = 'https://michaelmassee.github.io/Petanque-Turnier-Manager-Online-Wiki/'
SPRACHEN = ['en', 'fr', 'es', 'it', 'nl']
# Schreibweise des Beispieldatums auf dem gezeichneten Handy
DATUM = {'en': '15/05/2027', 'fr': '15/05/2027', 'es': '15/05/2027', 'it': '15/05/2027', 'nl': '15-05-2027'}
# Eigennamen und Begriffe, die in jeder Sprache gleich bleiben
GLEICH = {'Online', 'Desktop', 'Pétanque Turnier Manager', 'YouTube', 'Doublette', 'Supermêlée', 'Maastrichter', 'Formule X', 'Poule A/B', 'Trip-Tête',
          'DE', 'Deutsch', 'English', 'Français', 'Español', 'Italiano', 'Nederlands', 'Online → Desktop', 'Desktop → Online',
          'Die Kugelblitze', 'Les Copains', 'Rheinleger', 'Kiesgold', 'Pastis Pur', 'Bouletten', 'Kugelblitze – Kiesgold', 'Les Copains – Eisenherz', 'Rheinleger – Pastis Pur', 'Bouletten – Drei Meter'}
TEXT = re.compile(r'(?<=>)[^<>]*\w[^<>]*(?=<)|(?<= aria-label=")[^"]+|(?<= alt=")[^"]+|(?<=<meta name="description" content=")[^"]+|(?<=<meta property="og:title" content=")[^"]+|(?<=<meta property="og:description" content=")[^"]+')

quelle = (PAGES / 'index.html').read_text()
ist_text = lambda t: t not in GLEICH and re.search(r'[^\W\d_]', t)
texte = list(dict.fromkeys(html.unescape(t.strip()) for t in TEXT.findall(quelle) if ist_text(t.strip())))
if '--liste' in sys.argv:
    print('\n'.join(texte)); sys.exit()

fehler = []
for s in SPRACHEN:
    w = json.loads((HIER / f'{s}.json').read_text())
    fehler += [f'{s}: fehlt: {t}' for t in texte if not w.get(t)] + [f'{s}: überflüssig: {t}' for t in w if t not in texte]
if fehler:
    sys.exit('\n'.join(fehler))

for s in SPRACHEN:
    w = json.loads((HIER / f'{s}.json').read_text())
    def ersetze(m):
        roh = m.group(0); t = roh.strip()
        return roh.replace(t, html.escape(w[html.unescape(t)])) if ist_text(t) else roh
    seite = TEXT.sub(ersetze, quelle)
    seite = seite.replace('<html lang="de">', f'<html lang="{s}">').replace(f'rel="canonical" href="{BASIS}"', f'rel="canonical" href="{BASIS}{s}/"')
    seite = re.sub(r'(src|href)="(assets/|styles\.css|app\.js)', r'\1="../\2', seite)
    seite = seite.replace(' aria-current="page"', '').replace('href="./"', 'href="../"')
    seite = re.sub(r'href="(\w\w/)"', r'href="../\1"', seite).replace(f'lang="{s}" hreflang="{s}">', f'lang="{s}" hreflang="{s}" aria-current="page">')
    seite = seite.replace('>DE</summary>', f'>{s.upper()}</summary>')
    seite = seite.replace('15.05.2027', DATUM[s])
    # PTM Online startet sonst auf Deutsch
    seite = re.sub(r'href="(https://ptmonline\.org/[a-z]*)"', rf'href="\1?lang={s}"', seite)
    ziel = PAGES / s / 'index.html'; ziel.parent.mkdir(exist_ok=True)
    ziel.write_text(seite.replace('<!doctype html>\n', '<!doctype html>\n<!-- Erzeugt aus ../index.html mit uebersetzungen/erzeugen.py, nicht von Hand ändern -->\n', 1))
    print(ziel.relative_to(PAGES.parent))
