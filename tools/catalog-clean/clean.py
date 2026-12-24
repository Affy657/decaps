import collections
import json
import re
import statistics
import sys
import unicodedata
from pathlib import Path

sys.path.insert(0, str(Path(__file__).parent))
from brands import BRANDS
from rules import PHOTO_CORRECTIONS, BRAND_COLORS, NOT_A_BEER, RULES, SUB_BRANDS
from more_rules import MORE_RULES

RULES.update(MORE_RULES)

sys.stdout.reconfigure(encoding='utf-8')

ROOT = Path(__file__).resolve().parents[2]
SOURCE = ROOT / 'data' / 'off-bieres.jsonl'
OUTPUT = ROOT / 'data' / 'catalogue'

NOISE = r"""\b(bieres?|bierre|biere|beer|bier|birra|cerveza|cerveja|pivo|alus|pack|lot|fles|ble|bte|bouteilles?|canettes?|can|boite|
degre|degres|alcool|alc|vol|abv|pk|format special|fs|hd|maxi format|mf|cl|ml|premium|quality|original|de|du|la|le|les|d|l|et|au|aux|a)\b"""
GENERIC = r"^(blonde?|blond|lager|abbaye|belge|bieres?|d'abbaye|tradition|luxe|pur malt)?$"
TINTS = [
    (r"\b(blanche?|white|wit|witte|weiss\w*|weizen|hefe\w*|wheat)\b", 'blanche', 'Blanche'),
    (r"\b(noire?|stout|porter|black)\b", 'noire', 'Stout'),
    (r"\b(brune?|brown|dark|dunkel|bruin)\b", 'brune', 'Brune'),
    (r"\b(rouge|rubis|red|kriek|cerise|framboise|fruits rouges|rossa)\b", 'rouge', 'Fruitée'),
    (r"\b(ambree?|amber|rousse)\b", 'ambree', 'Ambrée'),
]
ACCENTS = {'ambree': 'Ambrée', 'noel': 'Noël', 'doree': 'Dorée', 'mere': 'Mère', 'reve': 'Rêve', 'etoile': 'Étoile', 'pensees': 'Pensées'}


def norm(text):
    text = unicodedata.normalize('NFD', text.lower())
    text = ''.join(c for c in text if unicodedata.category(c) != 'Mn')
    return re.sub(r'\s+', ' ', text.replace('’', "'").replace('ø', 'o')).strip()


def has_valid_check_digit(code):
    body, check_digit = code[:-1], int(code[-1])
    total = sum(int(c) * (3 if i % 2 == 0 else 1) for i, c in enumerate(reversed(body)))
    return (10 - total % 10) % 10 == check_digit


def gtin(code):
    code = code.strip()
    if not re.fullmatch(r'\d{8}|\d{12,14}', code) or not has_valid_check_digit(code):
        return None
    return code.zfill(14)


def alias_table(table):
    pairs = [(a, m) for m, values in table.items() for a in values]
    return sorted(pairs, key=lambda p: -len(p[0]))


SUB_BRAND_ALIASES = alias_table(SUB_BRANDS)
BRAND_ALIASES = alias_table(BRANDS)


def contains(alias, text):
    return re.search(rf'(?<![a-z0-9]){re.escape(alias)}(?![a-z0-9])', text) is not None


def find_brand(line):
    name = norm(line['name'])
    for alias, brand in SUB_BRAND_ALIASES:
        if contains(alias, name):
            return brand
    tokens = [norm(t) for t in line['brands'].split(',') if t.strip()]
    for token in tokens:
        for alias, brand in SUB_BRAND_ALIASES + BRAND_ALIASES:
            if token == alias:
                return brand
    for token in tokens:
        for alias, brand in BRAND_ALIASES:
            if len(alias) >= 4 and contains(alias, token):
                return brand
    for alias, brand in BRAND_ALIASES:
        if len(alias) >= 4 and contains(alias, name):
            return brand
    return None


def volume_cl(line):
    sources = [norm(line['name']), norm(line['quantity'])]
    for text in sources:
        m = re.search(r'(\d+)\s*[x*×]\s*(\d+(?:[.,]\d+)?)\s*(cl|ml|l)?\b', text)
        if m:
            value = float(m.group(2).replace(',', '.'))
            unit = m.group(3) or 'cl'
            return value * {'cl': 1, 'ml': .1, 'l': 100}[unit]
    for text in reversed(sources):
        m = re.search(r'(\d+(?:[.,]\d+)?)\s*(cl|ml|l)\b', text)
        if m:
            value = float(m.group(1).replace(',', '.')) * {'cl': 1, 'ml': .1, 'l': 100}[m.group(2)]
            if 15 <= value <= 100:
                return value
    return None


def container(cl, text):
    if cl is None:
        return None
    is_can = re.search(r'\b(can|cans|canette|canettes|boite|bte)\b', text) is not None
    if cl >= 60:
        return 'abbaye'
    if cl >= 40:
        return 'can50'
    if cl >= 30:
        return 'can33' if is_can else 'longneck'
    return 'can33' if is_can else 'stubby'


def source_alcohol(line):
    try:
        value = float(line['alcohol'])
    except ValueError:
        return None
    return value if 0 <= value <= 15 else None


def name_rest(line, brand):
    text = norm(line['name'])
    for alias in SUB_BRANDS.get(brand, []) + BRANDS.get(brand, []):
        text = re.sub(rf'(?<![a-z0-9]){re.escape(alias)}(?![a-z0-9])', ' ', text)
    text = re.sub(r'\d+\s*[x*×]\s*\d+\s*(cl|ml)?', ' ', text)
    text = re.sub(r'\d+(?:[.,]\d+)?\s*(cl|ml|l|%|°|d|degre)\b', ' ', text)
    text = re.sub(r'\d+[.,]\d+', ' ', text)
    text = re.sub(r'[%°]|flaske|stk\b', ' ', text)
    text = re.sub(NOISE.replace('\n', ''), ' ', text)
    return re.sub(r"[\s\-–,.:;()&#/\"'+!]+", ' ', text).strip()


def free_variant(line, brand):
    rest = name_rest(line, brand)
    if re.fullmatch(GENERIC, rest):
        return None if not rest else rest
    return rest


def tint(text):
    for pattern, color, style in TINTS:
        if re.search(pattern, text):
            return color, style
    return 'blonde', 'Blonde'


def classify(line, brand):
    text = norm(line['name'])
    rules = RULES.get(brand)
    if rules:
        for pattern, variant, color, style, alcohol in rules['rules']:
            if re.search(pattern, text):
                return None if variant is None else (variant, color, style, alcohol, True)
        rest = name_rest(line, brand)
        default = rules['default']
        if default[1] is None:
            return None
        generic = re.fullmatch(GENERIC, rest) is not None
        brand_named = any(contains(a, text) for a in SUB_BRANDS.get(brand, []) + BRANDS.get(brand, []))
        alcohol = source_alcohol(line)
        matches_alcohol = alcohol is not None and default[4] is not None and abs(alcohol - default[4]) < 0.25
        default_name = norm(default[1])
        variant_named = bool(default_name) and default_name in text
        color_named = {'blonde': 'blond', 'blanche': 'blanch', 'ambree': 'ambr', 'rouge': 'rouge', 'brune': 'brun', 'noire': 'noir'}[default[2]] in text
        if brand_named or variant_named or color_named or (generic and matches_alcohol):
            return default[1], default[2], default[3], default[4], True
        if not generic and matches_alcohol:
            return default[1], default[2], default[3], default[4], True
        return None
    free = free_variant(line, brand)
    color, style = tint(text)
    if free is None:
        free = ''
    words = [ACCENTS.get(m, 'IPA' if m == 'ipa' else m.capitalize()) for m in free.split()]
    variant = ' '.join(words)
    return variant, color, style, None, False


def slug(text):
    return re.sub(r'[^a-z0-9]+', '-', norm(text)).strip('-')


def main():
    lines = [json.loads(l) for l in open(SOURCE, encoding='utf-8')]
    groups = collections.defaultdict(list)
    reserve = []
    counters = collections.Counter()
    vague = []
    for line in lines:
        code = gtin(line['code'])
        if code in PHOTO_CORRECTIONS:
            name, brands = PHOTO_CORRECTIONS[code]
            line = {**line, 'name': name, 'brands': brands}
        text = norm(line['name'] + ' ' + line['brands'])
        if code is None:
            counters['invalid code'] += 1
            continue
        if re.search(NOT_A_BEER, text):
            counters['not a beer'] += 1
            continue
        brand = find_brand(line)
        if brand is None:
            counters['unknown brand'] += 1
            reserve.append({**line, 'gtin': code})
            continue
        result = classify(line, brand)
        if result is None:
            counters['too vague'] += 1
            vague.append(f"{brand}|{line['name'][:45]}|{line['quantity'][:12]}|{line['alcohol'][:4]}")
            reserve.append({**line, 'gtin': code})
            continue
        variant, color, style, alcohol, certain = result
        groups[(brand, variant)].append((code, line, color, style, alcohol, certain))

    beers, codes = [], []
    for (brand, variant), members in sorted(groups.items()):
        alcohol_levels = [d for d in (source_alcohol(m[1]) for m in members) if d is not None]
        alcohol = members[0][4] if members[0][4] is not None else (round(statistics.median(alcohol_levels), 1) if alcohol_levels else None)
        name = f'{brand} {variant}'.strip()
        identifier = slug(name)
        formats = []
        for code, line, *_ in members:
            cl = volume_cl(line)
            shape = container(cl, norm(line['name'] + ' ' + line['quantity']))
            formats.append(shape)
            codes.append({'gtin': code, 'biere': identifier, 'contenanceCl': None if cl is None else round(cl, 1), 'contenant': shape})
        known = [f for f in formats if f]
        main_container = collections.Counter(known).most_common(1)[0][0] if known else 'longneck'
        colors = BRAND_COLORS.get(brand, ('#f4f1ea', '#7a2e1c'))
        beers.append({
            'id': identifier, 'nom': name, 'marque': brand, 'variante': variant,
            'style': members[0][3], 'couleur': members[0][2], 'degre': alcohol,
            'contenant': main_container, 'etiquette': colors[0], 'capsule': colors[1],
            'origine': 'import', 'nbCodes': len(members),
        })

    OUTPUT.mkdir(exist_ok=True)
    (OUTPUT / 'bieres.json').write_text(json.dumps(beers, ensure_ascii=False, indent=1), encoding='utf-8')
    (OUTPUT / 'codes.json').write_text(json.dumps(codes, ensure_ascii=False, indent=1), encoding='utf-8')
    with open(ROOT / 'data' / 'reserve.jsonl', 'w', encoding='utf-8') as f:
        for line in reserve:
            f.write(json.dumps(line, ensure_ascii=False) + '\n')
    (ROOT / 'data' / 'vagues.txt').write_text('\n'.join(sorted(vague)), encoding='utf-8')
    print('beers', len(beers), 'codes', len(codes), 'reserve', len(reserve), dict(counters))
    print('without alcohol', sum(1 for b in beers if b['degre'] is None))
    print('colors', collections.Counter(b['couleur'] for b in beers))


main()
