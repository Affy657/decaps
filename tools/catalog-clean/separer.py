import collections
import json
import sys
from pathlib import Path

sys.path.insert(0, str(Path(__file__).parent))
from regles import COULEURS_MARQUE

sys.stdout.reconfigure(encoding='utf-8')

RACINE = Path(__file__).resolve().parents[2]
CATALOGUE = RACINE / 'data' / 'catalogue'


def manquants(biere, codes):
    liste = []
    if biere['degre'] is None:
        liste.append('degre')
    if not any(c['contenant'] for c in codes):
        liste.append('contenant')
    if biere['marque'] not in COULEURS_MARQUE:
        liste.append('couleurs')
    return liste


bieres = json.loads((CATALOGUE / 'bieres.json').read_text(encoding='utf-8'))
codes = json.loads((CATALOGUE / 'codes.json').read_text(encoding='utf-8'))
par_biere = collections.defaultdict(list)
for code in codes:
    par_biere[code['biere']].append(code)

complet, incomplet = [], []
for biere in bieres:
    biere['manquants'] = manquants(biere, par_biere[biere['id']])
    (incomplet if biere['manquants'] else complet).append(biere)


def ecrire(dossier, liste):
    cible = CATALOGUE / dossier
    cible.mkdir(exist_ok=True)
    gardes = [c for b in liste for c in par_biere[b['id']]]
    (cible / 'bieres.json').write_text(json.dumps(liste, ensure_ascii=False, indent=1), encoding='utf-8')
    (cible / 'codes.json').write_text(json.dumps(gardes, ensure_ascii=False, indent=1), encoding='utf-8')
    return len(gardes)


print('complet', len(complet), 'codes', ecrire('complet', complet))
print('incomplet', len(incomplet), 'codes', ecrire('incomplet', incomplet))
print('manques', collections.Counter(m for b in incomplet for m in b['manquants']))
print('marques completes', sorted({b['marque'] for b in complet}))
(CATALOGUE / 'bieres.json').write_text(json.dumps(bieres, ensure_ascii=False, indent=1), encoding='utf-8')
