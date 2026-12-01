# Erreurs

Pièges rencontrés et leur résolution. Une ligne par erreur.
- 2026-07-29 · **Erreur :** Sources officielles citées pour des chiffres qu'elles ne contiennent pas (articles Baromètre 2022 et 2024). → **Cause :** Attribution supposée sans lecture de la page → **Solution :** vérifier chaque citation par WebFetch et rattacher à la vraie source (CRE, jechange).
- 2026-08-04 · **Erreur :** PostHog n'envoyait plus aucun événement en production. → **Cause :** CSP de vercel.json sans eu-assets.i.posthog.com en script-src (régression PR #7) → **Solution :** ajouter le host au CSP + test de régression.
- 2026-08-05 · **Erreur :** Preview Vercel inaccessible à l'agent (302 vers la connexion SSO Vercel). → **Cause :** Vercel Deployment Protection → **Solution :** vérifier en local puis sur la prod après fusion.
- 2026-08-07 · **Erreur :** Champs source et message envoyés par le site jetés en silence par Tally. → **Cause :** Le formulaire ne déclare que le champ caché ref → **Solution :** créer les champs cachés correspondants dans l'éditeur Tally.
- 2026-08-07 · **Erreur :** Cookie d'attribution écrit en JavaScript perdu au bout de 7 jours sur Safari. → **Cause :** Safari plafonne les cookies posés par document.cookie → **Solution :** poser le cookie côté edge dans middleware.js (90 jours).
- 2026-08-31 · **Erreur :** Événements Meta Lead/InitiateCheckout coupés en silence sur b2b/b2c alors que npm test passait. → **Cause :** Les pages testaient encore l'ancien format du cookie ms_consent devenu JSON → **Solution :** helper msMarketingConsent() partagé + suite de tests dédiée.
- 2026-08-31 · **Erreur :** Le main local était 20 commits derrière origin/main (la prod réelle). → **Cause :** Dépôt local non resynchronisé entre sessions → **Solution :** faire git pull --ff-only avant toute édition.
- 2026-08-31 · **Erreur :** Ouvrir une PR depuis une ancienne branche déjà squash-mergée donne un diff pollué. → **Cause :** La branche avait divergé de main après le squash → **Solution :** recréer une branche depuis origin/main et y cherry-picker le commit.
- 2026-08-31 · **Erreur :** Retirer le poids Satoshi 900 casse les 12 usages de font-weight:800. → **Cause :** Fontshare n'a pas de face 800 : le navigateur se rabat sur la 900 → **Solution :** garder 900 dans la requête de polices.
