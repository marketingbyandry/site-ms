# Audit conversion et SEO : pages d'entrée de cabinetms.fr

Date : 1er décembre 2026. Périmètre : `index.html`, `b2b.html`, `b2c.html`, `ms-strategy-calculateur.html`, `comment-ca-marche.html`, `ms-strategy-landing-2.html` (noindex, page de campagne).
Méthode : `npm run audit` (outil du dépôt), extraction des balises (title, description, H1, JSON-LD, liens `tel:`, champs de formulaire, CTA), vérification des liens internes. Pas de données de classement (aucun outil SEO connecté) ni de recherche concurrentielle dans ce passage.

## Synthèse

La base est saine : un seul H1 par page, canonical présents, aucun lien interne cassé, toutes les images ont `alt` et des dimensions, les numéros de téléphone du bandeau contact sont cliquables. Les trois freins à la conversion :

1. **Le formulaire est un Tally externe** (`openTallyForm`). Sa friction (nombre de champs, champs obligatoires, envoi de facture) ne se mesure pas depuis le dépôt. Le texte des pages b2b et b2c annonçait « remplissez le formulaire ci-contre » alors qu'il n'y a qu'un bouton.
2. **L'accueil empile 7 CTA différents** (étude gratuite, découvrir les offres, calculateur, candidater, deux CTA de bifurcation pro/particulier). Le visiteur doit choisir avant d'agir.
3. **Le numéro et l'e-mail du bloc « Étude gratuite »** de b2b et b2c étaient du texte simple, donc non cliquables sur mobile, au moment exact où le visiteur hésite.

## Grille conversion

| Critère | Accueil | B2B | B2C | Calculateur | Comment ça marche | Landing 2 |
|---|---|---|---|---|---|---|
| Un seul appel à l'action par écran | ⚠️ 7 CTA distincts | ✅ « Étude gratuite » | ✅ « Étude gratuite » | ✅ 2 (facture + appel) | ✅ | ✅ |
| Preuve (ancienneté, SIREN, chiffrage) | ✅ depuis 2012, SIREN | ✅ | ✅ | ✅ calcul chiffré | ✅ | ⚠️ à vérifier visuellement |
| Friction du formulaire | — (renvoie vers b2b/b2c) | ⚠️ Tally, non mesurable | ⚠️ Tally, non mesurable | ✅ 7 champs de simulation, sans coordonnées | — | ⚠️ Tally |
| Numéro cliquable sur mobile | ✅ | ⚠️ bloc upload : corrigé | ⚠️ bloc upload : corrigé | ✅ | ✅ | ✅ (format international) |
| Accessibilité du formulaire | — | ✅ | ✅ | ❌ 4 labels sans `for`, 2 selects et le curseur sans nom : corrigé | — | — |

## Problèmes on-page

| Page | Problème | Gravité | Correctif |
|---|---|---|---|
| index.html | Title de 90 caractères, coupé dans Google | Moyenne | **Proposé** (positionnement, page déjà classée) : « Courtier en énergie indépendant depuis 2012 · M&S Strategy » (57 car.) |
| index.html | H1 de 120 caractères, trois idées empilées | Moyenne | **Proposé** : garder « Cabinet d'expertise en négociation d'énergie » en H1, le reste en sous-titre |
| index.html | Description 163 car. | Basse | **Appliqué** : 153 car., même promesse |
| b2b.html | Description 162 car. | Basse | **Appliqué** : 154 car., « résultat sous 24h » conservé |
| b2c.html | Description 165 car., title 72 car. | Basse | Description **appliquée** (155 car.) ; title **proposé** : « Courtier en énergie pour particuliers · M&S Strategy » |
| b2c.html | Pas de données structurées `Service` (b2b en a une) | Moyenne | **Appliqué** : `Service` + `PeopleAudience`, rattaché à `#organization` |
| calculateur, comment-ca-marche | Pas de balises Open Graph : partage social sans aperçu | Basse | **Appliqué** : og:title/description/url/image reprenant les valeurs existantes |
| calculateur | « MWH » au lieu de « MWh » | Basse | **Appliqué** |
| landing-2 | Pas de canonical ni d'og | — | Normal : page noindex de campagne, rien à faire |

## Checklist technique

| Contrôle | Statut | Détail |
|---|---|---|
| Liens internes des 6 pages | ✅ | Aucun lien `.html` vers un fichier absent |
| Canonical | ✅ | Présent partout sauf landing-2 (noindex) |
| JSON-LD | ✅ | Accueil : `ProfessionalService` avec `@id` ; b2b : `Service` ; b2c : ajouté |
| Images | ✅ | `alt` et `width` partout |
| HTTPS / contenu mixte | ✅ | Aucune ressource `http://` relevée |
| Titles trop longs ailleurs sur le site | ⚠️ | ~40 pages articles et villes signalées par `npm run audit` : hors périmètre, à traiter avec le backlog SEO |

## Proposé, non appliqué (décision d'Antoine)

1. **Hiérarchie des CTA de l'accueil** : un CTA principal au-dessus de la ligne de flottaison (« Obtenir mon étude gratuite »), le calculateur et « Candidater » relégués plus bas. Touche au parcours commercial.
2. **Title et H1 de l'accueil**, title de b2c (voir tableau). Touche au positionnement d'une page classée.
3. **Formulaire Tally** : réduire au strict minimum (nom, téléphone, facture), rendre la facture facultative avec rappel téléphonique. À vérifier dans Tally, pas dans le dépôt.
4. **Preuve chiffrée** : un chiffre d'économies moyen ou un témoignage client près du CTA b2b. Nécessite des données réelles : ne rien inventer.
5. **Délai « sous 24h »** : promesse commerciale répétée partout, pilotée par `data/site.json`. Non modifiée.

## Non traité, volontairement

- Suivi analytique (`openTallyForm`, `/api/capi-lead`, attributs de suivi) : interdit dans ce lot et en cours dans la PR #122.
- Page TVA : la consigne demandait 5,5 % ; la règle officielle est 20 % sur tout depuis le 1er août 2025 (BOFiP BOI-RES-TVA-000209-20250605 ; ACTU-2025-00057, loi n° 2025-127, art. 20). La PR #123 corrige déjà la page à 20 %.
