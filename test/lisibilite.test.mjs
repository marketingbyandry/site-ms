import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';

// nav-mobile.css est la seule feuille commune chargée après le <style> des pages :
// à spécificité égale, ses règles l'emportent sans toucher au HTML.
const css = readFileSync('assets/nav-mobile.css', 'utf8');

test('les petits libellés des pages principales sont portés à 12 px', () => {
  const regle = css.match(/([^{}]*)\{font-size:\.75rem\}/);
  assert.ok(regle, 'règle 12 px absente');
  const selecteurs = regle[1].replace(/\/\*[\s\S]*?\*\//g, '').split(',').map((s) => s.trim());
  for (const s of ['.ticker-item', '.stag', '.sl', '.qs', '.fbot', '.fct', '.res-tag', '.res-label', '.res-mini-read', '.photo-ph .tag', '.case-card .sector']) {
    assert.ok(selecteurs.includes(s), s);
  }
});

test('le pied de page est lisible (contraste), thème clair préservé', () => {
  assert.match(css, /(^|\n)\.fbot\{color:var\(--muted\)\}/);
  assert.match(readFileSync('index.html', 'utf8'), /:root\[data-theme="light"\] \.fbot\{color:#fff\}/);
});

// Mesuré au navigateur à 390 et 360 px : sans ces règles, du texte sort de l'écran.
test('les colonnes de l’accueil et le tableau des cookies tiennent sur un écran étroit', () => {
  assert.match(css, /\.market-inner>\*,\.about-inner>\*\{min-width:0\}/);
  assert.match(css, /\.legal table\{display:block;overflow-x:auto\}/);
  assert.match(css, /@media\(max-width:480px\)\{\.trow\{flex-wrap:wrap\}\.trow \.tnote\{flex:1;min-width:10rem\}\}/);
  assert.match(css, /@media\(max-width:480px\)\{\.about-kpis \.akpi\{padding-left:\.75rem;padding-right:\.75rem\}\.about-kpis \.akpi-n\{font-size:1\.75rem\}\}/);
});
