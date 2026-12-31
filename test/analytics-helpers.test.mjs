import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readCookie, ctaLabel } from '../src/analytics-helpers.mjs';

test('readCookie lit un cookie en debut de chaine', () => {
  assert.equal(readCookie('ms_variant=B; ms_consent=accepted', 'ms_variant'), 'B');
});

test('readCookie lit un cookie en milieu de chaine', () => {
  assert.equal(readCookie('foo=1; ms_consent=accepted; bar=2', 'ms_consent'), 'accepted');
});

test('readCookie renvoie null quand le cookie est absent', () => {
  assert.equal(readCookie('foo=1; bar=2', 'ms_consent'), null);
});

test('readCookie ne confond pas un cookie avec un autre dont il est le suffixe', () => {
  assert.equal(readCookie('autre_ms_consent=refused', 'ms_consent'), null);
});

test('readCookie tolere une chaine vide', () => {
  assert.equal(readCookie('', 'ms_consent'), null);
});

test('readCookie decode la valeur', () => {
  assert.equal(readCookie('ms_consent=a%20b', 'ms_consent'), 'a b');
});

test('ctaLabel retire la fleche et les espaces autour', () => {
  assert.equal(ctaLabel('Combien ca me coute reellement →'), 'Combien ca me coute reellement');
});

test('ctaLabel laisse intact un libelle sans fleche', () => {
  assert.equal(ctaLabel('  Transmettre ma facture  '), 'Transmettre ma facture');
});

test('ctaLabel tolere une valeur vide', () => {
  assert.equal(ctaLabel(''), '');
});

import { loadGtm, updateAdConsent } from '../src/analytics-helpers.mjs';

test('loadGtm initialise dataLayer, pousse gtm.start et injecte gtm.js une seule fois', () => {
  const appended = [];
  const doc = {
    createElement: () => ({}),
    head: { appendChild: (el) => appended.push(el) }
  };
  const win = {};
  loadGtm(win, doc, 'GTM-TEST');
  loadGtm(win, doc, 'GTM-TEST');
  assert.equal(appended.length, 1);
  assert.equal(appended[0].src, 'https://www.googletagmanager.com/gtm.js?id=GTM-TEST');
  assert.equal(appended[0].async, true);
  const start = win.dataLayer.find((e) => e.event === 'gtm.js');
  assert.equal(typeof start['gtm.start'], 'number');
});

// Commandes gtag poussées dans dataLayer, dans l'ordre.
const commandes = (win) => win.dataLayer.map((e) => (e.event ? [e.event] : Array.from(e)));
const doc = { createElement: () => ({}), head: { appendChild() {} } };
const PUB = (etat) => ({ ad_storage: etat, ad_user_data: etat, ad_personalization: etat });

test('publicité refusée : consentement et Google signals coupés avant le démarrage de GTM', () => {
  const win = {};
  loadGtm(win, doc, 'GTM-TEST', false);
  assert.deepEqual(JSON.parse(JSON.stringify(commandes(win))), [
    ['consent', 'default', { analytics_storage: 'granted', ...PUB('denied') }],
    ['set', 'allow_google_signals', false],
    ['gtm.js']
  ]);
  assert.equal(Object.prototype.toString.call(win.dataLayer[0]), '[object Arguments]');
});

test('publicité acceptée : rien n’est bridé', () => {
  const win = {};
  loadGtm(win, doc, 'GTM-TEST', true);
  assert.deepEqual(commandes(win).map((c) => c[0]), ['consent', 'gtm.js']);
  assert.equal(win.dataLayer[0][2].ad_storage, 'granted');
});

test('publicité acceptée après le démarrage de GTM : mise à jour, sinon rien', () => {
  const win = {};
  updateAdConsent(win);
  assert.equal(win.dataLayer, undefined);
  loadGtm(win, doc, 'GTM-TEST', false);
  updateAdConsent(win);
  const dernieres = commandes(win).slice(-2);
  assert.deepEqual(JSON.parse(JSON.stringify(dernieres)), [['consent', 'update', PUB('granted')], ['set', 'allow_google_signals', true]]);
});
