# Validation Chromium relance après correction de ponctuation

Code jeu identique à 7b042793… et oracle correction test-only 2703de92… . Relance unique autorisée, Chromium ELF (CPU5–8, worker1, retry0, maxfail1, trace off, assertions et délais inchangés hors correction stricte de ponctuation).

- 320×480 GREEN 28,0 s ; capture réelle SHA256 f35da895fa26ff4aa1d9d996c18552d6c95c15b8b8dbe9c16619e75c5aa0456f.
- 844×390 GREEN 30,3 s ; coût/refus exact, aucun débit, commandes hit/44px, non-chevauchement. Capture réelle SHA256 5408ee33f127980f2bec88e925b0d570aa171267d59a65c46ea16c7467fd2063.
- Camp RED 9,5 s après contrôles identités possédées réussis (angles 45/73/90/135, carré, terrasse +72 cm, huit pilotis). Capture réelle SHA256 bcbc9e35f05d68ca7520eda407c24102ab882ba0cace2c4043a02b390e9c7bba ; les six cartes sont distinctes et lisibles, terrasse sous dernière carte. L'expansion a réellement affiché le bouton « Démonter l'extension » et prix de récupération attendu mais le contrôle hit du centre dans le viewport échoue ; dimensions 44px vérifiées avant ce point. Le scénario ne défile pas jusqu'au bouton après expansion du détail dans Camp ; cause probable à confirmer, aucun démontage ni remboursement tenté, aucun claim de passage. Pas d'autre modification ni relance. Proposition d'un vrai scroll jusqu'au bouton avant contrôle hit, sans affaiblissement de seuil, à coordonner.
- Journal exact relance local SHA256 13b5b63a0e17b21c1b50146b1a18cd924dbe406ee1be9d6914db1348bf790eb9.
- Dist manifeste SHA256 avant et après identique **99f87f46282b12952c3d403c075d8bf5120aa11c381879042960595c33080be2**, aucune mutation. Les 12 anciens tests sélectionnés mais non exécutés suite au RED.

Aucun merge/publication. Arrêt suite après premier vrai RED, reste de vérification à coordonner.
