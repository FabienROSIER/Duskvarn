# .118 SOINS/POISSON — candidat TEST-ONLY, **NON QUALIFIÉ navigateur**

Parent exact b65c608ea53da48096ac2bacfacca882937704a4 arbre 8dfcb1b3fb504f9c9ff3037096d0e450a1af6fe8. Deux specs, trois parcours ciblés, aucune modification source/runtime, fixture, geste, coût, save, horloge de simulation, température, soins, stock ou timeout. Ne pas publier ; validation requise dans pilote ciblé/cumul attribué.

## RED CI authentique et calcul natif
[Job 158478280481 extrait brut](proofs/qa118-soins-readiness/github-job158478280481-extrait.log.gz) : premier-poisson sainFoyer échoue 50s ×2 (le log de teardown ne précise pas la commande cause), les voisins banc, blesseSansFoyer, blesseFoyer et deuxième prise passent. Deux soins-contexte (844×390 vrai foyer attendre/braiser; 320×480 vie pleine) échouent 50s ×2, call log concret attend Survie dans #workshop après #craft. Le froid sans feu réussit. Pas accès aux traces CI complètes ; aucune reproduction personnelle navigateur de ce groupe, aucun GREEN revendiqué.

[Calcul natif des gardes](proofs/qa118-soins-readiness/native-probe.log) sur les fixtures réelles, sans injection ni replacement :
- sainFoyer hp100 chaud, soinsFeu hp69.333... temp43.963... et soinsPleineVie obtenu avec 4000 pas max de vraie simulation (hp100) ; toutes trois gardes refuge **et** foyer actives si non chargés.
- banc et blesseSansFoyer aucun garde ; blesseFoyer foyer/toit, pas refuge ; soinsToit toit seulement.
- reproductible depuis racine `node --experimental-strip-types docs/proofs/qa118-soins-readiness/native-probe.mjs`.

`main.ts:1481-1484` (openBook) retourne si blocked(), qui inclut les gardes refuge/foyer ; le Survie manquant est compatible avec une touche #craft trop tôt, horloge figée à 180/230ms avant publication des vraies GLB. Cas analogue Atlas refuge/foyer démontré sur le candidat FOUR fa119a5b, mais ne pas transférer ses résultats comme GREEN de ces 3 tests. Le changement runtime B du parent préserve précisément cette reprise saine combinée ; ici on ne modifie aucun garde. Hypothèse causale forte native/CI, à confirmer via pilote. Si le vrai modèle reste indisponible ou le book n'ouvre pas, le test doit échouer, aucune reprise forcée.

## Candidat minimal
- `tests/premier-poisson.spec.ts` uniquement branche sainFoyer attend data-refuge-roche=blender et data-foyer=blender/rivage via expect.poll + waitInPlace(60) (vraie frame native à horloge figée), puis promote le HUD 120ms et exige #craft visible/enabled. Même tap et Survie, vérification supplémentaire véritable #workshop visible après tap. Les assertions captures, garde poisson, Vie pleine, débit, HP, nav et bag sont inchangées.
- `tests/soins-contexte.spec.ts` uniquement état réellement chaud à vrai feu (warmth(restore(initial)).fire), même attente refuge/foyer + vrai craft/book, aucun changement des préparations natives de la fixture ni assertions. Avant/after HP, temp, soin immédiat +22, sac, poisson, vie pleine et géométrie inchangés. Le cas sans feu conserve sa marche et ses soins.

Blobs 84caee13cab9bc95d6e9892873c4ee4da61bd332 & 7f78202cc5f1fc647ddbb466921b2c82c7aa71d6. Aucun navigateur exécuté pour ce groupe. Dist privé 74 fichiers manifest1fa76bfb17390c11486bb136099db3ae22d12442f8ac313fd750d0e027b194c3, identique à la base b65c validée FOUR. Native parent exact 700/700 déjà exécuté pour FOUR, aucun natif ni runtime modifié ici, non prétendu rerun.
Inventaire Playwright liste seulement : 534 tests/176 specs exactement, mêmes identités/titres/status attendu; huit métadonnées line déplacées dans les deux seules specs (21→30,45→54 ×3,64→73,58→69,93→104,118→129). SHA composés inventaire canon avant ddd597fe0413a3299045cdb6f72e3e4b34cb674f9b909c9f67b6f730bc6e22f3, après 2089cbc8c567defc2bc40b2da73cca3192b68bfa0f4a81c1a913237736840f44.

**REQUIRED** : pilote CUMUL ciblé des trois cas originaux et voisins inchangés avant qualification, aucun timeout augmenté, aucun force, aucune modification du monde et aucune publication.
