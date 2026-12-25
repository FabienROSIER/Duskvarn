# LAB — fenêtre II, implémentation native mesurée et protection temporaire

**Tranche isolée, non publiée.** Parent .131 staging `63eb7edec0d8e29abb77ce9571fc19f0d6626073`. RED scellé `becfd7eb9722204f0e7e4faee6383a206ef6c5d2` ([mesures](LAB-FENETRE-II-RED-MESURE-24DEC.md)). Design V2 `9495224c9ed483fbd25aa9d4d45f56dae24ed6a3`, art II séparé `33b054439a3bbd0f55f02127f7d1afe87d9e3c75`, **non repris ici**. Source native exacte `62c4e2ab4cb10ead8829e7b530de204ddf78450a`, arbre `38f9e1ff658dbe4b64cf9e69f6ad7514a5ffaa80`. Aucun PR, merge, release, modèle II, plan II ou commande de Camp exposés; aucune exécution navigateur.

## Contrat et garde temporaire

- Actions natives explicites `upgrade-window`, `open-window`, `close-window` ; prix deux planches + une corde au stock, établi sur même rive proche du joueur et de la fenêtre. Paiement unique, même id/pose/limite, état initial ouvert, position gratuite, refus répété sans modification, remboursement natif 4 bois + 1 fibre + composants II. Sans route de production, ferrage ou renfort de combat.
- Seul volet II fermé rejoint le filtre existant de `shoalWindShelter`. Même vecteur, incidence, portée, sol, priorité relief/toit/feu et taux natifs ; aucun changement de chaleur sous toit, collider, combat, mission ou interaction contextuelle. Mur plein et porte gardent leurs comportements.
- Champ `windowShutters:'open'|'closed'` réservé à fenêtre ; capacité `construction-window-shutters.v1` uniquement en sa présence, après token I, strict v6–v9, refus état malformé et token orphelin, retrait dernière II laisse token I si I subsiste. Les octets des I ne sont pas modifiés par la sérialisation.
- **Garde native sans asset II** : refus lecteur si principal OU secours contient II, même quand I est chargé et le lecteur intégré explicitement autorisé ; pas de sélection/fallback/rotation. Pré-vérification import avant écriture, begin avant suivi du carnet, save avant écriture, blocage montage II même en mer/excursion; le renderer refuse le substitut I pour II. Les fenêtres I restent utilisables par leur vrai slot. Ce verrou n'est pas une future intégration : il faudra le remplacer seulement par un vrai contrat de montage des deux poses II et une commande Camp gardée. La carte d'accueil II indique l'indisponibilité de son modèle; aucune recette de reprise/import/export navigateur n'est revendiquée.

## Preuves réelles

Cloud isolé, Node v24.24.0, CPU 1–2. Les six fichiers source et test final ont été enregistrés comme blobs du commit exact et comparés à leurs hashes locaux. Toutes les assertions métier sont conservées ; seul montage de fixture corrigé quand les contrôles historiques natifs échouaient.

| Exécution | Bilan | SHA-256 du journal |
|---|---|---|
| Premier GREEN | 14/16 | 3d46f2759b64e65113345ad7ac7c4750c23c36e1768f1dfa9131e782f3bd581e |
| Après correction refuge | 15/16 | 8fcf62d1468378dc259053f797fcb0ebb1cca724be0514451489e852ae067617 |
| Après enceinte mixte native valide | 16/16 | ffffb655de01794a4e64da36f75aa9bf4700c4dcb6c513edd47add4be10f4bf8 |
| Final avec garde II et coexistence tokens | **18/18**, 2071.378469 ms | 22172b8e9515ae04bb44aa47eb659b02efe9561f81c4c1dcf7b94944b3647cff |
| Lecteur antérieur réel | **4/4**, 534.335253 ms | bee1263b5ecc9b20cb9b705f663fbcb238d18646105c63a2dca4288c56a9b7d3 |
| Typecheck | exit 0 | 459b5d10b23a18fa007fb51b8dd1281a38ed33a47d9642af476a41cbf529a820 |
| Native historique complète | **1066/1066**, 115429.257463 ms, exit 0 | bf2c8c16ab969390ad215a6b73bc4d26dd39c7d9614760c9af89ffad476c2551 |

Zéro skip/cancel/todo. Commandes : `node --experimental-strip-types --test --test-concurrency=1 tests/prospective/window-ii-native.ts` avec dossier de preuve neuf, lecteur autonome `tests/prospective/window-ii-old-reader.ts` avec extraction précédente et dossier de preuves, `npm run typecheck`, `node --experimental-strip-types --test --test-concurrency=1 tests/*.test.ts`. Toutes avec affinité cloud `taskset -c 1,2`.

Corrections de fixtures après les premiers RED de GREEN : (1) l'établi supplémentaire du refuge bloquait la pose du foyer historique. Retenir un emplacement d'établi natif payé seulement si un vrai foyer témoin peut ensuite être posé. (2) la fenêtre I ne bénéficie pas de la vieille exception de chevauchement mur/mur ; l'enceinte du casier mixte est désormais recherchée sur trois côtés et distances bornées. Le témoin doit avoir tous les ouvrages payés, dernière approche refusée et retrait praticable avant l'upgrade. Les deux États II conservent ces mêmes exigences. Aucune relaxation de règle.

Les nouveaux tests mesurent température et PV réels pluie/nuit, I/II ouvert/II fermé/mur/sol nu, mur transversal vs parallèle, seuil d'incidence 0,58 dans les deux directions, vrai foyer/toit et relief; Fend-Sel, collision, vraie voile et Rembarquer, casier porté, paiements et carnets. Le rendu de II et les incidences géométriques du modèle relèvent du lot art distinct, pas du moteur natif mesuré ici. La parité exacte dépend de la règle native existante, non d'une promesse d'étanchéité.

## Anciens lecteurs réels et empreintes des carnets

Le test autonome vérifie blobs parent exact `world.ts 5859a0121bd94f5b4ac48671f0a3c95a322c4dbe`, `carnets-accueil.ts 62873c7f80d5341a1325b01fef6722c926c53448`, `cloches-session.ts c8a9441243a8d51dcbe904f1b5045f255e8da818`. Quatre versions, deux ordres principal/secours chacune, avec lecteur historique par défaut et lecteur I prêt. Il détecte la capacité future, refuse II, aucune sélection ni rotation, deux originaux byte-identiques. Les sauvegardes II sont issues de vraies opérations natives; annexes historiques v7–9 explicitement préparées en contexte Rivage dormant puis restaurées dans leur contexte d'excursion sauvegardé (test de codec, non de voyage).

| Version | SHA-256 II | SHA-256 témoin historique |
|---|---|---|
| 6 | ac1d19e1d74a0536c2245f87a86914cfb17b3cc5a79d727e13cb4b94e49891a0 | 09e90c276b5593467f8a8370fec8b567acaabce957571aeed9650c1f9cabc5cd |
| 7 | bfd3fcea107ed679ff87770750f1f515114fa11be31a58f91a18256361419056 | 7d4f21d4d47e63ebdd3e756bd73a5a4cc4fd9c65ef592842c168d4d6f6e50b53 |
| 8 | 8503b76d018b19946139009a9c9227cbdbfce4c6ba864c5b5a831713ab601567 | c0b7f1e0d30747983f6490297e541405f5b43dfbe3281acb7f8687f23aef3fa9 |
| 9 | 32347cf2acb3f4639166ab406e5aeac8f9b5444df8e71ccd20d3a61efccbe94f | 29e7a09b5c4188f014833e8a4aa77110d39fcfdc4bbda05c8a17f6f3f7af8562 |

La suite ciblée reste dans tests/prospective jusqu'à décision d'intégration; l'inventaire historique 1066 reste intact. Contrôles complémentaires de hauteur, garde de coût corde saturée/cap100, états de guides et véritable montage navigateur restent utiles lors de l'intégration. Cette tranche ne constitue pas une publication ni une validation globale de II. CPU libérés.
