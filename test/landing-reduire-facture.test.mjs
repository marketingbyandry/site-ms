import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync, existsSync } from 'node:fs';

const FILE = 'reduire-facture-energie-entreprise.html';
const html = readFileSync(FILE, 'utf8');
const SOURCE = 'landing-b2b';

test('Landing publicitaire : noindex, title, meta description, JSON-LD valides', () => {
  assert.match(html, /<meta name="robots" content="noindex, follow">/);
  assert.match(html, /<title>[^<]+<\/title>/);
  assert.match(html, /<meta name="description" content="[^"]{80,200}">/);
  const blocks = [...html.matchAll(/<script type="application\/ld\+json">([\s\S]*?)<\/script>/g)];
  assert.ok(blocks.length >= 3);
  for (const [, json] of blocks) JSON.parse(json);
  assert.ok(!/aggregateRating|"Review"/.test(html), 'pas de faux avis dans le JSON-LD');
});

test('FAQPage JSON-LD = FAQ visible', () => {
  const ld = [...html.matchAll(/<script type="application\/ld\+json">([\s\S]*?)<\/script>/g)]
    .map((m) => JSON.parse(m[1])).find((j) => j['@type'] === 'FAQPage');
  const visible = [...html.matchAll(/<button type="button" class="faq-q"[^>]*>([\s\S]*?) <span/g)].map((m) => m[1].replace(/&amp;/g, '&'));
  assert.deepEqual(ld.mainEntity.map((q) => q.name), visible);
});

test('un seul CTA : toutes les actions ouvrent le meme formulaire Tally', () => {
  const calls = [...html.matchAll(/openTallyForm\('([^']+)'\)/g)].map((m) => m[1]).filter((s) => s !== 'source');
  assert.ok(calls.length >= 4);
  assert.ok(calls.every((s) => s === SOURCE), `sources: ${calls}`);
});

test('guides liés existent, page absente du sitemap (noindex)', () => {
  for (const [, href] of html.matchAll(/href="([\w-]+\.html)"/g)) assert.ok(existsSync(href), href);
  assert.doesNotMatch(readFileSync('sitemap.xml', 'utf8'), /<loc>https:\/\/cabinetms\.fr\/reduire-facture-energie-entreprise\.html<\/loc>/);
});
