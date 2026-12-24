# QA LAB cumul construction — preuve Chrome cloud

Source exacte : 98978d5023b6338d5788218e660505d0ee9fae4a ; arbre 0696589d4c66277e2edcf245d5ae74d27018a25e. Aucun changement de source produit depuis la qualification native du parent 3e6f68f.

Commande : `FONTCONFIG_PATH=/etc/fonts LD_LIBRARY_PATH=/tmp CHROMIUM_PATH=/tmp/chromium DUSK_TEST_PORT=49287 npm exec -- playwright test tests/construction-cumul.spec.ts tests/construction-portrait-compact.spec.ts tests/auvent-render.spec.ts --workers=1 --retries=0 --max-failures=1`.

Build propre réussi. **9/9 passés en 4,7 min**, zéro retry, zéro échec et zéro skip.

| Cas réel | Durée |
| --- | ---: |
| Auvent puis scierie, tactile 320×480, ancrage, passage, débit, reload | 47,8 s |
| Scierie puis auvent, tactile 844×390, ancrage, passage, débit, voilage, reload | 1,2 min |
| GLB auvent refusé, aucun coût, retry distinct | 22,3 s |
| Auvent possédé, garde pieds invisibles, reprise même carnet | 6,4 s |
| Dernier pied, casier porté, PC 1280×720 | 22,5 s |
| Dernier pied, casier porté, tactile 320×480 | 12,0 s |
| Réserve voile, vrai treuil et vraie marche au refuge, même auvent payé puis reload | 1,1 min |
| Compact portrait, quatre cibles tactiles, refus/ancrage/toast, coût et retour catalogue | 17,6 s |
| Paysage, catalogue et commandes inchangés | 6,8 s |

Les tests combinés vérifient les valeurs réelles sauvegardées (bâtiments, serial, stock/support, aucune dépense pour refus ; choix du treuil et auvent 6 bois/4 fibre). Aucun changement du carnet après boot par les scripts de test. La première partie du scénario voile et la seconde partent de deux carnets synthétiques indépendants, la seconde réalise réellement toute la marche au joystick et le geste de choix.

Sélection des captures natives originales (aucune retouche) dans `proofs/cumul-98978-24dec/`. Résultat local complet : `/tmp/dusk-cumul-e2e-98978.log`. Ce test ciblé ne représente pas la campagne de 576 tests navigateur ni une autorisation de publication. 

## SHA-256 des captures

```
cae1f6c5775a25af19c3dcaed3d4878465c5b5731fed60677f71bbb0fa44b36d  docs/proofs/cumul-98978-24dec/compact-refus-320.png
de3ceeebd60a13c7c3f25f263f80b3d01c05989dbe9ede73dab7adece6a4f3c4  docs/proofs/cumul-98978-24dec/debit-sous-auvent-320.png
7fff97f563aa838435ad90e9865ca3576a10a71c7a48210ab77bed069d6fe19b  docs/proofs/cumul-98978-24dec/pied-refuse-320.png
90cf7c6f2fcf75c6a1ad0713d80d73ad4fb55822484da7a24eb6d4acc594e931  docs/proofs/cumul-98978-24dec/voile-reserve-refus.png
ee74e1730abc478d99033273b7ec011eae3378de76d9bd7b0b915a133d12f655  docs/proofs/cumul-98978-24dec/voile-treuil-auvent-paye.png
```

## Seconde tranche, même source exacte

Commande : `FONTCONFIG_PATH=/etc/fonts LD_LIBRARY_PATH=/tmp CHROMIUM_PATH=/tmp/chromium DUSK_TEST_PORT=49287 npm exec -- playwright test tests/deplacement-etabli.spec.ts tests/plancher-porteur.spec.ts tests/plancher-porteur-acces.spec.ts --workers=1 --retries=0 --max-failures=1`.

**9/9 en 4,3 min**, aucun retry/échec/skip. La seule différence par rapport à 98978 est ce dossier documentaire, le code et le build n'ont pas changé.

| Cas réel | Durée |
| --- | ---: |
| Déplacement établi et reprise 390×844 | 35,0 s |
| Déplacement établi et reprise 844×390 | 36,6 s |
| Souris : clic terrain aperçu, confirmation distincte | 31,2 s |
| Dernier accès casier porté par mur, PC 1280×720 | 18,2 s |
| Dernier accès casier porté par mur, tactile 320×480 | 7,4 s |
| P1 support explicite, GLB, carnet PC 1280×720 | 49,3 s |
| P1 support explicite, GLB, carnet tactile 320×480 | 26,3 s |
| P1 support explicite, GLB, carnet paysage 844×390 | 36,5 s |
| Modèle plancher manquant : marche bloquée, rechargement réel | 11,1 s |

**18/18 ciblés**, deux tranches, sans retry. Journaux originaux complets `run-01-auvent-cumul-compact.log`, `run-02-move-p1-acces.log`. Chrome libéré après la seconde tranche. Pas de qualification exhaustive 576 ni publication.

SHA-256 des preuves complémentaires :
```
b7bbbac873fc380649b4d3150ed478cdf67e68943c7710e253b639ad4baa5c59  docs/proofs/cumul-98978-24dec/deplacement-apercu-390.png
1b3bd153840125d44f53bea7568dce1b83abe8a4ac37f03be68b350083b8a30d  docs/proofs/cumul-98978-24dec/plancher-avant-320.png
6e7915e888a259e193e09dda01594f3f37cdfd5dcf363f36829bac05b13f73b3  docs/proofs/cumul-98978-24dec/plancher-apres-320.png
88b23bd5c988f0a5d6dc64a3eac96b35b3063546dfb0dfc5818490f2c6c9401f  docs/proofs/cumul-98978-24dec/mur-dernier-acces-320.png
582043aa502e5a5eb2f9f8439c4d3d0fc9777fe598d523b1a4f2f381119c3156  docs/proofs/cumul-98978-24dec/run-01-auvent-cumul-compact.log
866d4eca6fdaf77b40cac74924e312d21a43d42b0ce8a1947228461832ca426c  docs/proofs/cumul-98978-24dec/run-02-move-p1-acces.log
```
