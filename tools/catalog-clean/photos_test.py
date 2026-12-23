import json
import random
import sys
import time
import urllib.request
from pathlib import Path

sys.stdout.reconfigure(encoding='utf-8')

RACINE = Path(__file__).resolve().parents[2]
DOSSIER = RACINE / 'data' / 'photos-off'
DOSSIER.mkdir(parents=True, exist_ok=True)
NB_HORS_CATALOGUE = 25
VERITE = {'05410228223092': 'leffe-royale-mount-hood'}
EXCLUES = {'07501064196485'}

lignes = {}
for texte in open(RACINE / 'data' / 'off-bieres.jsonl', encoding='utf-8'):
    ligne = json.loads(texte)
    lignes[ligne['code'].strip().zfill(14)] = ligne

bieres = json.loads((RACINE / 'data' / 'catalogue' / 'complet' / 'bieres.json').read_text(encoding='utf-8'))
codes = json.loads((RACINE / 'data' / 'catalogue' / 'complet' / 'codes.json').read_text(encoding='utf-8'))
reserve = [json.loads(l) for l in open(RACINE / 'data' / 'reserve.jsonl', encoding='utf-8')]

cas = []
for biere in bieres:
    candidats = [c for c in codes if c['biere'] == biere['id'] and lignes.get(c['gtin'], {}).get('image')]
    candidats.sort(key=lambda c: c['contenant'] is None)
    if candidats:
        code = candidats[0]
        cas.append({'id': code['gtin'], 'attendu': biere['id'], 'nom': biere['nom'], 'url': lignes[code['gtin']]['image']})

random.seed(1664)
inconnues = [r for r in reserve if r['image'] and r['name'] and r['brands']]
for ligne in random.sample(inconnues, NB_HORS_CATALOGUE):
    cas.append({'id': ligne['gtin'], 'attendu': 'inconnue', 'nom': f"{ligne['brands']} {ligne['name']}"[:80], 'url': ligne['image']})

cas = [{**c, 'attendu': VERITE.get(c['id'], c['attendu'])} for c in cas if c['id'] not in EXCLUES]

entete = {'User-Agent': 'DecapsVisionTest/0.1'}
gardes = []
for i, entree in enumerate(cas):
    fichier = DOSSIER / f"{entree['id']}.jpg"
    if not fichier.exists():
        try:
            requete = urllib.request.Request(entree['url'], headers=entete)
            with urllib.request.urlopen(requete, timeout=30) as reponse:
                fichier.write_bytes(reponse.read())
            time.sleep(0.25)
        except Exception as erreur:
            print('echec', entree['nom'], erreur)
            continue
    if fichier.stat().st_size > 2000:
        gardes.append({**entree, 'fichier': fichier.name})
    if (i + 1) % 25 == 0:
        print(i + 1, 'sur', len(cas))

(DOSSIER / 'manifest.json').write_text(json.dumps(gardes, ensure_ascii=False, indent=1), encoding='utf-8')
print('photos', len(gardes), 'dans le catalogue', sum(1 for g in gardes if g['attendu'] != 'inconnue'))
