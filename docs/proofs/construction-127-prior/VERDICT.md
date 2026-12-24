# Construction .127 — preuves intermédiaires, pas un GO publication

Arbre produit testé : `a628079c643177781278ca6ef4c9d8ec2338a965`, commit local `b4c5d69791b8b70d62450aa4c7152947de006e95`, **commit distant de même arbre** `3d2b2f94545c22e76a0cb130846cd58c20d5ce63`. Cumul des parents 275218, b408, 2b1d0a9, 5bd605d, 6264252 ; .126 est toujours la dernière version publique. Modèle de version affiché par ce build intermédiaire : .126. Cloud Dot exclusivement, un Chromium worker et zéro retry. Fixtures synthétiques créées par tests ; aucune donnée personnelle réelle.

## Résultats constatés

- 788/788 tests moteur natifs, 60/60 contrôles CI Python (31 pilot, 22 promote, 7 planner), build Vite et TypeScript valides.
- 8/8 parcours Chromium ciblés en 2,8 min, à partir des octets du build cumulatif : deux caillebotis carrés portrait/paysage, deux équipement natif complet et panne/reprise, triangle Lié/Libre et pose/restauration, panne/reprise du vrai triangle sans paiement, quatre bâtis II simultanés et panne/reprise du pack amélioration. Captures originales synthétiques conservées en cloud ; leurs empreintes sont ci-dessous. Inspection visuelle : angle portrait (triangle visible en ghost), bâtis II simultanés avec production, équipement II paysage. Les captures n'équivalent pas à un appareil physique ni à une validation artistique exhaustive.
- La revue indépendante postérieure révèle deux cas limites supplémentaires : achat Établi II alors que le pack historique est absent et hache améliorée valide lorsque la base hache échoue. Le premier est reproduit RED natif et Chromium (bouton Fabriquer reste enabled alors qu'il devait attendre). Ne pas réutiliser cette preuve comme qualification finale ; correctifs et nouveaux tests à requalifier.

## SHA-256 des fichiers de preuves originaux

```
d103c97a201b8c2d4414803e301fb809ad99384281fc3807b54f32f34cbc8303  test-results/caillebotis-844×390-constr-6696b--en-tactile-et-le-reprendre/caillebotis-avant-844.png
2cd8e531b0b5c3790d7e7bbafab4ba622a405085dedb3aa3e39dbd5ed42bfada  test-results/caillebotis-844×390-constr-6696b--en-tactile-et-le-reprendre/caillebotis-repris-844.png
247da71f156767c1edcfaba919508195e3601f13533e2521fe4565af67b8e5e2  test-results/caillebotis-construire-un--7e427--en-tactile-et-le-reprendre/caillebotis-avant-320.png
7daebffc7a0e2a3fd4090d605c20eb58e15f9ead6686eacaa10bd2fcb0f6208e  test-results/caillebotis-construire-un--7e427--en-tactile-et-le-reprendre/caillebotis-repris-320.png
37318e76a4d890b7c0cadd72c281d770929cd957299b623a49b4ff92bce94104  test-results/hero-upgrade-native-carnet-7e3dc-les-complets-II-persistants/equipement-II-mobile.png
5ad2933727be9c0b604fe9bd4a4ad2df9187df8180d010a5e365495f7fc0c048  test-results/hero-upgrade-native-carnet-7e3dc-les-complets-II-persistants/equipement-base-mobile.png
75e1df7278791659fd3c4dcc8d69faf79421d253d920a20faab7df144887107a  test-results/hero-upgrade-native-carnet-7e3dc-les-complets-II-persistants/tranchant-renforce-mobile.png
206b9ec391a521a0bf20b7485777f21f72fb5060e8122ab43e53939f7ef00795  test-results/jonctions-angle-lié-en-por-da8c8--libre-puis-pose-et-reprise/angle.png
2fb64e1a03f008aff978ffd26184acd2ddc9ad1c67cd3f66b623b97cf70e503d  test-results/station-upgrade-native-bât-f6bb7-anés-reprise-et-productions/quatre-batis-II-production-mobile.png
610349051849a4037753356cb1a943f979673a94702b8a7ad721edb730033986  browser.log
a371fd8cbc75f6384034932df64de0be100f8024a356dc97bb1c432cc927415a  construction127-native.log
fef33399552f28c8bd490e0606a8a53a220ac724dce97ef038db9721ece040aa  construction127-build.log
cb54791961951ada20e00904dcd5ffec2c2e3320bbbba176665a5f56faf6104f  caillebotis-triangles-DB2LFLd1.glb
c5b0e5998a7a715f6efb0c439d5fed6c4a504ec79b1e9570f998c5408b903726  ateliers-ameliorations-Y-_q92fG.glb
0443b41d0e9592dfb153cbada1c74e71ad6b07b1b4bfa8d1e6684a755ff1b914  heros-ameliorations-Cq2HYQR4.glb
```

## Journal navigateur synthétique

```text
npm warn Unknown env config "http-proxy". This will stop working in the next major version of npm. See `npm help npmrc` for supported config options.

> duskvarn@0.1.126 e2e
> playwright test --workers=1 --retries=0 --forbid-only tests/caillebotis.spec.ts tests/jonctions.spec.ts tests/hero-upgrade-native.spec.ts tests/station-upgrade-native.spec.ts

[WebServer] (node:34) Warning: The 'NO_COLOR' env is ignored due to the 'FORCE_COLOR' env being set.
[WebServer] (Use `node --trace-warnings ...` to show where the warning was created)
[WebServer] npm warn Unknown env config "http-proxy". This will stop working in the next major version of npm. See `npm help npmrc` for supported config options.
[WebServer] (node:47) Warning: The 'NO_COLOR' env is ignored due to the 'FORCE_COLOR' env being set.
[WebServer] (Use `node --trace-warnings ...` to show where the warning was created)

Running 8 tests using 1 worker

(node:82) Warning: The 'NO_COLOR' env is ignored due to the 'FORCE_COLOR' env being set.
(Use `node --trace-warnings ...` to show where the warning was created)
  ✓  1 tests/caillebotis.spec.ts:28:1 › construire un caillebotis II en tactile et le reprendre (18.7s)
  ✓  2 tests/caillebotis.spec.ts:31:2 › 844×390 › construire un caillebotis II en tactile et le reprendre (15.0s)
  ✓  3 tests/hero-upgrade-native.spec.ts:7:1 › carnet natif : base, tranchant, puis modèles complets II persistants (44.7s)
  ✓  4 tests/hero-upgrade-native.spec.ts:22:1 › panne du pack : carnet et gestes intacts, seuls achats visuels attendent, retry unique (17.5s)
  ✓  5 tests/jonctions.spec.ts:5:1 › angle lié en portrait, retour libre puis pose et reprise (17.1s)
  ✓  6 tests/jonctions.spec.ts:39:1 › triangle Blender indisponible : aperçu et paiement bloqués, reprise distincte sans perte (15.2s)
  ✓  7 tests/station-upgrade-native.spec.ts:8:1 › bâtis complets II : quatre remplacements simultanés, reprise et productions (9.9s)
  ✓  8 tests/station-upgrade-native.spec.ts:18:1 › pack indisponible : vrai bâti ancien, achat neuf bloqué puis rétabli sans dépense ni perte (23.2s)

  8 passed (2.8m)
```

Recette intégrale GitHub, fusion et déploiement non effectués.
