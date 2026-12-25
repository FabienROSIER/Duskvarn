# RED ciblé — lot futur haches lisibles sur parent .132
Parent exact 94526c72f1d3e14de3d673cd40b00cd4ac92438d (source59c9b2152edd2763e6cf27b20489b9ec29248ff4, version 0.1.132). Aucun lancement navigateur ni changement world/sauvegarde/mécanique/appuis. La planche, sources Blender, atlas et GLB arrivent à l'identique d'a5e14fb51a9a2923d0017ab4d0b636a3b9c6b3b9, preuve art prospective 06d1303cf612c9b8f3d833ed611e8f160b8eab68, ancien candidat 3a543e0328ba573f1c4846935b6453ab5e87ee9b. L'audit be9858e2b6fb51e0d3695c8f207a7b716f6005e1 et la preuve historique d40ab6566b5615df84e65c7d54f8987c6620de75 sont graftées comme documents, non comme qualification présente.

Tests-first : vrai GLB nouveau chargé par Three, inspecteur actuel non modifié et chargeur natif ancien non modifié au moment du test. Ancien test historique d'export maintient son titre, contrôle le vrai nouveau contrat, ancien refusé, équivalence canonique Pic/Veste et montage exclusif. Un test natif distinct injecte l'ancienne vraie ressource sous URL future (doit échouer), base authentique disponible, puis retry futur exact ; test examine la vraie scène et les URLs.
```
node --experimental-strip-types --test tests/hero-upgrade-native.test.ts
✔ native gear selection preserves prerequisites and exclusive action visibility
✔ full replacement only, base remains truthful during failure, retries and disposal release once
✖ export Blender réel : quatre modèles complets distincts et budget atlas validé par le chargeur Three
✔ la hache effectivement possédée peut être le GLB complet même si le transport de base échoue
✖ le renderer natif refuse un ancien pack servi sous la nouvelle URL, modèle de base vrai puis retry distinct
tests 5 · pass 3 · fail 2 · exit 1
```
Premier RED réel : inspectHeroUpgradePack(nouveau GLB) false au lieu de true, l'ancien nombre/bornes de Hache1/2 est encore exigé. Deuxième RED réel : zéro requête sous URL nouvelle au lieu d'une (le vrai renderer requiert toujours l'ancienne URL). D'après ces causes le correctif attendu porte sur les constantes exactes du validateur et le seul URL ; pas de nouvelle mécanique, pas de proxy ni d'assouplissement. Les tests anciens conservent leurs identités. Ce commit de test rouge n'est pas un candidat déployable.
