# A0 — point d’intégration du 28 décembre, 10 h 33 CET

## Périmètre et état public

Main public .144 reste `cd4a17d61e99df5f0142d5013cbc7f3f53e385a3` (non modifié). LAB est `963e3341f4f95110c5c53239e4c5d26d707b9296`, 2150/2150 natifs, qualifié. Aucun déploiement ni fusion production. Le plan A0–A7/A9 reste autorisé et ordonné ; A8 sur papier seulement. Fabien a demandé le 28/12 de continuer jusqu’à la fin des corrections. Aucune échéance de 24 h ne met fin au travail.

## Jalons vérifiés

- Candidat combiné 80e42de (25 fichiers produit/tests) : 2184/2184 natifs, 389 fichiers, 65 gardes, builds, aucune exclusion. Run 52261343217. Chromium 26/28 run 52261556381 : deux défauts du catalogue, pas de corruption de données constatée.
- Cause réelle des deux défauts : résultat archive/copie puis rafraîchissement redondant lors du RAF suivant, disparition temporaire des entrées et perte de la sélection. Trace 52264570336 ; RED déterministe 52265407685. Correction de deux synchronisations du catalogue après opérations attendues, sans affaiblir la validation ni le rafraîchissement explicite : 329ca280, Chromium 8/8 (52265708454).
- **Candidat intermédiaire à promouvoir après strict GREEN** : `6dc2ab7fa5992a108ec27cf7ae2595cfb855ecc0` tree a8009bb2549bc21b0607b01bd5ff58204de907b2, seul parent LAB963e334, src e150bda373316dc9bd8282b27235c3729e06c4cc, tests7b5eb2beb1410d0fb246f56944d6529012d9c7f8. Branch dot/a0-intermediate-title-fixed-28dec. Strict natif 52266372687, navigateur29 52266441849 en cours. Aucun changement de délai ni de règles.
- T0a/T0b : B11 en vrai main compilé (six aventures indépendantes sur trois emplacements réutilisés, seeds42/317), 1/1 green run52263754268. T0d réel .144 déjà ouvert sur même origine : sauvegarde ancienne écrit réellement, retire la sélection périmée du menu comme prévu (listener storage). Le test initial attendait à tort un bouton qui n’existe plus ; seconde version diagnostique 9802bf058d967a541c595670993ef37012acf98d exige l’absence d’écriture et la nouvelle sélection explicite, puis coexistence des deux parties. Run52266292345 en cours.
- T0c : export/import v12, copie indépendante consentie (pas d’activation automatique), vrais trois parcours Chromium 52264664796 et 48/48 natifs ; produit812dbb525f2131ba31e19dc62136421d7d71a7df. Archives préservées à l’octet, cas quotas/conflit/ACK.
- Commandes Massif réelles : réparation (produit 353c978f657f1bf07dc389323fd8b42daaea9c05), toiture/foyer f4ad142c et rafraîchissement a301660, capes47b50998 et interface6bd3b590, vraie visée/réparation/confirmation sans paiement sur annulation, cape 2/2 natifs et PC/mobile2/2 (52264682757), régression19/19. Modèles authentiques, coûts et historiques vérifiés.
- Reprise du gameplay ordinaire dans même aventure : emprunt/exclusivité et CAS de sauvegarde 873944ab (5/5 Chromium), retour typé vers Dent411fa4ea 4/4 (52264735147). Défaut source retirée pouvant révoquer propriétaire neuf, RED52265664430 et GREEN dédié1/1 52266220352 sur fix ffcc08f39f48857d084c095a2399d06b1b479236 ; strict4 durci52266250222 en cours.
- Interface normale effective : vrais PC/mobile ont collecté, fabriqué la hache et sauvegardé. Placement de feu/fermeture du menu de construction encore à qualifier (faute d’ordonnancement save→cancelBuild identifiée ; correction ciblée à venir). Le flux complet compilé PC/mobile + handoff Goulet et retour Dent candidat1f8d8148, non GREEN à ce stade. Ne pas traiter une simulation native comme une preuve du HUD compilé.

## Point de reprise durable

L’union élargie **non promue** est `88c1a7963f78026069a5a5631b1e6d5fa7824c5c`, tree2af116008a0f1c7a24efc571834c39b9b8880c46 sur dot/a0-union-1020-28dec. Parent dddde78 qui comprenait corrections du menu, capes, UI terrain et import v12, sauvegarde normale empruntée. Dernier delta : retour typé ffcc08f3 intégré, en conservant les branches strictes locales repair/roof/foyer/cape, vérifié source des blocs de retour byte-identique, commandes et test paid axe exact. TSC0, git diff --check, six tests ciblés 6/6 post-retour ; avant le dernier retour/correctif catalogue, intégration 42/42 locale (sans prétendre qualifier tous les nouveaux arbres).

Prochaines étapes : valider candidat intermédiaire strict actual, promouvoir LAB sans force uniquement si les deux preuves conformes ; intégrer interface normale complète après preuve réelle et vérifier cumulatif natif+navigateur (cf. exigences T0). Vérifier source/tests/arbre identiques et main inchangé. Pas de nouvelle fonctionnalité ni d'activation partielle masquée.

A1 préparation read-only: d4f5d498aec5d82a5b3be1a36baf0c20dfd1d828 (docs/phase3-144/A1-implementation-inventory-28dec.md), quatre étapes et tests T1a–d. A2 inventaire read-only en cours. Développement lot suivant après A0.
