// Helpers purs de la couche analytics : ni DOM, ni PostHog, pour rester
// testables sous `node --test`. Le cablage vit dans src/analytics.js.

// Echappe les caracteres speciaux d'une regex — le nom de cookie est du code
// appelant, pas de la saisie utilisateur, mais autant ne pas construire une
// regex fragile.
function escapeForRegExp(value) {
  return value.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
}

/**
 * Lit la valeur d'un cookie dans une chaine au format `document.cookie`.
 * Renvoie null si le cookie est absent.
 */
export function readCookie(cookieString, name) {
  const match = (cookieString || '').match(
    new RegExp('(?:^|; )' + escapeForRegExp(name) + '=([^;]*)')
  );
  return match ? decodeURIComponent(match[1]) : null;
}

/**
 * Libelle lisible d'un CTA : le texte du lien, debarrasse de ses fleches.
 */
export function ctaLabel(text) {
  return (text || '').replace(/[→➔]/g, '').trim();
}

// Forme attendue par Google : l'objet `arguments` lui-même, pas un tableau.
function gtag(win) {
  return function () { win.dataLayer.push(arguments); };
}

const gtmStarted = (win) => !!win.dataLayer && win.dataLayer.some((e) => e.event === 'gtm.js');

const adConsent = (granted) => {
  const state = granted ? 'granted' : 'denied';
  return { ad_storage: state, ad_user_data: state, ad_personalization: state };
};

/**
 * Charge Google Tag Manager (appelé seulement après consentement à la mesure
 * d'audience). Idempotent : dataLayer et gtm.js ne sont créés qu'une fois.
 * Sans accord publicitaire, le consentement publicitaire et Google signals sont
 * coupés avant le démarrage.
 */
export function loadGtm(win, doc, id, ads) {
  if (gtmStarted(win)) return;
  win.dataLayer = win.dataLayer || [];
  gtag(win)('consent', 'default', { analytics_storage: 'granted', ...adConsent(ads) });
  if (!ads) gtag(win)('set', 'allow_google_signals', false);
  win.dataLayer.push({ 'gtm.start': Date.now(), event: 'gtm.js' });
  const script = doc.createElement('script');
  script.async = true;
  script.src = 'https://www.googletagmanager.com/gtm.js?id=' + id;
  doc.head.appendChild(script);
}

/** Accord publicitaire donné alors que GTM tourne déjà. */
export function updateAdConsent(win) {
  if (!gtmStarted(win)) return;
  gtag(win)('consent', 'update', adConsent(true));
  gtag(win)('set', 'allow_google_signals', true);
}
