import test from 'node:test';
import assert from 'node:assert/strict';
import { mkdtempSync, readFileSync, rmSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { buildParcours } from '../scripts/build-parcours-facture.mjs';

const read = (p) => readFileSync(new URL(`../${p}`, import.meta.url), 'utf8');
const html = read('comment-ca-marche.html');

test('la frise compte autant de repères que la page compte d\'étapes', () => {
  const reperes = html.match(/class="parcours-item\b/g) ?? [];
  const etapes = html.match(/<div class="step reveal/g) ?? [];
  assert.ok(etapes.length > 1);
  assert.equal(reperes.length, etapes.length);
});

test('la frise est décorative et charge ses fichiers auto-hébergés', () => {
  assert.match(html, /<div class="parcours" aria-hidden="true" data-pagefind-ignore>/);
  assert.ok(html.includes('<link rel="stylesheet" href="assets/parcours-facture.css">'));
  assert.ok(html.includes('<script defer src="assets/parcours-facture.js"></script>'));
});

test('la source respecte prefers-reduced-motion', () => {
  assert.ok(read('src/parcours-facture.js').includes('prefers-reduced-motion: reduce'));
});

test('assets/parcours-facture.js est à jour (sinon : npm run build:parcours)', async () => {
  const dir = mkdtempSync(join(tmpdir(), 'parcours-'));
  try {
    const out = join(dir, 'out.js');
    await buildParcours(out);
    assert.equal(read('assets/parcours-facture.js'), readFileSync(out, 'utf8'));
  } finally {
    rmSync(dir, { recursive: true, force: true });
  }
});
