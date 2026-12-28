# A1 — Pause : correction du rognage subpixel du statut modèles (28 décembre 2026)

**Produit exact :** [d174cc0e6df8193f4e9c45d4077fa7fd07d58cd1](https://github.com/FabienROSIER/Duskvarn/commit/d174cc0e6df8193f4e9c45d4077fa7fd07d58cd1), arbre 5d7f590debf0089d510ff628269b2e628b8bd471, parent unique A1 a176e78c3ff33936c19d40fd10b13e9c6e8af412. GitHub compare : exactement **un seul fichier** src/style.css +3 lignes (commentaire et 2 règles), blob 519b0ddead26404f991b5b1d64086cdd08d81c77. Aucun test original, modèle, JS, taille/padding de boîte, palette ou taille de police modifié.

## Cause réelle 
Shard A2 exploratoire [52281648471](https://github.com/FabienROSIER/Duskvarn/actions/runs/52281648471), shard4, 3 cas `hero-base-gear-strict.spec.ts:12` et retries : ratio 0.9961240291595459 / 0.9968992471694946. Artifact 18046848769 SHA256 d4ead80f97daa584b83a41c06baf31f5cbf2ddc4deafb8fe6698d14b32f9c337 matérialisé ; inspection visuelle des 6 traces : texte du statut au ras du bord intérieur du papier à 320×568, dernière ligne proche de la bordure. Exact A1 standard shard4 [52281249726](https://github.com/FabienROSIER/Duskvarn/actions/runs/52281249726) : mêmes trois RED. 

Diagnostic indépendant [52291267462](https://github.com/FabienROSIER/Duskvarn/actions/runs/52291267462) checkout exact A1 a176e78 et A2 8b98277e44ea74a5cf2f6ac581651884205566e8, test d'origine avec seuls logs ajoutés, **3/3 échecs identiques par version**. IntersectionObserver réel, après scrollIntoViewIfNeeded :
- Pic/Cape I (abort et held) : p #models-status bbox x30 y435.53125 largeur260 hauteur120.9375 bas556.46875 ; clip ancêtre bas556, soit 0.46875px rognés. ratio0.9961240291595459.
- Pic/Veste II : bbox y455.53125 hauteur100.78125 bas556.3125 ; clip bas556, soit0.3125px rogné. ratio0.9968992471694946.
- Papier x12 y10 296×548, clientHeight544, padding16px, scrollTop55 I/35 II, scrollMargin0, scrollPadding auto. A1 a ajouté la préférence tactile (bouton ≥44px) avant les détails du statut ; celle-ci fait dépasser le contenu vertical. A2 n'a pas causé cette géométrie. Les deux versions partagent les règles Pause/Marine concernées. Le défaut est subpixel réel au bord du scrollport et non un défaut des vrais modèles. Ne pas assouplir le ratio1.

## Correction ciblée
```css
#pause-panel .pause-sheet { scroll-padding-block:6px }
#pause-panel #models-status { scroll-margin-block:6px }
```
Espacement de défilement **sans modification des dimensions, du style ou des autres fenêtres**. 

## GREEN
[52291534790](https://github.com/FabienROSIER/Duskvarn/actions/runs/52291534790) exact diagnostic a0fb1e6e20110258b265bb42fa16400070fa4f91 sur parent A1, CSS exact produit. TSC exit0, build 1,95s local, natifs **19/19** (hero-base-gear, hud-gear, touch-owner/stick/reset), **14/14 Chromium réels**, 4,9 minutes, aucun retry/échec/skip : trois cas originaux ratio1 et vrais GLB Pic/Cape I abort/held/retry distinct, données acquises inchangées, II montés sans GLB I, préférence tactile deux modes ≥44px, 10 cas historiques HUD/Marine/fallback/transport 320×480 et844×390. 
- I au premier statut : ratio1 exact, bbox bas544.46875, clip bas556 → marge11.53125px. Après retry : ratio1 exact (texte plus court et repositionnement naturel).
- II et préférence : ratio1, bas544.3125, marge11.6875px. 
- Papier dimensions, padding, clientHeight et scrollHeight identiques aux RED. ScrollTop I67/II47 (+12px), scrollPadding6px et scrollMargin6px.
- Artifact [18047663707](https://github.com/FabienROSIER/Duskvarn/actions/runs/52291534790/artifacts/18047663707), SHA256 def550dd8db2a12657ba55a25723d2c2aef94edd77bcfa1e18c51ae755d48770. Captures I et II inspectées visuellement après réussite : dernière ligne entièrement lisible, ~12px de respiration au-dessus de la bordure; préférence, résumé et Reprendre inchangés. 

**Intégration :** seul correctif CSS sur A1 exact, à reporter à l'identique sur descendants A2/A3/A4/A5/A6. Comme source modifiée, exige requalification cumulative sur versions finales; preuve ciblée exacte établie. Aucun merge ni publication ni modification de test produit.
