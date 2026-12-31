(function () {
  var COOKIE_NAME = 'ms_consent';
  var COOKIE_MAX_AGE_DAYS = 390; // 13 mois — plafond recommandé par la CNIL
  // 2 : le bandeau cite Google Analytics. Un accord « audience » plus ancien est redemandé.
  var CONSENT_VERSION = 2;

  function getCookie(name) {
    var match = document.cookie.match(new RegExp('(?:^|; )' + name + '=([^;]*)'));
    return match ? decodeURIComponent(match[1]) : null;
  }

  function setCookie(name, value, days) {
    var maxAge = days * 24 * 60 * 60;
    document.cookie = name + '=' + encodeURIComponent(value) +
      '; path=/; max-age=' + maxAge + '; SameSite=Lax; Secure';
  }

  // Cookie stocké en JSON `{analytics, marketing}` — un ancien cookie au
  // format `accepted`/`refused` ne parse pas et retombe naturellement sur
  // null (= pas encore de consentement), ce qui rouvre le bandeau une fois
  // pour les visiteurs existants. C'est le comportement voulu : l'ancien
  // consentement groupait deux finalités distinctes sans les distinguer.
  function getConsent() {
    var raw = getCookie(COOKIE_NAME);
    if (!raw) return null;
    try {
      var parsed = JSON.parse(raw);
      // Un ancien refus d'audience reste valable : la nouveauté ne porte que sur elle.
      if (typeof parsed.analytics === 'boolean' && typeof parsed.marketing === 'boolean' &&
          (parsed.v === CONSENT_VERSION || !parsed.analytics)) {
        return parsed;
      }
    } catch (e) {}
    return null;
  }

  // assets/analytics.js (bundle PostHog + Pixel Meta, ~80KB) n'est plus chargé
  // statiquement sur chaque page. Le chargement pour un consentement déjà
  // accordé (visiteur qui revient) est géré par assets/analytics-loader.js,
  // exécuté au même endroit que l'ancien <script defer src="assets/
  // analytics.js"> statique (tôt dans le <head>) — pour ne pas retarder par
  // rapport à l'existant l'installation du listener cta_click et de
  // window.fbq (voir le commentaire détaillé en tête de ce fichier-là).
  // cookie-consent.js réutilise le même chargeur (window.__msLoadAnalyticsScript, exposé par
  // analytics-loader.js — toujours chargé avant, voir l'ordre des <script
  // defer> dans le HTML) pour le seul cas qui lui est propre : l'utilisateur
  // vient d'accepter via ce bandeau.
  function loadAnalyticsScript(onReady) {
    if (window.__msLoadAnalyticsScript) window.__msLoadAnalyticsScript(onReady);
  }

  // Efface les cookies dont le nom commence par un des préfixes, sur l'hôte et
  // ses domaines parents.
  function clearCookies(prefixes) {
    var parts = location.hostname.split('.');
    var domains = [null];
    for (var i = 0; i <= parts.length - 2; i++) domains.push(parts.slice(i).join('.'));
    document.cookie.split('; ').forEach(function (pair) {
      var name = pair.split('=')[0];
      if (!prefixes.some(function (p) { return name.indexOf(p) === 0; })) return;
      domains.forEach(function (d) {
        document.cookie = name + '=; expires=Thu, 01 Jan 1970 00:00:00 GMT; path=/' + (d ? '; domain=' + d : '');
      });
    });
  }

  function clearStorage(prefix) {
    ['localStorage', 'sessionStorage'].forEach(function (area) {
      // Le simple accès lève une exception si le navigateur bloque le stockage.
      try {
        Object.keys(window[area]).forEach(function (key) {
          if (key.indexOf(prefix) === 0) window[area].removeItem(key);
        });
      } catch (e) {}
    });
  }

  // Efface les traces des catégories refusées. Le préfixe `ph_` épargne
  // volontairement `__ph_opt_in_out_*` : PostHog relit cette clé à chaque envoi,
  // l'effacer ici laisserait repartir son $pageleave au rechargement.
  function clearRefused(consent) {
    if (!consent.analytics) {
      clearCookies(['_ga', 'ph_']);
      clearStorage('ph_');
    }
    if (!consent.marketing) {
      clearCookies(['_fbp', '_fbc', '_fbleid']);
      clearStorage('lastExternalReferrer'); // posé par le Pixel Meta
    }
  }

  // Coupe les traceurs déjà actifs dans la page. GTM n'a pas d'arrêt à chaud :
  // c'est le rechargement (voir setConsent) qui l'arrête.
  function stopRefused(consent) {
    if (!consent.analytics && window.posthog) window.posthog.opt_out_capturing();
    if (!consent.marketing && window.fbq) window.fbq('consent', 'revoke');
  }

  function setConsent(analytics, marketing) {
    var previous = getConsent() || {};
    var consent = { analytics: analytics, marketing: marketing, v: CONSENT_VERSION };
    setCookie(COOKIE_NAME, JSON.stringify(consent), COOKIE_MAX_AGE_DAYS);
    stopRefused(consent);
    clearRefused(consent);
    // Nouvel accord : lève l'opt-out laissé par un retrait, sinon PostHog resterait muet.
    if (analytics) clearStorage('__ph_opt_in_out_');

    // Un retrait recharge la page, qui repart avec les seules catégories encore
    // acceptées (pas de boucle : rien n'est retiré au chargement). `gtm.js`
    // couvre le retrait déjà fait dans un autre onglet.
    var gtmRunning = window.dataLayer && window.dataLayer.some(function (e) { return e.event === 'gtm.js'; });
    if ((previous.analytics && !analytics) || (previous.marketing && !marketing) || (gtmRunning && !analytics)) {
      location.reload();
      return;
    }

    if (analytics || marketing) {
      // Acceptation explicite juste maintenant : on charge tout de suite (le
      // rendu initial est déjà loin derrière, pas de raison de temporiser).
      loadAnalyticsScript(function () {
        if (window.msInitAnalytics) window.msInitAnalytics(consent);
      });
    } else if (window.msInitAnalytics) {
      // Rien à activer, mais si le bundle était déjà chargé (consentement
      // précédent), on relaie quand même l'info par cohérence.
      window.msInitAnalytics(consent);
    }
  }

  function injectStyles() {
    if (document.getElementById('ms-cookie-style')) return;
    var style = document.createElement('style');
    style.id = 'ms-cookie-style';
    style.textContent =
      '#ms-cookie-banner{position:fixed;left:0;right:0;bottom:0;z-index:9999;' +
      'background:#07131a;color:#f5f0e8;padding:1.3rem 5vw;display:flex;' +
      'flex-wrap:wrap;align-items:center;justify-content:space-between;gap:1.2rem;' +
      'font-family:"Satoshi",sans-serif;box-shadow:0 -4px 24px rgba(0,0,0,.3);' +
      'border-top:1px solid rgba(94,207,220,.18)}' +
      '#ms-cookie-banner p{margin:0;font-size:.85rem;line-height:1.6;max-width:640px;color:#8aacb4}' +
      '#ms-cookie-banner p a{color:#2bb5c8;text-decoration:underline}' +
      '#ms-cookie-actions{display:flex;flex-wrap:wrap;gap:.7rem;flex-shrink:0}' +
      '#ms-cookie-actions button{font-family:"Satoshi",sans-serif;font-weight:700;font-size:.74rem;' +
      'letter-spacing:.06em;text-transform:uppercase;padding:.65rem 1.3rem;border-radius:2px;cursor:pointer;' +
      'border:1.5px solid #4cde80;background:transparent;color:#f5f0e8;transition:background .2s,color .2s}' +
      // Refuser et accepter : même taille, même couleur (CNIL, refuser aussi simple qu'accepter).
      '#ms-cookie-actions button.choice{background:#4cde80;color:#07131a;min-width:10rem}' +
      '#ms-cookie-actions button:hover{opacity:.85}' +
      '#ms-cookie-actions button:focus-visible{outline:3px solid #2bb5c8;outline-offset:3px}' +
      '#ms-cookie-prefs-intro{margin:0 0 .7rem;font-size:.85rem;line-height:1.6;color:#8aacb4}' +
      '.ms-cookie-row{display:flex;align-items:flex-start;gap:.6rem;margin:0 0 .6rem;font-size:.85rem;' +
      'line-height:1.5;color:#f5f0e8;cursor:pointer}' +
      '.ms-cookie-row input{margin-top:.2rem;flex-shrink:0;accent-color:#4cde80}' +
      '@media(max-width:640px){#ms-cookie-banner{flex-direction:column;align-items:stretch;text-align:left}' +
      '#ms-cookie-actions button.choice{flex:1;min-width:0}' +
      '#ms-cookie-actions button.manage{flex-basis:100%}}';
    document.head.appendChild(style);
  }

  function hideBanner() {
    var el = document.getElementById('ms-cookie-banner');
    if (el) el.remove();
  }

  function bindMainView(banner) {
    banner.innerHTML =
      '<p>Nous utilisons des cookies de mesure d’audience et de suivi publicitaire (PostHog, Google Analytics, Meta) ' +
      'pour comprendre l’usage du site et mesurer nos campagnes. Ils ne sont déposés qu’avec votre accord. Voir notre ' +
      '<a href="politique-confidentialite.html">politique de confidentialité</a>.</p>' +
      '<div id="ms-cookie-actions">' +
      '<button type="button" class="choice" id="ms-cookie-reject">Tout refuser</button>' +
      '<button type="button" class="choice" id="ms-cookie-accept">Accepter</button>' +
      '<button type="button" class="manage" id="ms-cookie-manage">Gérer</button>' +
      '</div>';

    document.getElementById('ms-cookie-accept').addEventListener('click', function () {
      setConsent(true, true);
      hideBanner();
    });
    document.getElementById('ms-cookie-reject').addEventListener('click', function () {
      setConsent(false, false);
      hideBanner();
    });
    document.getElementById('ms-cookie-manage').addEventListener('click', function () {
      bindPreferencesView(banner);
    });
  }

  function bindPreferencesView(banner) {
    var current = getConsent() || { analytics: false, marketing: false };
    banner.innerHTML =
      '<div>' +
      '<p id="ms-cookie-prefs-intro">Choisissez les cookies que vous acceptez. Les cookies techniques, ' +
      'nécessaires au fonctionnement du site, sont toujours actifs. Voir notre ' +
      '<a href="politique-confidentialite.html">politique de confidentialité</a>.</p>' +
      '<label class="ms-cookie-row"><input type="checkbox" id="ms-cookie-cat-analytics"' +
      (current.analytics ? ' checked' : '') + '><span><strong>Mesure d’audience</strong> — PostHog et Google Analytics, pour comprendre ' +
      'l’usage du site.</span></label>' +
      '<label class="ms-cookie-row"><input type="checkbox" id="ms-cookie-cat-marketing"' +
      (current.marketing ? ' checked' : '') + '><span><strong>Publicité</strong> — Pixel Meta, pour mesurer nos ' +
      'campagnes Facebook/Instagram.</span></label>' +
      '</div>' +
      '<div id="ms-cookie-actions">' +
      '<button type="button" class="manage" id="ms-cookie-save">Enregistrer mes choix</button>' +
      '<button type="button" class="choice" id="ms-cookie-accept-all">Tout accepter</button>' +
      '</div>';

    document.getElementById('ms-cookie-save').addEventListener('click', function () {
      var analytics = document.getElementById('ms-cookie-cat-analytics').checked;
      var marketing = document.getElementById('ms-cookie-cat-marketing').checked;
      setConsent(analytics, marketing);
      hideBanner();
    });
    document.getElementById('ms-cookie-accept-all').addEventListener('click', function () {
      setConsent(true, true);
      hideBanner();
    });
  }

  function showBanner() {
    hideBanner();
    injectStyles();
    var banner = document.createElement('div');
    banner.id = 'ms-cookie-banner';
    banner.setAttribute('role', 'dialog');
    banner.setAttribute('aria-label', 'Gestion des cookies');
    document.body.appendChild(banner);
    bindMainView(banner);
  }

  // Exposé pour le lien "Gérer les cookies" du footer — permet de revenir
  // sur son choix aussi facilement qu'on l'a donné (exigence CNIL).
  window.msOpenCookieBanner = showBanner;

  // Le chargement du bundle pour un consentement déjà accordé est géré par
  // assets/analytics-loader.js (voir plus haut) : il ne reste ici qu'à
  // décider si le bandeau doit s'afficher — jamais si un consentement existe
  // déjà, quel qu'il soit (y compris un refus explicite).
  var stored = getConsent();
  // Rattrape les traces réécrites au déchargement, ou laissées par un ancien retrait.
  if (stored) clearRefused(stored);
  if (!stored) {
    if (document.readyState === 'loading') {
      document.addEventListener('DOMContentLoaded', showBanner);
    } else {
      showBanner();
    }
  }
})();
