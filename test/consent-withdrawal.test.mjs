import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import vm from 'node:vm';

// Retrait du consentement : PostHog et le Pixel Meta doivent s'arrêter et
// leurs traces disparaître, catégorie par catégorie (assets/cookie-consent.js).
const SOURCE = readFileSync('assets/cookie-consent.js', 'utf8');
const OPT_OUT_KEY = '__ph_opt_in_out_phc_x';
const TRACKERS = { ph_phc_x_posthog: '1', _fbp: 'fb.1', _fbc: 'fb.2', _fbleid: 'l', _ga: 'GA1', ms_ref: 'ab' };

function storage(entries) {
  const s = { ...entries };
  Object.defineProperty(s, 'removeItem', { value: (k) => { delete s[k]; } });
  Object.defineProperty(s, 'setItem', { value: (k, v) => { s[k] = v; } });
  return s;
}

function page({ consent, trackers = true, optedOut = false, gtm = false, blockedStorage = false }) {
  const jar = { ...TRACKERS };
  if (consent) jar.ms_consent = encodeURIComponent(JSON.stringify(consent));
  const log = [];
  const handlers = {};
  const inputs = {};
  const element = (id) => ({
    addEventListener: (_, fn) => { handlers[id] = fn; },
    get checked() { return inputs[id]; },
    remove() {}
  });
  const document = {
    readyState: 'complete',
    get cookie() { return Object.entries(jar).map(([k, v]) => `${k}=${v}`).join('; '); },
    set cookie(v) {
      const [name, value] = v.split(';')[0].split('=');
      if (!/expires=Thu, 01 Jan 1970/.test(v)) jar[name] = value;
      // Comme un navigateur : seul le domaine d'origine du cookie l'efface.
      else if (/domain=\.?cabinetms\.fr/.test(v)) delete jar[name];
    },
    getElementById: (id) => (id === 'ms-cookie-banner' ? null : element(id)),
    createElement: () => ({ setAttribute() {}, set innerHTML(v) {} }),
    body: { appendChild() {} },
    head: { appendChild() {} }
  };
  const localStorage = storage({ ph_phc_x_posthog: '{}', lastExternalReferrer: 'x', autre: '1', ...(optedOut && { [OPT_OUT_KEY]: '0' }) });
  const sessionStorage = storage({ ph_phc_x_window_id: 'w' });
  const window = {
    __msLoadAnalyticsScript: () => log.push('load'),
    ...(gtm && { dataLayer: [{ event: 'gtm.js' }] }),
    ...(trackers && {
      posthog: { opt_out_capturing: () => { log.push('posthog opt-out'); localStorage.setItem(OPT_OUT_KEY, '0'); } },
      fbq: (...args) => log.push('fbq ' + args.join(' '))
    })
  };
  if (blockedStorage) {
    const denied = { get() { throw new Error('SecurityError'); } };
    Object.defineProperty(window, 'localStorage', denied);
    Object.defineProperty(window, 'sessionStorage', denied);
  } else Object.assign(window, { localStorage, sessionStorage });
  const ctx = vm.createContext({
    window, document, location: { hostname: 'www.cabinetms.fr', reload: () => log.push('reload') }
  });
  vm.runInContext(SOURCE, ctx);
  return {
    jar, log, localStorage, sessionStorage,
    reject() { window.msOpenCookieBanner(); handlers['ms-cookie-reject'](); },
    save(analytics, marketing) {
      window.msOpenCookieBanner();
      handlers['ms-cookie-manage']();
      inputs['ms-cookie-cat-analytics'] = analytics;
      inputs['ms-cookie-cat-marketing'] = marketing;
      handlers['ms-cookie-save']();
    }
  };
}

const ALL = { analytics: true, marketing: true, v: 2 };

test('tout refuser : PostHog et Pixel coupés avant un unique rechargement, traces effacées', () => {
  const p = page({ consent: ALL });
  p.reject();
  assert.deepEqual(p.log, ['posthog opt-out', 'fbq consent revoke', 'reload']);
  assert.deepEqual(Object.keys(p.jar).sort(), ['ms_consent', 'ms_ref']);
  assert.deepEqual(Object.keys(p.sessionStorage), []);
  // La clé d'opt-out reste : sans elle PostHog enverrait son $pageleave au rechargement.
  assert.deepEqual(Object.keys(p.localStorage).sort(), [OPT_OUT_KEY, 'autre']);
});

test("retrait de la mesure d'audience seule : le Pixel Meta n'est pas touché", () => {
  const p = page({ consent: ALL });
  p.save(false, true);
  assert.deepEqual(p.log, ['posthog opt-out', 'reload']);
  assert.deepEqual(Object.keys(p.jar).sort(), ['_fbc', '_fbleid', '_fbp', 'ms_consent', 'ms_ref']);
});

test("retrait de la publicité seule : la mesure d'audience n'est pas touchée", () => {
  const p = page({ consent: ALL });
  p.save(true, false);
  assert.deepEqual(p.log, ['fbq consent revoke', 'reload']);
  assert.deepEqual(Object.keys(p.jar).sort(), ['_ga', 'ms_consent', 'ms_ref', 'ph_phc_x_posthog']);
  assert.ok('ph_phc_x_posthog' in p.localStorage);
  assert.ok(!('lastExternalReferrer' in p.localStorage));
});

test('retrait pendant le téléchargement du bundle : rechargement même sans traceur déjà actif', () => {
  const p = page({ consent: ALL, trackers: false });
  p.log.length = 0;
  p.reject();
  assert.deepEqual(p.log, ['reload']);
});

test('premier refus, sans accord préalable : pas de rechargement', () => {
  const p = page({ consent: null, trackers: false });
  p.reject();
  assert.deepEqual(p.log, []);
});

test('visiteur ayant déjà refusé : les traces restantes sont effacées au chargement, sans rechargement', () => {
  const p = page({ consent: { analytics: false, marketing: false }, trackers: false });
  assert.deepEqual(p.log, []);
  assert.deepEqual(Object.keys(p.jar).sort(), ['ms_consent', 'ms_ref']);
});

test("nouvel accord après un retrait : l'opt-out PostHog est levé", () => {
  const p = page({ consent: { analytics: false, marketing: false }, trackers: false, optedOut: true });
  assert.ok(OPT_OUT_KEY in p.localStorage);
  p.save(true, false);
  assert.ok(!(OPT_OUT_KEY in p.localStorage));
  assert.deepEqual(p.log, ['load']);
});

test("audience réacceptée en retirant la publicité : l'opt-out PostHog est levé malgré le rechargement", () => {
  const p = page({ consent: { analytics: false, marketing: true }, trackers: false, optedOut: true });
  p.save(true, false);
  assert.ok(!(OPT_OUT_KEY in p.localStorage));
  assert.deepEqual(p.log, ['reload']);
});

test('audience déjà retirée dans un autre onglet : un nouveau refus arrête GTM encore actif ici', () => {
  const p = page({ consent: { analytics: false, marketing: false }, trackers: false, gtm: true });
  p.reject();
  assert.deepEqual(p.log, ['reload']);
});

test('stockage bloqué par le navigateur : le retrait aboutit quand même', () => {
  const p = page({ consent: ALL, blockedStorage: true });
  p.reject();
  assert.equal(p.log.at(-1), 'reload');
  assert.deepEqual(Object.keys(p.jar).sort(), ['ms_consent', 'ms_ref']);
});

// Version du consentement : un accord antérieur à l'ajout de Google Analytics est redemandé.
function visite(consent) {
  const jar = consent ? { ms_consent: encodeURIComponent(JSON.stringify(consent)) } : {};
  let banner = null;
  const handlers = {};
  const document = {
    readyState: 'complete',
    get cookie() { return Object.entries(jar).map(([k, v]) => `${k}=${v}`).join('; '); },
    set cookie(v) { const [name, value] = v.split(';')[0].split('='); jar[name] = value; },
    getElementById: (id) => (id === 'ms-cookie-banner' || id === 'ms-cookie-style' ? null
      : { addEventListener: (_, fn) => { handlers[id] = fn; }, remove() {} }),
    createElement: (tag) => ({ tag, setAttribute() {}, set innerHTML(v) { this.html = v; }, get innerHTML() { return this.html; } }),
    body: { appendChild: (el) => { banner = el; } },
    head: { appendChild: (el) => { document.style = el.textContent; } }
  };
  const window = {};
  vm.runInContext(SOURCE, vm.createContext({ window, document, location: { hostname: 'cabinetms.fr', reload() {} } }));
  return { banner: () => banner, jar, handlers, document, window };
}

for (const [nom, consent, redemande] of [
  ['ancien accord aux deux', { analytics: true, marketing: true }, true],
  ['ancien accord audience seule', { analytics: true, marketing: false }, true],
  ['ancien refus', { analytics: false, marketing: false }, false],
  ['ancien refus d’audience, publicité acceptée', { analytics: false, marketing: true }, false],
  ['accord actuel', { analytics: true, marketing: true, v: 2 }, false]
]) {
  test(`${nom} : bandeau ${redemande ? 'réaffiché' : 'non réaffiché'}`, () => {
    assert.equal(visite(consent).banner() !== null, redemande);
  });
}

test('la nouvelle réponse est versionnée : elle n’est plus redemandée ensuite', () => {
  const p = visite({ analytics: true, marketing: true });
  p.handlers['ms-cookie-accept']();
  assert.equal(JSON.parse(decodeURIComponent(p.jar.ms_consent)).v, 2);
});

test('« Tout refuser » est un bouton au même niveau et au même format qu’« Accepter »', () => {
  const p = visite(null);
  const actions = p.banner().innerHTML.split('<div id="ms-cookie-actions">')[1];
  assert.match(actions, /<button type="button" class="choice" id="ms-cookie-reject">Tout refuser<\/button>/);
  assert.match(actions, /<button type="button" class="choice" id="ms-cookie-accept">Accepter<\/button>/);
  assert.doesNotMatch(p.document.style, /button\.(accept|reject)\{/);
  assert.match(p.document.style, /#ms-cookie-actions button\.choice\{[^}]*background:#4cde80/);
  assert.match(p.document.style, /#ms-cookie-actions button:focus-visible\{[^}]*outline:/);
});
