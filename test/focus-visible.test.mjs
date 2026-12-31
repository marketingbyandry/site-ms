import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';

test('index.html affiche un focus clavier visible (WCAG 2.4.7)', () => {
  const html = readFileSync(new URL('../index.html', import.meta.url), 'utf8');
  assert.match(html, /a:focus-visible[^{]*button:focus-visible[^{]*\{[^}]*outline:\s*3px solid/);
  assert.doesNotMatch(html, /:focus\s*\{[^}]*outline:\s*(none|0)/);
});

test('le focus clavier couvre aussi <video> et <iframe>', () => {
  const html = readFileSync(new URL('../index.html', import.meta.url), 'utf8');
  assert.match(html, /<video[\s>]/, 'index.html doit contenir une balise <video>');
  const regle = html.match(/^(a:focus-visible[^{\n]*)\{[^}]*outline:\s*3px solid/m);
  assert.ok(regle, 'règle de focus clavier introuvable dans index.html');
  assert.ok(regle[1].includes('video:focus-visible'), 'video:focus-visible absent de la règle de focus');
  assert.ok(regle[1].includes('iframe:focus-visible'), 'iframe:focus-visible absent de la règle de focus');
});

test("l'anneau de la vidéo est porté par .careers-video, que son overflow:hidden ne rogne pas", () => {
  const html = readFileSync(new URL('../index.html', import.meta.url), 'utf8');
  // Le conteneur rogne ce qui dépasse de la vidéo : sans cette règle, l'anneau de la vidéo est invisible.
  assert.match(html, /\.careers-video\{[^}]*overflow:\s*hidden/, '.careers-video ne rogne plus : la règle :focus-within ci-dessous n’a peut-être plus lieu d’être');
  assert.match(html, /\.careers-video:focus-within\{[^}]*outline:\s*3px solid #156a78/);
});
