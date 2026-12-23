import json
from pathlib import Path

RACINE = Path(__file__).resolve().parents[2]
bieres = json.loads((RACINE / 'data' / 'catalogue' / 'bieres.json').read_text(encoding='utf-8'))
symboles = (Path(__file__).parent / 'symbols.svg').read_text(encoding='utf-8')

PAGE = """<!doctype html>
<html lang="fr">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>Catalogue Décaps</title>
<link rel="preconnect" href="https://fonts.googleapis.com">
<link href="https://fonts.googleapis.com/css2?family=Nunito:wght@600;700;800;900&display=swap" rel="stylesheet">
<style>
  * { margin: 0; padding: 0; box-sizing: border-box; }
  :root { --blonde: #f5c342; --blanche: #f3e6b5; --ambree: #de8a2e; --rouge: #b53039; --brune: #6e3b1f; --noire: #2b1b14; --o: #3a2208; }
  body { background: #fff8ea; color: #3a2208; font-family: 'Nunito', system-ui, sans-serif; padding: 24px 16px 60px; }
  main { max-width: 760px; margin: 0 auto; }
  h1 { font-size: 26px; font-weight: 900; }
  .sous { color: #6f5233; font-weight: 700; padding: 4px 0 14px; }
  input { width: 100%; padding: 12px 16px; border: 2px solid #e9d7a8; border-radius: 14px; background: #fff; color: inherit; font: 700 16px 'Nunito', sans-serif; }
  .filtres { display: flex; flex-wrap: wrap; gap: 6px; padding: 10px 0 4px; }
  .filtres button { display: flex; align-items: center; gap: 6px; padding: 7px 12px; border: 0; border-radius: 999px; background: #fff4db; color: inherit; font: 700 13px 'Nunito', sans-serif; cursor: pointer; }
  .filtres button.on { background: #3a2208; color: #ffd55e; }
  .filtres i { width: 10px; height: 10px; border-radius: 50%; box-shadow: 0 0 0 1px rgba(58,34,8,.28); }
  h2 { font-size: 20px; font-weight: 900; padding: 22px 0 4px; }
  h2 span { font-size: 13px; font-weight: 700; color: #6f5233; }
  .r { display: flex; align-items: center; gap: 12px; padding: 5px 0; border-bottom: 1px solid #f1e6d0; }
  .r svg { flex: none; width: 34px; height: 62px; }
  .r div { flex: 1; min-width: 0; }
  .r b { display: block; font-size: 15px; font-weight: 800; }
  .r small { display: block; font-size: 13px; font-weight: 600; color: #6f5233; }
  .r small.m { color: #b53039; font-weight: 800; }
  .r em { font-style: normal; font-size: 12px; font-weight: 700; color: #6f5233; white-space: nowrap; }
  p.vide { padding: 24px 0; font-weight: 800; }
</style>
</head>
<body>
__SYMBOLES__
<main>
  <h1>Catalogue Décaps'</h1>
  <p class="sous" id="total"></p>
  <input id="q" type="search" placeholder="Chercher une bière ou une marque" aria-label="Chercher une bière ou une marque">
  <div class="filtres" id="e"></div>
  <div class="filtres" id="f"></div>
  <div id="liste"></div>
</main>
<script>
  const BIERES = __DONNEES__;
  const COULEURS = [['', 'Toutes'], ['blonde', 'Blonde'], ['blanche', 'Blanche'], ['ambree', 'Ambrée'], ['rouge', 'Rouge'], ['brune', 'Brune'], ['noire', 'Noire']];
  const NOMS = Object.fromEntries(COULEURS);
  const FORMATS = { can33: 'Canette 33 cl', can50: 'Canette 50 cl', stubby: 'Bouteille 25 cl', longneck: 'Bouteille 33 cl', abbaye: 'Bouteille 75 cl', pinte: 'Pression' };
  const sansAccent = t => t.normalize('NFD').replace(/[\\u0300-\\u036f]/g, '').toLowerCase();
  const MANQUES = { degre: 'degré', contenant: 'format', couleurs: 'couleurs' };
  let couleur = '';
  let etat = 'complet';
  const liste = document.getElementById('liste');
  const q = document.getElementById('q');
  const filtres = document.getElementById('f');
  const etats = document.getElementById('e');
  document.getElementById('total').textContent = `${BIERES.length} bières, ${new Set(BIERES.map(b => b.marque)).size} marques, ${BIERES.reduce((s, b) => s + b.nbCodes, 0)} codes-barres`;
  function ligne(b) {
    const degre = b.degre === null ? '' : `, ${String(b.degre).replace('.', ',')} %`;
    return `<div class="r"><svg style="--b:var(--${b.couleur});--l:${b.etiquette};--a:${b.capsule}"><use href="#${b.contenant}"/></svg><div><b>${b.nom}</b><small>${NOMS[b.couleur]}, ${b.style}${degre}</small><small>${FORMATS[b.contenant]}</small>${b.manquants.length ? `<small class="m">Manque : ${b.manquants.map(m => MANQUES[m]).join(', ')}</small>` : ''}</div><em>${b.nbCodes} code${b.nbCodes > 1 ? 's' : ''}</em></div>`;
  }
  function afficher() {
    const texte = sansAccent(q.value.trim());
    const estComplete = b => b.manquants.length === 0;
    const gardees = BIERES.filter(b => (etat === 'complet') === estComplete(b) && (!couleur || b.couleur === couleur) && sansAccent(b.nom).includes(texte));
    const groupes = {};
    gardees.forEach(b => { (groupes[b.marque] ??= []).push(b); });
    liste.innerHTML = gardees.length === 0 ? '<p class="vide">Aucune bière trouvée.</p>' : Object.keys(groupes).sort((a, b) => a.localeCompare(b, 'fr')).map(m => `<h2>${m} <span>${groupes[m].length}</span></h2>${groupes[m].map(ligne).join('')}`).join('');
    const nbComplet = BIERES.filter(estComplete).length;
    etats.innerHTML = [['complet', `Complètes ${nbComplet}`], ['incomplet', `Incomplètes ${BIERES.length - nbComplet}`]].map(([e, n]) => `<button class="${e === etat ? 'on' : ''}" data-e="${e}">${n}</button>`).join('');
    filtres.innerHTML = COULEURS.map(([c, n]) => `<button class="${c === couleur ? 'on' : ''}" data-c="${c}">${c ? `<i style="background:var(--${c})"></i>` : ''}${n}</button>`).join('');
  }
  filtres.addEventListener('click', e => { const b = e.target.closest('button'); if (b) { couleur = b.dataset.c; afficher(); } });
  etats.addEventListener('click', e => { const b = e.target.closest('button'); if (b) { etat = b.dataset.e; afficher(); } });
  q.addEventListener('input', afficher);
  afficher();
</script>
</body>
</html>
"""

page = PAGE.replace('__SYMBOLES__', symboles).replace('__DONNEES__', json.dumps(bieres, ensure_ascii=False))
(RACINE / 'data' / 'catalogue' / 'relecture.html').write_text(page, encoding='utf-8')
print('ok')
