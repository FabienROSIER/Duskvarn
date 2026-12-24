# J2 compact : preuve navigateur du correctif exact

Source réellement exécutée : `39120060dac5d44681e783151179b675bbd45bcc`,
arbre `b657b3db2effc17e1a44d5eb00efc2fd1dd5b9e4`.
Un seul Chromium cloud Sparticuz, un worker, zéro retry. Aucun
changement source pendant le run. Port dédié, build du même arbre.

## Résultat réel

- 5/5 navigateur, 4,0 min, code de sortie 0.
- PC 1280×720 : 1,5 min.
- Tactile 320×480 : 39,7 s.
- Tactile 844×390 : 1,1 min.
- Reprise proche avec GLB réellement interrompu : 8,0 s.
- Premier achat avec GLB interrompu et reprise : 27,2 s.
- 837/837 natifs, 60/60 CI unitaires, typecheck/build verts;
  inventaire 567 tests navigateur / 186 fichiers.

Les trois parcours positifs contrôlent le vrai montage du fantôme,
les mêmes matrices des cinq/six instances après confirmation, le
débit, l’annulation, le trajet clavier/tactile jusqu’au palier,
la hauteur du modèle réel du héros, le carnet et la reprise,
le refus du démontage occupé, le retour réel au sol à portée de
3,5 m, puis le démontage confirmé des deux parties et restitution
exacte. Aucune erreur JS enregistrée. Les deux cas de panne
utilisent une interruption de requête GLB et le vrai bouton retry.

Le fantôme portrait 320×480 qui était masqué par le HUD est
désormais entier dans la bande mesurée HUD/panneau (environ
y166–216 sur la capture; panneau à y256+). Le catalogue se réduit
après sélection, Plans/Masquer est réversible; le test mesure
les bornes réellement projetées, le centre exposé et les cibles
tactiles ≥44 px, vérifie que l’ouverture/fermeture du catalogue
ne change pas les transformations de l’aperçu. En paysage
la feuille compacte ne masque plus les ressources du haut.

## Empreintes SHA-256 des preuves synthétiques

Log brut réel final : `fc475f7adb251a8c283698d2f408d8be622db287cdb139ddcbea6072601c1bc0`.

| Viewport | Capture | SHA-256 |
|---|---|---|
| 844×390 | j2-acteur-haut.png | `3fba3cec77483fac3d69d35d608704607267f8dbc400aedfee42d8e681a6309a` |
| 844×390 | j2-ghost.png | `eaa396a6a3a5fe8feab7eec79ba2b4bc4585c5444a798fffb490032a6ca29cd9` |
| 844×390 | j2-reel.png | `0639dfd0fb64b713dbcac63d8d5bff7e3e7502dcb23a53ab0641e4a8de8d0769` |
| 844×390 | j2-retour-sol.png | `82ee854102282e327976618e95e6df08511f2c340e88a29d0d8991c10c111285` |
| 1280×720 | j2-acteur-haut.png | `00732ec241af9b6b9f88d2b0273a2f377a50b6554d1dd54f99af854607c27435` |
| 1280×720 | j2-ghost.png | `f28a3a4904f50dbb02763f3d180cf3591b05c585f66af13a02dabd7274f0aba2` |
| 1280×720 | j2-reel.png | `f67abe0ce854bd2bb5cdd40a033247ffa728a42ed8df8b06865f6683f0f82b69` |
| 1280×720 | j2-retour-sol.png | `2af4da5f2a27c1e146101e1993a006965149dd67689ba834924aea5615bfdbbc` |
| 320×480 | j2-acteur-haut.png | `a6d502ab32a70330fc64c9388edcafee759ccb14dde9e8e903abe7145cf383b0` |
| 320×480 | j2-ghost.png | `fdb0943d5d61d9f4cbc66d1359edf267bbbecdabe3b28135cbf5664917775137` |
| 320×480 | j2-reel.png | `611c4b1fdc9c4093d16bbea7a1267890535f2a3be15df458ae00acd9903824b3` |
| 320×480 | j2-retour-sol.png | `36a0ca1e8b4012009fa33d6738744856884d2fc7ac6ed038b3f4bd17a04a7eb6` |

La capture portrait antérieure, occultée, est référencée dans
`CONSTRUCTION_J2_PREUVE_BROWSER_LAB.md`: SHA
`56f5c0e230cb9bf5c173d31d6014025a66e9bf114674a1e69e34851e31b85740`.

## Limite de cette preuve

**LAB non publiable en l’état.** Un audit natif indépendant a
reproduit sur cet arbre une incompatibilité capacité : 100 pièces
payées dont le kit et sa rampe, puis le choix historique gratuit
de la voile au refuge peut produire le 101e ouvrage autorisé
par la mission, mais la lecture J2 de ce carnet refuse actuellement
ce total. Correctif natif isolé en cours; aucune revendication de
qualification cumulative ou de déploiement avant celui-ci. Les
5/5 ci-dessus qualifient uniquement les trajectoires navigateur
de cet arbre et ne neutralisent pas ce RED indépendant.
