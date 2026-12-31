import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync, readdirSync } from 'node:fs';

// Sans les trois, une page n'est pas mesurée (le bandeau n'apparaît jamais) ou
// le visiteur ne peut pas revenir sur son choix.
const TROIS = {
  "le chargeur d'analytics": '<script defer src="assets/analytics-loader.js"></script>',
  'le bandeau cookies': '<script defer src="assets/cookie-consent.js"></script>',
  'le lien « Gérer les cookies »': 'window.msOpenCookieBanner();return false;'
};

const sitemap = [...readFileSync('sitemap.xml', 'utf8').matchAll(/<loc>\s*https?:\/\/[^/]+\/([^<\s]*)\s*<\/loc>/g)]
  .map((m) => m[1] || 'index.html');
const gabarits = readdirSync('templates').filter((f) => f.endsWith('.html')).map((f) => `templates/${f}`);
const avecBandeau = readdirSync('.').filter((f) => f.endsWith('.html') && readFileSync(f, 'utf8').includes('assets/cookie-consent.js'));

test('le sitemap et les gabarits sont bien lus', () => {
  assert.ok(sitemap.length > 150, String(sitemap.length));
  assert.equal(gabarits.length, 3);
});

for (const [nom, extrait] of Object.entries(TROIS)) {
  test(`chaque page du sitemap, chaque gabarit et chaque page à bandeau a ${nom}`, () => {
    const manquent = [...new Set([...sitemap, ...gabarits, ...avecBandeau])]
      .filter((f) => !readFileSync(f, 'utf8').includes(extrait));
    assert.deepEqual(manquent, []);
  });
}
