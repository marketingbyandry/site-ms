# Mémoire du projet

## Interdits et règles
- Ne plus écrire de tirets cadratins ni « véritable/véritablement » dans les textes du site : tics d'écriture IA à bannir.
- Ne pas toucher au délai d'apparition du titre du hero ni à l'ordre du <head> (GTM avant meta charset) : choix volontaires d'Antoine.
- Photos du site : jamais de visage de tiers identifiable ni de marque ou texte lisible ; relire soi-même chaque image livrée, pas seulement le rapport des agents.
- Livrer un spec ou un plan par son lien GitHub (fichier ou PR), jamais par un chemin local
- Ne fusionner une PR que sur demande explicite d'Antoine (« merge pr ») ; sinon la laisser ouverte et lui remettre la commande.

## Décisions en vigueur
- [001](docs/decisions/001-contenus-ugc-avatar-toujours-publies-et-signes-dep.md) Contenus UGC-avatar toujours publiés et signés depuis la page M&S Strategy, jamais présentés comme un tiers indépendant.
- [002](docs/decisions/002-barometre-electricite-automatise-par-github-action.md) Baromètre électricité automatisé par GitHub Actions mensuel + PR, pas par Vercel Cron.
- [003](docs/decisions/003-alleger-posthog-227-ko-plus-tard-via-le-point-d-en.md) Alléger PostHog (227 Ko) plus tard via le point d'entrée slim de posthog-js, pas maintenant
- [004](docs/decisions/004-m-s-est-remunere-par-commission-fournisseur-jamais.md) M&S est rémunéré par commission fournisseur, jamais par honoraires client : ne pas utiliser l'argument des honoraires.
- [005](docs/decisions/005-le-vocabulaire-cabinet-d-expertise-passe-devant-co.md) Le vocabulaire « cabinet d'expertise » passe devant « courtier », qui reste présent et n'est jamais supprimé.
- [006](docs/decisions/006-attribution-commerciale-repli-sur-le-slug-ag-antoi.md) Attribution commerciale : repli sur le slug « ag » (Antoine) dans Tally uniquement, jamais dans PostHog.
- [007](docs/decisions/007-reddit-n-est-pas-un-canal-actif-pour-m-s-veille-op.md) Reddit n'est pas un canal actif pour M&S : veille opportuniste seulement, sans lien promo.
- [008](docs/decisions/008-bandeau-cookies-refuser-en-lien-texte-dans-le-para.md) Bandeau cookies : « Refuser » en lien texte dans le paragraphe, à la même taille que ce texte, toujours dans le même bandeau.
- [009](docs/decisions/009-cold-e-mail-envoi-via-brevo-api-30-a-50-envois-par.md) Cold e-mail : envoi via Brevo API, 30 à 50 envois par jour plafonnés à 50, lot validé à la main chaque jour avant envoi.
- [010](docs/decisions/010-pas-de-scraping-linkedin-d-e-mails-nominatifs-sour.md) Pas de scraping LinkedIn d'e-mails nominatifs : sources publiques légales seulement (API recherche-entreprises).
- [011](docs/decisions/011-taux-de-tva-a-afficher-sur-la-page-tva-20-pas-5-5.md) Taux de TVA à afficher sur la page TVA : 20 %, pas 5,5 %.

## Pièges
- Sources officielles citées pour des chiffres qu'elles ne contiennent pas (articles Baromètre 2022 et 2024).
- PostHog n'envoyait plus aucun événement en production.
- Preview Vercel inaccessible à l'agent (302 vers la connexion SSO Vercel).
- Champs source et message envoyés par le site jetés en silence par Tally.
- Cookie d'attribution écrit en JavaScript perdu au bout de 7 jours sur Safari.
- Événements Meta Lead/InitiateCheckout coupés en silence sur b2b/b2c alors que npm test passait.
- Le main local était 20 commits derrière origin/main (la prod réelle).
- Ouvrir une PR depuis une ancienne branche déjà squash-mergée donne un diff pollué.
- Retirer le poids Satoshi 900 casse les 12 usages de font-weight:800.

## Derniers résultats
- 0 impression sur « courtier en énergie » ; b2b.html en position 29
- 63 pages vues et 13 visiteurs sur le site depuis le 15/10 ; 0 clic camp=soc-*
<!-- memoire-projet:hash=6f95bd66 -->
