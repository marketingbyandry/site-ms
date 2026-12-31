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
