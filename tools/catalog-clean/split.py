import collections
import json
import sys
from pathlib import Path

sys.path.insert(0, str(Path(__file__).parent))
from rules import BRAND_COLORS

sys.stdout.reconfigure(encoding='utf-8')

ROOT = Path(__file__).resolve().parents[2]
CATALOG = ROOT / 'data' / 'catalogue'
BEERS_FILE = 'bieres.json'


def missing_fields(beer, codes):
    items = []
    if beer['degre'] is None:
        items.append('degre')
    if not any(c['contenant'] for c in codes):
        items.append('contenant')
    if beer['marque'] not in BRAND_COLORS:
        items.append('couleurs')
    return items


beers = json.loads((CATALOG / BEERS_FILE).read_text(encoding='utf-8'))
codes = json.loads((CATALOG / 'codes.json').read_text(encoding='utf-8'))
codes_by_beer = collections.defaultdict(list)
for code in codes:
    codes_by_beer[code['biere']].append(code)

complete, incomplete = [], []
for beer in beers:
    beer['manquants'] = missing_fields(beer, codes_by_beer[beer['id']])
    (incomplete if beer['manquants'] else complete).append(beer)


def write_catalog(folder, items):
    target = CATALOG / folder
    target.mkdir(exist_ok=True)
    kept = [c for b in items for c in codes_by_beer[b['id']]]
    (target / BEERS_FILE).write_text(json.dumps(items, ensure_ascii=False, indent=1), encoding='utf-8')
    (target / 'codes.json').write_text(json.dumps(kept, ensure_ascii=False, indent=1), encoding='utf-8')
    return len(kept)


print('complete', len(complete), 'codes', write_catalog('complet', complete))
print('incomplete', len(incomplete), 'codes', write_catalog('incomplet', incomplete))
print('missing', collections.Counter(m for b in incomplete for m in b['manquants']))
print('complete brands', sorted({b['marque'] for b in complete}))
(CATALOG / BEERS_FILE).write_text(json.dumps(beers, ensure_ascii=False, indent=1), encoding='utf-8')
