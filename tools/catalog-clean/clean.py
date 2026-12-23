import collections
import json
import re
import statistics
import sys
import unicodedata
from pathlib import Path

sys.path.insert(0, str(Path(__file__).parent))
from marques import MARQUES
from regles import CORRECTIONS_PHOTO, COULEURS_MARQUE, NON_BIERE, REGLES, SOUS_MARQUES
from regles2 import REGLES_2

REGLES.update(REGLES_2)

sys.stdout.reconfigure(encoding='utf-8')

RACINE = Path(__file__).resolve().parents[2]
SOURCE = RACINE / 'data' / 'off-bieres.jsonl'
SORTIE = RACINE / 'data' / 'catalogue'

BRUIT = r"""\b(bieres?|bierre|biere|beer|bier|birra|cerveza|cerveja|pivo|alus|pack|lot|fles|ble|bte|bouteilles?|canettes?|can|boite|
degre|degres|alcool|alc|vol|abv|pk|format special|fs|hd|maxi format|mf|cl|ml|premium|quality|original|de|du|la|le|les|d|l|et|au|aux|a)\b"""
GENERIQUE = r"^(blonde?|blond|lager|abbaye|belge|bieres?|d'abbaye|tradition|luxe|pur malt)?$"
TEINTES = [
    (r"\b(blanche?|white|wit|witte|weiss\w*|weizen|hefe\w*|wheat)\b", 'blanche', 'Blanche'),
    (r"\b(noire?|stout|porter|black)\b", 'noire', 'Stout'),
    (r"\b(brune?|brown|dark|dunkel|bruin)\b", 'brune', 'Brune'),
    (r"\b(rouge|rubis|red|kriek|cerise|framboise|fruits rouges|rossa)\b", 'rouge', 'Fruitée'),
    (r"\b(ambree?|amber|rousse)\b", 'ambree', 'Ambrée'),
]
ACCENTS = {'ambree': 'Ambrée', 'noel': 'Noël', 'doree': 'Dorée', 'mere': 'Mère', 'reve': 'Rêve', 'etoile': 'Étoile', 'pensees': 'Pensées'}


def norm(texte):
    texte = unicodedata.normalize('NFD', texte.lower())
    texte = ''.join(c for c in texte if unicodedata.category(c) != 'Mn')
    return re.sub(r'\s+', ' ', texte.replace('’', "'").replace('ø', 'o')).strip()


def cle_valide(code):
    corps, cle = code[:-1], int(code[-1])
    somme = sum(int(c) * (3 if i % 2 == 0 else 1) for i, c in enumerate(reversed(corps)))
    return (10 - somme % 10) % 10 == cle


def gtin(code):
    code = code.strip()
    if not re.fullmatch(r'\d{8}|\d{12,14}', code) or not cle_valide(code):
        return None
    return code.zfill(14)


def alias_table(table):
    paires = [(a, m) for m, valeurs in table.items() for a in valeurs]
    return sorted(paires, key=lambda p: -len(p[0]))


ALIAS_SOUS = alias_table(SOUS_MARQUES)
ALIAS = alias_table(MARQUES)


def contient(alias, texte):
    return re.search(rf'(?<![a-z0-9]){re.escape(alias)}(?![a-z0-9])', texte) is not None


def trouver_marque(ligne):
    nom = norm(ligne['name'])
    for alias, marque in ALIAS_SOUS:
        if contient(alias, nom):
            return marque
    jetons = [norm(t) for t in ligne['brands'].split(',') if t.strip()]
    for jeton in jetons:
        for alias, marque in ALIAS_SOUS + ALIAS:
            if jeton == alias:
                return marque
    for jeton in jetons:
        for alias, marque in ALIAS:
            if len(alias) >= 4 and contient(alias, jeton):
                return marque
    for alias, marque in ALIAS:
        if len(alias) >= 4 and contient(alias, nom):
            return marque
    return None


def taille_cl(ligne):
    sources = [norm(ligne['name']), norm(ligne['quantity'])]
    for texte in sources:
        m = re.search(r'(\d+)\s*[x*×]\s*(\d+(?:[.,]\d+)?)\s*(cl|ml|l)?\b', texte)
        if m:
            valeur = float(m.group(2).replace(',', '.'))
            unite = m.group(3) or 'cl'
            return valeur * {'cl': 1, 'ml': .1, 'l': 100}[unite]
    for texte in reversed(sources):
        m = re.search(r'(\d+(?:[.,]\d+)?)\s*(cl|ml|l)\b', texte)
        if m:
            valeur = float(m.group(1).replace(',', '.')) * {'cl': 1, 'ml': .1, 'l': 100}[m.group(2)]
            if 15 <= valeur <= 100:
                return valeur
    return None


def contenant(cl, texte):
    if cl is None:
        return None
    canette = re.search(r'\b(can|cans|canette|canettes|boite|bte)\b', texte) is not None
    if cl >= 60:
        return 'abbaye'
    if cl >= 40:
        return 'can50'
    if cl >= 30:
        return 'can33' if canette else 'longneck'
    return 'can33' if canette else 'stubby'


def degre_source(ligne):
    try:
        valeur = float(ligne['alcohol'])
    except ValueError:
        return None
    return valeur if 0 <= valeur <= 15 else None


def reste_nom(ligne, marque):
    texte = norm(ligne['name'])
    for alias in SOUS_MARQUES.get(marque, []) + MARQUES.get(marque, []):
        texte = re.sub(rf'(?<![a-z0-9]){re.escape(alias)}(?![a-z0-9])', ' ', texte)
    texte = re.sub(r'\d+\s*[x*×]\s*\d+\s*(cl|ml)?', ' ', texte)
    texte = re.sub(r'\d+(?:[.,]\d+)?\s*(cl|ml|l|%|°|d|degre)\b', ' ', texte)
    texte = re.sub(r'\d+[.,]\d+', ' ', texte)
    texte = re.sub(r'[%°]|flaske|stk\b', ' ', texte)
    texte = re.sub(BRUIT.replace('\n', ''), ' ', texte)
    return re.sub(r"[\s\-–,.:;()&#/\"'+!]+", ' ', texte).strip()


def variante_libre(ligne, marque):
    reste = reste_nom(ligne, marque)
    if re.fullmatch(GENERIQUE, reste):
        return None if not reste else reste
    return reste


def teinte(texte):
    for motif, couleur, style in TEINTES:
        if re.search(motif, texte):
            return couleur, style
    return 'blonde', 'Blonde'


def classer(ligne, marque):
    texte = norm(ligne['name'])
    regles = REGLES.get(marque)
    if regles:
        for motif, variante, couleur, style, degre in regles['regles']:
            if re.search(motif, texte):
                return None if variante is None else (variante, couleur, style, degre, True)
        reste = reste_nom(ligne, marque)
        defaut = regles['defaut']
        if defaut[1] is None:
            return None
        generique = re.fullmatch(GENERIQUE, reste) is not None
        nom_marque = any(contient(a, texte) for a in SOUS_MARQUES.get(marque, []) + MARQUES.get(marque, []))
        degre = degre_source(ligne)
        accord = degre is not None and defaut[4] is not None and abs(degre - defaut[4]) < 0.25
        nom_defaut = norm(defaut[1])
        variante_citee = bool(nom_defaut) and nom_defaut in texte
        couleur_citee = {'blonde': 'blond', 'blanche': 'blanch', 'ambree': 'ambr', 'rouge': 'rouge', 'brune': 'brun', 'noire': 'noir'}[defaut[2]] in texte
        if nom_marque or variante_citee or couleur_citee or (generique and accord):
            return defaut[1], defaut[2], defaut[3], defaut[4], True
        if not generique and accord:
            return defaut[1], defaut[2], defaut[3], defaut[4], True
        return None
    libre = variante_libre(ligne, marque)
    couleur, style = teinte(texte)
    if libre is None:
        libre = ''
    mots = [ACCENTS.get(m, 'IPA' if m == 'ipa' else m.capitalize()) for m in libre.split()]
    variante = ' '.join(mots)
    return variante, couleur, style, None, False


def slug(texte):
    return re.sub(r'[^a-z0-9]+', '-', norm(texte)).strip('-')


def main():
    lignes = [json.loads(l) for l in open(SOURCE, encoding='utf-8')]
    groupes = collections.defaultdict(list)
    reserve = []
    compteurs = collections.Counter()
    vagues = []
    for ligne in lignes:
        code = gtin(ligne['code'])
        if code in CORRECTIONS_PHOTO:
            nom, marques = CORRECTIONS_PHOTO[code]
            ligne = {**ligne, 'name': nom, 'brands': marques}
        texte = norm(ligne['name'] + ' ' + ligne['brands'])
        if code is None:
            compteurs['code invalide'] += 1
            continue
        if re.search(NON_BIERE, texte):
            compteurs['pas une bière'] += 1
            continue
        marque = trouver_marque(ligne)
        if marque is None:
            compteurs['hors marques'] += 1
            reserve.append({**ligne, 'gtin': code})
            continue
        resultat = classer(ligne, marque)
        if resultat is None:
            compteurs['trop vague'] += 1
            vagues.append(f"{marque}|{ligne['name'][:45]}|{ligne['quantity'][:12]}|{ligne['alcohol'][:4]}")
            reserve.append({**ligne, 'gtin': code})
            continue
        variante, couleur, style, degre, sur = resultat
        groupes[(marque, variante)].append((code, ligne, couleur, style, degre, sur))

    bieres, codes = [], []
    for (marque, variante), membres in sorted(groupes.items()):
        degres = [d for d in (degre_source(m[1]) for m in membres) if d is not None]
        degre = membres[0][4] if membres[0][4] is not None else (round(statistics.median(degres), 1) if degres else None)
        nom = f'{marque} {variante}'.strip()
        identifiant = slug(nom)
        formats = []
        for code, ligne, *_ in membres:
            cl = taille_cl(ligne)
            forme = contenant(cl, norm(ligne['name'] + ' ' + ligne['quantity']))
            formats.append(forme)
            codes.append({'gtin': code, 'biere': identifiant, 'contenanceCl': None if cl is None else round(cl, 1), 'contenant': forme})
        connus = [f for f in formats if f]
        principal = collections.Counter(connus).most_common(1)[0][0] if connus else 'longneck'
        couleurs = COULEURS_MARQUE.get(marque, ('#f4f1ea', '#7a2e1c'))
        bieres.append({
            'id': identifiant, 'nom': nom, 'marque': marque, 'variante': variante,
            'style': membres[0][3], 'couleur': membres[0][2], 'degre': degre,
            'contenant': principal, 'etiquette': couleurs[0], 'capsule': couleurs[1],
            'origine': 'import', 'nbCodes': len(membres),
        })

    SORTIE.mkdir(exist_ok=True)
    (SORTIE / 'bieres.json').write_text(json.dumps(bieres, ensure_ascii=False, indent=1), encoding='utf-8')
    (SORTIE / 'codes.json').write_text(json.dumps(codes, ensure_ascii=False, indent=1), encoding='utf-8')
    with open(RACINE / 'data' / 'reserve.jsonl', 'w', encoding='utf-8') as f:
        for ligne in reserve:
            f.write(json.dumps(ligne, ensure_ascii=False) + '\n')
    (RACINE / 'data' / 'vagues.txt').write_text('\n'.join(sorted(vagues)), encoding='utf-8')
    print('bieres', len(bieres), 'codes', len(codes), 'reserve', len(reserve), dict(compteurs))
    print('sans degre', sum(1 for b in bieres if b['degre'] is None))
    print('couleurs', collections.Counter(b['couleur'] for b in bieres))


main()
