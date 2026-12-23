# Fret Massif : gate d'encombrement refusé (23 décembre)
Décision : **NO-GO sur le traîneau actuel**. Le contrat initial c9fef32b autorisait une vérification préalable, pas une extension de son plateau ou de son collider. Aucun sac créé, aucune modification du code, aucun Chrome, aucun app/PR/main. Aucun motif de durée de vie inventé.

## Modèles réels et méthode
Base laboratoire bf4377cc8be28312c9273c478dafa2aa729dd0d4, tree f8954b2534a74b26f2e48798f20048d2591e03e4. Sled GLB SHA256 1cc84151088252a6c1701dfdbc48ed6d37075ae6521a6829de08d634474428fc ; Naufrage GLB 6b195c6af90f3d935d734f3c6928377391dce2aefcf71e213edfbbb0435ff024. `massif-rider.ts` blob 296079945cc9edb2cd459b9cbbcb5e85846410a6 ; `massif-visual.ts` 8797b26fe428308b1dd6df121cbc1722e91931dc ; `heros-rig.ts` 5c118e1b46f1137b781558b4bf62f050d95f8664. Chargement Three GLTFLoader CPU (décodage bitmap seul simulé), `poseMassifRider(scene)` vrai retourné OK, skin Naufragé via `getVertexPosition` puis `localToWorld`, **4844 triangles** dont 1301 dans bande Y [.347,.7]. Pas un proxy humanoïde ; cape non équipée (optimiste : celle-ci ne libère pas d'espace).
- Rider skin AABB x ±.55997, y[.16506,1.86584], z[-.61676,.30721]. Plateau raycast descendu à y.352/.356 m jusqu'à z~.30, à z≥.34 aucun appui aux sept X testés. Le sous-plateau et les patins ne sont pas un support de sac sur le plateau.
- Grille centres **1cm** sur toute enveloppe sled x[-.36,.36], z[-.53,.55]. Boîte axis-aligned, largeur X / profondeur Z / hauteur Y. Pour chaque rectangle, neuf raycasts (3×3) sur le vrai GLB, chaque support y[.345,.36], étendue haute ≤.01m. Base Y au max des supports; 5mm de garde latérale et supérieure. Intersection boîte/triangles skinnés exacts (filtre accélérateur bbox par triangle, puis Box3.intersectsTriangle). Cache 13 965 raycasts uniques. Pas d'asset additionnel, pas de collider modifié.

| W×D×H m | Centres avec appui | Centres sans intersection rider |
|---|---:|---:|
| .32×.24×.20 |869|0|
| .28×.18×.15 |1203|0|
| .20×.14×.12 |1783|0|
| .16×.10×.12 |2032|0|
| .16×.12×.08 |1970|0|
| .10×.10×.08 |2434|0|

La première recherche avant uniquement (x[-.22,.22], z[.12,.37], marge5mm) était déjà négative sur toutes les tailles. La grille entière inclut arrière/côtés et volumes jusqu'à un sac minuscule ; aucun emplacement utile. Ce n'est pas une preuve analytique toutes orientations continues ou sac déformé, mais un échec géométrique robuste de ce candidat. Une boîte de 0,8 litre ne serait de toute façon ni credible pour 6 unités de bois/pierre ni lisible sur mobile. Ne pas réduire le sac jusqu'à invisibilité, déplacer siège/repère de collision ou dessiner le fret à travers les jambes.

## Alternative 1 : sac seul comme relais local
Possible à examiner **hors luge** uniquement, pas une promesse de nouveau système : le casier fixe public protège déjà stock contre décès (12 unités, 3 bois + 1 fibre), absent du Massif LAB. Un seul sac étanche retrouvé à côté du chantier, transport à pied avec vitesse normale et vraie prise par rig, dépot/retour local 6 matériaux existants, persistance. Comparer une simple greffe du casier : si les testeurs ne déplacent pas ni reviennent au sac volontairement, choisir le casier fixe plus simple ou abandonner. Aucun besoin de piège/capacité globale réduite, pas de taxe de déplacement. Avant toute création, protocole neutre et bénéfice distinct à valider, planche cotée et rig main/prise réelle, gate DA. Aucun développement ce tour.

## Alternative 2 : futur vrai traîneau-fret
Conception séparée : si plaisir de descente et motif de retour avérés, traîneau dédié avec volume de charge visible et emplacement pilote prévu ensemble dès planche. Plus long/larger **nouvel** asset Blender (pas rack implicite sur l'ancien), support/collision recalculés (moteur actuel quatre patins ±.45/±.32 et rider exact). Variante remorqué à pied (pilote marche) nécessiterait un nouvel owner de pose/collision ; pas de raccourci ni pseudo-simulation. Conserver luge historique intacte. Choix entre marcher et utiliser fret justifié par activité, jamais par ralentissement artificiel. D'abord réelle couche native Massif v11, route/owner/CAS et neutralité testée. La spécification c9fef32b reste une hypothèse, pas un plan d'intégration accepté.

**Recommandation parent :** laisser le fret sur luge actuel abandonné ; privilégier découvertes, vraies activités, refuge et retour volontaire. Aucun asset sac/planche artistique créé puisque gate non franchi.