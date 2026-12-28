# A1c — Baseline Combe, carte alpine (28 décembre)

**Lecture seule.** Base exacte [87372ff](https://github.com/FabienROSIER/Duskvarn/commit/87372ff285344d46d47059f8c050298f561aaa41), plan A1 [d4f5d498](https://github.com/FabienROSIER/Duskvarn/commit/d4f5d498aec5d82a5b3be1a36baf0c20dfd1d828) et T1c/H1 du master approuvé e2616a4. Aucun code fonctionnel, asset, format de stockage ni branche produit changé. Build Vite réel identifié (VITE_DUSKVARN_IDENTIFIED_LAB=1, mode duskvarn-union-candidate) effectué avec succès.

## Baseline causale native (réellement exécutée)
Les fixtures existantes actualMassifDockGate et actualRepairRamp (historique Dent natif, cascade durable Massif, rig CPU canonique + GLB réels, 25 pas maritimes et vrai accostage par ticket/CAS, vraie marche/échauffement et récolte de 3 bois de la Combe jusqu'à la rampe) fournissent l'état, pas des coordonnées ou stocks injectés. L'entrée historique est une fixture, non une partie entière depuis le rivage. Appel pur alpineJournal, octets saveIdentifiedExpedition égaux avant/après; fermeture réelle réussie des deux propriétaires. Pas de nouveau débit ni découverte par carte.

| Mesure graine 42 | Avant débarquement | Après Combe, rampe réelle |
|---|---|---|
| Découverte native | seen=false | seen=true |
| Position joueur x,z | 170.2045,-145.6025 | 133.998,-266.1781 |
| Cap natif converti mapAzimuth | 357.84° (N) | 180° (S) |
| Canot réel x,z | même position joueur | 170,-145 (berth) |
| Carte | joueur « Ton canot », 0 contour, 1 seul repère | 1 contour, 7 repères : joueur, quai, 3 abris, Combe, chantier |
| viewBox | 77×40 | 277×298 |
| Écart quai/canot | - | 15 m exact, quai terrestre visible (252,-72) vs berth réel absent (252,-57) |

**Défaut causal :** joueur de rampe projeté (215.998,-178.178), chantier (215.998,-177.723), seulement **0,455 unité carte** d'écart vertical. Les deux points de rayons 2,6 et 1,6 s'écrasent; leurs labels déportés par le même (+3,-2) partagent quasiment tout leur emplacement. Abri 3 (247,-78) et Mouillage (252,-72) séparés seulement de 7,81 unités; labels longs, identiques « Abri du Massif ». Absence de chevron de cap, de symbole de canot moored, de légende sélectionnable et de focus stable. CSS text 7px en unités SVG; à hauteur max 230 et viewBox 298, taille glyphique théorique ≤5,4 px sans redimensionnement navigateur. En vrai Chromium mobile, les bounding boxes de texte mesurent 15 px de haut à terre (autosizing), mais les repères seulement 2,47–4,01 px et les labels se recouvrent. Le verdict de recouvrement ne repose pas sur l'hypothèse typographique. Ce ne sont pas des artefacts de coordonnées fabriquées. Avant découverte, garde existante correcte : aucun contour ni quai prématuré, joueur/canot déjà fusionnés. Conserver cette propriété.

## Mise en œuvre future exclusivement selon A1c
- alpine-journal.ts projection pure issue de presentationNativeMassif/Dent (player.a, boat, site.dock.land, site.shelters, guards seen, massifCamp.nodes, massifChantier/ramp.inner). atlasPoint canonique x=82+x y=88+z, mapAzimuth/mapRange du carnet (échelle 1). Ancres physiques séparées des badges déportés; bateau réel distinct du quai quand amarré et révélé, embarqué superposé sans doublon. Garder repères déjà autorisés; ne rien découvrir par consultation.
- alpine-app.ts drawAlpineJournal : séparer renderer carte **alpine** du renderer ordinaire/atlas partagé. Réutiliser syntaxe carte-ui.ts: badges numériques, offsets et traits leader, symbole du cap, nord, échelle et légende externe; rendre sélection de repère explicite sans couleur seule, nom distinct abri (numéro), distance/cap. Pas de nouvelle route, moteur ou modèle. Le cas densément superposé exige espacement effectif des badges mesuré, pas seulement offsets fixes; ancre vraie immuable.
- identified-alpine-app.ts:104 redessine tout le SVG chaque RAF alors que journalOpen bloque step: limiter rebuild aux données/viewport modifiées, préserver choix et focus. Déjà gate input:157/162 journal accepte gestes contenus et fermeture/Escape; intégrer interaction de légende strictement dans journal (pointer, clavier focus, tap), pas de fuite au dispatcher native ou mouvement, pas d'activation terrain. Ne pas toucher propriétaire, stockage, RAF ou logique de reprise. Les mêmes contrôles historiques doivent rester en état de fonctionnement.
- CSS alpine-chart max-height 230 + .alpine-craft scroll, portrait/paysage petite taille/grands caractères : badges lisibles, listes compactes, défilement local accessible, cible 44px pour sélection et fermeture. Pas de changement chart ordinaire. 

## Diagnostic navigateur séparé
tests/a1c-baseline.spec.ts : deux vrais états précédents clos et reseedés en DB isolées, vraie reprise identifiée par titre/MAIN compilé et vraie frame Massif; ouverture Carnet, mesures bbox texte/points, chevauchement et taille/clipping, portrait 320×568/480 + paysage 844×390, screenshots et JSON, mesure de remplacement du DOM, vérification physique des deux paires exactes sans écriture à consultation. Aucun test ne transforme le défaut existant en assertion verte de réception A1c. Chromium local non exécutable (wrapper /usr/bin/chromium, vrai binaire absent); workflow dédié public isolé lance Chromium sur runner cloud. Le workflow a depuis terminé **2/2 observations réelles**, voir résultats ci-dessous.

T1c futur doit prouver sélection tactile/clavier et focus stable, 3 abris et cap, vrai canot, protection du non-découvert, aucune mutation de découverte/stock/pose/révision, retour au canot par entrée normale; adapter test sur base A0 stabilisée. Ajouter rotation, zoom navigateur/grands caractères, et non-régression carte Goulet/passes/câble. H1 humain non démontré : « Où es-tu, quel abri, comment retournes-tu au canot ? ». État courant = inventaire et preuves RED de lisibilité native; pas de correction.

## Résultats observés — Chromium réel et IDB isolées
[Run 52269932548](https://github.com/FabienROSIER/Duskvarn/actions/runs/52269932548) exact f2b693e, conclusion success, **2/2 diagnostics en 35,1 s**, six captures PNG et deux JSON dans [artifact 18038438781](https://github.com/FabienROSIER/Duskvarn/actions/runs/52269932548/artifacts/18038438781) SHA-256 a400b56ac56a32fb3edcc3a3febf70efbb0dc96e24b301b74354590ffb9c6ded (expire 4 janvier). Les captures ont été produites, mesures tirées du log Chromium; pas d'inspection visuelle manuelle de l'archive. Tests vérifient les deux paires IDB inchangées après consultation, pas la complétude future T1c.

| viewport | Chart mer / texte hors SVG | Chart terre / chevauchements effectivement mesurés | Défilement panneau terre |
|---|---|---|---|
| 320×568 | 286×148,56; « Ton canot » déborde haut de 15,86px, bbox texte 213×74 | 286×230; Toi/Ancien chantier, Mouillage/Abri du Massif | 432/432 |
| 320×480 | même débordement | mêmes deux paires | 418/344 |
| 844×390 | 422×219,22; « Ton canot » déborde haut de 24,20px, bbox 317×110 | 422×230; mêmes deux paires | 400/254 |

Tous les viewports : 0 contrôle de sélection; nœud SVG remplacé alors qu'aucune action pendant 200 ms (replaced=true en mer et à terre). À terre, Toi et Ancien chantier ont exactement x égaux et seulement 0,351px d'écart y; bbox 14×15 et 71×15. Mouillage et abri du sud, bbox respectives 44×15 et 65×15, commencent seulement à ~3,86px d'écart horizontal et ~4,63px vertical. La vue paysage exige défilement, non preuve d'accessibilité complète. Le canot non découvert n'a aucun marqueur prématuré; conserver. 
TSC exact avec spec diagnostic : sortie 0. Régression native lecture seule (carte-goulet.test, carte-atelier-rivage.test, expedition-massif-route.test) **14/14** en 4,468 s. A1c reste non implémenté : vert = exécution fidèle du diagnostic, pas réception T1c.
