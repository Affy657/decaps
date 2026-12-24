import json
from pathlib import Path

ROOT = Path(__file__).resolve().parents[2]
beers = json.loads((ROOT / 'data' / 'catalogue' / 'bieres.json').read_text(encoding='utf-8'))
symbols = (Path(__file__).parent / 'symbols.svg').read_text(encoding='utf-8')

PAGE = """<!doctype html>
<html lang="en">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>Décaps' catalog</title>
<link rel="preconnect" href="https://fonts.googleapis.com">
<link href="https://fonts.googleapis.com/css2?family=Nunito:wght@600;700;800;900&display=swap" rel="stylesheet">
<style>
  * { margin: 0; padding: 0; box-sizing: border-box; }
  :root { --blonde: #f5c342; --blanche: #f3e6b5; --ambree: #de8a2e; --rouge: #b53039; --brune: #6e3b1f; --noire: #2b1b14; --o: #3a2208; }
  body { background: #fff8ea; color: #3a2208; font-family: 'Nunito', system-ui, sans-serif; padding: 24px 16px 60px; }
  main { max-width: 760px; margin: 0 auto; }
  h1 { font-size: 26px; font-weight: 900; }
  .subtitle { color: #6f5233; font-weight: 700; padding: 4px 0 14px; }
  input { width: 100%; padding: 12px 16px; border: 2px solid #e9d7a8; border-radius: 14px; background: #fff; color: inherit; font: 700 16px 'Nunito', sans-serif; }
  .filters { display: flex; flex-wrap: wrap; gap: 6px; padding: 10px 0 4px; }
  .filters button { display: flex; align-items: center; gap: 6px; padding: 7px 12px; border: 0; border-radius: 999px; background: #fff4db; color: inherit; font: 700 13px 'Nunito', sans-serif; cursor: pointer; }
  .filters button.on { background: #3a2208; color: #ffd55e; }
  .filters i { width: 10px; height: 10px; border-radius: 50%; box-shadow: 0 0 0 1px rgba(58,34,8,.28); }
  h2 { font-size: 20px; font-weight: 900; padding: 22px 0 4px; }
  h2 span { font-size: 13px; font-weight: 700; color: #6f5233; }
  .r { display: flex; align-items: center; gap: 12px; padding: 5px 0; border-bottom: 1px solid #f1e6d0; }
  .r svg { flex: none; width: 34px; height: 62px; }
  .r div { flex: 1; min-width: 0; }
  .r b { display: block; font-size: 15px; font-weight: 800; }
  .r small { display: block; font-size: 13px; font-weight: 600; color: #6f5233; }
  .r small.m { color: #b53039; font-weight: 800; }
  .r em { font-style: normal; font-size: 12px; font-weight: 700; color: #6f5233; white-space: nowrap; }
  p.empty { padding: 24px 0; font-weight: 800; }
</style>
</head>
<body>
__SYMBOLS__
<main>
  <h1>Décaps' catalog</h1>
  <p class="subtitle" id="total"></p>
  <input id="q" type="search" placeholder="Search for a beer or a brand" aria-label="Search for a beer or a brand">
  <div class="filters" id="e"></div>
  <div class="filters" id="f"></div>
  <div id="list"></div>
</main>
<script>
  const BEERS = __DATA__;
  const COLORS = [['', 'All'], ['blonde', 'Blonde'], ['blanche', 'White'], ['ambree', 'Amber'], ['rouge', 'Red'], ['brune', 'Brown'], ['noire', 'Black']];
  const NAMES = Object.fromEntries(COLORS);
  const FORMATS = { can33: 'Can 33 cl', can50: 'Can 50 cl', stubby: 'Bottle 25 cl', longneck: 'Bottle 33 cl', abbaye: 'Bottle 75 cl', pinte: 'Draft' };
  const withoutAccents = t => t.normalize('NFD').replace(/[\\u0300-\\u036f]/g, '').toLowerCase();
  const MISSING = { degre: 'alcohol', contenant: 'format', couleurs: 'colors' };
  let selectedColor = '';
  let state = 'complet';
  const list = document.getElementById('list');
  const q = document.getElementById('q');
  const filters = document.getElementById('f');
  const states = document.getElementById('e');
  document.getElementById('total').textContent = `${BEERS.length} beers, ${new Set(BEERS.map(b => b.marque)).size} brands, ${BEERS.reduce((s, b) => s + b.nbCodes, 0)} barcodes`;
  function row(b) {
    const alcohol = b.degre === null ? '' : `, ${String(b.degre)}%`;
    return `<div class="r"><svg style="--b:var(--${b.couleur});--l:${b.etiquette};--a:${b.capsule}"><use href="#${b.contenant}"/></svg><div><b>${b.nom}</b><small>${NAMES[b.couleur]}, ${b.style}${alcohol}</small><small>${FORMATS[b.contenant]}</small>${b.manquants.length ? `<small class="m">Missing: ${b.manquants.map(m => MISSING[m]).join(', ')}</small>` : ''}</div><em>${b.nbCodes} code${b.nbCodes > 1 ? 's' : ''}</em></div>`;
  }
  function render() {
    const text = withoutAccents(q.value.trim());
    const isComplete = b => b.manquants.length === 0;
    const kept = BEERS.filter(b => (state === 'complet') === isComplete(b) && (!selectedColor || b.couleur === selectedColor) && withoutAccents(b.nom).includes(text));
    const groups = {};
    kept.forEach(b => { (groups[b.marque] ??= []).push(b); });
    list.innerHTML = kept.length === 0 ? '<p class="empty">No beer found.</p>' : Object.keys(groups).sort((a, b) => a.localeCompare(b, 'fr')).map(m => `<h2>${m} <span>${groups[m].length}</span></h2>${groups[m].map(row).join('')}`).join('');
    const completeCount = BEERS.filter(isComplete).length;
    states.innerHTML = [['complet', `Complete ${completeCount}`], ['incomplet', `Incomplete ${BEERS.length - completeCount}`]].map(([e, n]) => `<button class="${e === state ? 'on' : ''}" data-e="${e}">${n}</button>`).join('');
    filters.innerHTML = COLORS.map(([c, n]) => `<button class="${c === selectedColor ? 'on' : ''}" data-c="${c}">${c ? `<i style="background:var(--${c})"></i>` : ''}${n}</button>`).join('');
  }
  filters.addEventListener('click', e => { const b = e.target.closest('button'); if (b) { selectedColor = b.dataset.c; render(); } });
  states.addEventListener('click', e => { const b = e.target.closest('button'); if (b) { state = b.dataset.e; render(); } });
  q.addEventListener('input', render);
  render();
</script>
</body>
</html>
"""

page = PAGE.replace('__SYMBOLS__', symbols).replace('__DATA__', json.dumps(beers, ensure_ascii=False))
(ROOT / 'data' / 'catalogue' / 'review.html').write_text(page, encoding='utf-8')
print('ok')
