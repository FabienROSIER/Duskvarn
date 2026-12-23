# Massif M3 DA — voile local du seul mur occultant l'avatar (LAB)

Parent de runtime `51ee1986b14dd51253a7f3b36c95880a9d921791`, parent de preuve `4c309b4f8cab7bca0f99e9f31d0ff743da7d5fab`. La réapparition des murs Blender authentiques est confirmée dans l'app: dans le 317 nuit/pluie, le mur situé entre caméra et héros masque le corps à 90° et 180° (preuves précédentes). Il est contre-productif de retirer tous les murs ou de déplacer le personnage/collision. La solution doit être uniquement visuelle, contiguë à cette occlusion et réversible.

## Correctif minimal

Deux rayons parallèles à la véritable caméra orthographique, depuis le torse (+.8 m) et la tête (+1.4 m) de la pose native **réellement rendue**, vers la caméra. Portée locale 6 m; une sphère de borne rejette d'abord les refuges éloignés; seuls les vrais murs déjà présents dont la géométrie est effectivement traversée par ces rayons reçoivent un matériau temporaire. Copie de leur matériau PBR et même atlas original, opacity .37, transparent, depthWrite=false, forceSinglePass; le mur demeure visible et frustum culling actif. Tous les autres murs utilisent le matériau original opaque. Retour/rotation/hors zone/restauration automatiquement, pas de mutation de texture partagée ni de `visible=false`, pas de collider, proxy, éclairage, modèle ou mesh nouveau. Même caméra, mêmes hauteurs et positions, toit masqué uniquement selon l'ancienne règle. Une seule matière clonée par scène, disposée avec la scène. Le rayon est limité à l'occlusion réelle près du joueur, aucun repère éloigné dévoilé. Pas d'affirmation de FPS.

## RED/GREEN

Test en CPU charge les vrais GLB, reprend une vraie scène native 42 arrivée au refuge par pas natifs et la paire réelle 317 E3, teste angles 0/90/180/270/0, 9 murs (les 6 distants toujours opaques), vraie intersection du côté caméra seulement, texture originale, profondeur, restauration, corps/sauvegarde et toit inchangés, champ lointain et mer sans voile. RED observé avant implémentation: `seed 42, angle 1.5707963267948966: intervening wall remains opaque`. GREEN ciblé 14/14 (inclut régressions thermiques, géométrie refuge et pigments), full suite 819/819, TypeScript 0. Le test conserve les 18 murs authentiques des deux profils et leurs géométries, matériau original hors intersection. La sauvegarde sérialisée reste byte-identique à chaque angle.

**Candidat CPU**, recette WebGL 4 cas (42/317 × 320/844, angles 0/90/180/270) en cours. Aucun déploiement ni promotion du LAB; contraste terrain non retouché et aucune preuve de nouvelle destination.
