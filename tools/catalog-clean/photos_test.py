import json
import random
import sys
import time
import urllib.request
from pathlib import Path

sys.stdout.reconfigure(encoding='utf-8')

ROOT = Path(__file__).resolve().parents[2]
FOLDER = ROOT / 'data' / 'photos-off'
FOLDER.mkdir(parents=True, exist_ok=True)
OUT_OF_CATALOG_COUNT = 25
TRUTH = {'05410228223092': 'leffe-royale-mount-hood'}
EXCLUDED = {'07501064196485'}

lines = {}
for text in open(ROOT / 'data' / 'off-bieres.jsonl', encoding='utf-8'):
    line = json.loads(text)
    lines[line['code'].strip().zfill(14)] = line

beers = json.loads((ROOT / 'data' / 'catalogue' / 'complet' / 'bieres.json').read_text(encoding='utf-8'))
codes = json.loads((ROOT / 'data' / 'catalogue' / 'complet' / 'codes.json').read_text(encoding='utf-8'))
reserve = [json.loads(l) for l in open(ROOT / 'data' / 'reserve.jsonl', encoding='utf-8')]

cases = []
for beer in beers:
    candidates = [c for c in codes if c['biere'] == beer['id'] and lines.get(c['gtin'], {}).get('image')]
    candidates.sort(key=lambda c: c['contenant'] is None)
    if candidates:
        code = candidates[0]
        cases.append({'id': code['gtin'], 'expected': beer['id'], 'name': beer['nom'], 'url': lines[code['gtin']]['image']})

random.seed(1664)
unknown = [r for r in reserve if r['image'] and r['name'] and r['brands']]
for line in random.sample(unknown, OUT_OF_CATALOG_COUNT):
    cases.append({'id': line['gtin'], 'expected': 'unknown', 'name': f"{line['brands']} {line['name']}"[:80], 'url': line['image']})

cases = [{**c, 'expected': TRUTH.get(c['id'], c['expected'])} for c in cases if c['id'] not in EXCLUDED]

headers = {'User-Agent': 'DecapsVisionTest/0.1'}
kept = []
for i, entry in enumerate(cases):
    file = FOLDER / f"{entry['id']}.jpg"
    if not file.exists():
        try:
            request = urllib.request.Request(entry['url'], headers=headers)
            with urllib.request.urlopen(request, timeout=30) as response:
                file.write_bytes(response.read())
            time.sleep(0.25)
        except Exception as error:
            print('failed', entry['name'], error)
            continue
    if file.stat().st_size > 2000:
        kept.append({**entry, 'file': file.name})
    if (i + 1) % 25 == 0:
        print(i + 1, 'of', len(cases))

(FOLDER / 'manifest.json').write_text(json.dumps(kept, ensure_ascii=False, indent=1), encoding='utf-8')
print('photos', len(kept), 'in the catalog', sum(1 for g in kept if g['expected'] != 'unknown'))
