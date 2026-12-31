import { test } from 'node:test';
import assert from 'node:assert/strict';
import { existsSync, readFileSync } from 'node:fs';
import { indexablePages } from '../scripts/build-search.mjs';

// Vercel sert /404.html avec le statut 404 pour toute adresse inconnue.
test('404.html : marque, liens utiles, bandeau cookies, ni indexée ni en recherche', async () => {
  assert.ok(existsSync('404.html'), '404.html manquante');
  const html = readFileSync('404.html', 'utf8');
  assert.match(html, /<title>Page introuvable \| M&S Strategy<\/title>/);
  assert.match(html, /<meta name="robots" content="noindex/);
  assert.match(html, /ms-strategy-logo\.png/);
  for (const lien of ['index.html', 'b2b.html', 'blog.html']) assert.ok(html.includes(`<a href="${lien}">`), lien);
  assert.ok(html.includes('<script defer src="assets/analytics-loader.js"></script>'));
  assert.ok(html.includes('<script defer src="assets/cookie-consent.js"></script>'));
  assert.ok(html.includes('window.msOpenCookieBanner();return false;'));
  assert.ok(!(await indexablePages()).includes('404.html'));
});

test('404.html : les chemins relatifs tiennent depuis une adresse profonde', () => {
  const html = readFileSync('404.html', 'utf8');
  const base = html.indexOf('<base href="/">');
  assert.ok(base > 0 && base < html.indexOf('assets/'), '<base href="/"> doit précéder le premier chemin relatif');
});
