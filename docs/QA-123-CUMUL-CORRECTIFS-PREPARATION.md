# Candidat groupé .123 — préparation laboratoire, NON QUALIFIÉ navigateur

Base artistique exacte `7f88be2ed7e1b31a6aed9e0fe278cdc10149b5fe` et cinq preuves indépendantes cape `10e93a66179083eb9dbb918dc19bf11626df0c5e` : 6/6 réels verts sur source isolée. Aucun changement de GLB, planche, source Blender, UV, géométrie, modèle, placement ou version de la base artistique. La base .113 est publique exacte `62bbfaff66c7ad6939853b342275c73653631b29` et vérifiée 495/495, 75/75 fichiers Pages, deux smokes ([preuves](proofs/release-113-public/verify-public.log)). Aucun .114–.123 publié séparément.

## Correctifs historiques et fusion raisonnée

Le delta original PR118 `84776f61` → correctif `fbff70b22e74b698f9e75fd7ebc559ea42eabe0b` a été appliqué sur .123 : 51 chemins non conflictuels, 4 documents réconciliés avec les jalons artistiques .119–.123, une condition de garde composée et une synchronisation bac. Le refuge chargé normalement avec un atelier/foyer voisin n'ouvre plus de Pause persistante ; les vrais modèles doivent toujours être chargés, les pannes, bois solide, bateau, portage, Pause volontaire et câble gardent leurs protections. Le test bac conserve les quatre attentes réelles ponton/stations/bac/cordage de .123 en plus de l'attente potager et HUD historique. Les 17 chemins historiques de preuves manquants sont restaurés à l'octet en plus des deltas ; aucun chemin de main .113 enlevé. [Preuves correctifs .118](QA-118-CUMUL-CORRECTIFS-23DEC.md).

Pilot7 sur exact fbff70b — [run 51316112521](https://github.com/FabienROSIER/Duskvarn/actions/runs/51316112521), A job 158527319132 : 22/22 (230,513 s), B 158527319291 : 23/24 (286,160 s), C 158527318775 : 27/27 (246,211 s). 72/73, **35/35 anciens RED passés**, mais un voisin Mur II garde le statut vide lors d'un gel d'horloge après Pause ; union 158531378800 échouée. Aucun 73/73 revendiqué. Ce pilote ne couvre pas le produit .123.

## Contrôles CPU pré-cumul .123

724/724 natifs, 27+22 CI, TypeScript/Vite verts ; 76 fichiers dist digest canonique `a2ff76ed699a9f4682775256f745e25ba9f4909a6bc01a38f27d51bcceef6356`. Diff produit vs .123 seulement la condition de garde conjointe, barrière câble explicitement conservée. Les 538 identités .123 intactes + trois vrais tests conjonction = 541/178, inventaire canonique pré-cumul `3f4990611f11d63de3baf147aab27a667b8cc088cd4a77a93ceb3e044ecf3584`. Les 73 cibles pilot7 et 35 RED d'origine sont toutes littéralement présentes. Qualification ciblée du candidat exact et nouvelle PR gate complète 541/541 avant toute publication et contrôle production/Pages intégral. Aucun test navigateur du cumul n'a été lancé ici.

## Dernier voisin Mur II intégré

Delta exact `9ed6ee3d6079e4cf3ea0e270f32dd88a0263c44c` (parent fbff70b), test +7 lignes et trois preuves. RED authentique, GREEN 2/2 sur source .118 (original et miroir) ; une frame réelle de 34 ms après Pause native, vérification sérialisation inchangée, paiement et retry historiques inchangés. Aucun nouveau changement produit. [Preuve](QA-118-MUR-PAUSE-FRAME-23DEC.md).

Build final réexécuté 76/76 identiques au pré-cumul, mêmes 724/49 hérités strictement, inventaire final 541/178 SHA canonique `52f90a5d5e640f551692e796c5dbce176f769bf9ad239435609d32e42aef379f`, trois métadonnées de lignes seules déplacées. Cible pilote8 111/30 SHA canonique `9277878c3cfee6fffbd4d475db69d2e364fe220256670978cb01d6bbc0d1f704` : les 73 précédents, 38 voisins câble/ponton/tether/canot/cape/héros/UI/optique/récif. Tous les 35 RED initiaux et le voisin Mur II inclus. Aucune qualification navigateur du cumul revendiquée ; aucun raccourci gate ni PR avant preuve.
