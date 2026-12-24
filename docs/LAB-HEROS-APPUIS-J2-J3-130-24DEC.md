# LAB futur .130 — appuis visuels J2/J3, dessus plats corrigés dans le périmètre des tests

Base exacte `64acf66a7b5ab596c239716fa05064c0ba99205d`. [Audit géométrique authentique J6 antérieur](https://github.com/FabienROSIER/Duskvarn/blob/ba9080d91786a92588e342d459a6f3fc68be0437/docs/QA-J6-ENVELOPPE-HEROS-ANIMEE-24DEC.md). Ce lot indépendant vise seulement la pose des semelles du héros sur les ouvrages J2/J3 existants. Pas de J6, nouveau modèle, modification du joueur physique, sauvegarde, coût, combat, déplacement, menu, version ou PR/main.

## RED réel avant la modification

Tests-first scellé `7e4410626efcc36075831d143b2c25154bc8b7c9`, arbre `d6c33a5e4be115248491ccc6e658dc18217fc2d9`, parent unique base64acf, seul fichier tests/hero-foot-support.test.ts (blob `bc5f0f316e79a24f7b07557ff89d27e914d95c1c`). **0/4** attendu sur runtime exact non modifié avec le test final renforcé. En l'absence du nouveau port, les tests du rig appellent réellement l'ancien gait, ne s'arrêtent pas sur le seul symbole absent. Deux ouvrages réellement payés (seed42, J2 -20,9,a3π/2, J3 -18,5,7,5,a0), montées/arrêts/descentes natifs à60Hz, vrai héros/équipement II, variante mouvement réduit J3. Les stocks/équipement de départ sont des fixtures explicites, la construction/rampe/extension est réellement débitée via les fonctions natives.

Les GLB réels passent par GLTFLoader/inspect rig/pack (texture CPU sans pixels seulement, pas une preuve transport ou WebGL). Chaque vertex référencé du SkinnedMesh Naufrage : getVertexPosition puis matrixWorld, hauteur du dessus ou de la pente **sous son X/Z** par oracle géométrique indépendamment du nouveau port. Même mesure sous Sole_L/R ; comparer par surface de l'acteur et support sous chaque vertex. Tolérances définies avant correction pour les échantillons de plateau : mesh ≥−.02 m, semelle ≥−.015 m. RED baseline : J2 dessus −.151104 m, J3 parent −.156130 m, extension −.155075 m, J3 réduit parent −.109816 m.

## Correction minimale et cause du résidu

- `world.ts` ajoute seulement la fonction lecture `visualFootSupport(s)`. Autorité : J2.on réellement occupé au Rivage, identité d'ouvrage et rampe valide, plans natifs `j2Plan/j3Plan`, part de surface et position root valides selon `footHeight`/`terraceHeight`. Retourne le dessus/rampement sous le X/Z exact demandé dans les empreintes **entières** des dalles/rampe payées (pas le domaine contracté du centre acteur). Hors empreinte, sol, état/owner périmé, mer, autre rive, centre invalide : pas de hauteur substituée. Aucun nouveau champ natif/persistant, ni haut global du terrain.
- `render.ts` transmet le callback de cette frame uniquement pour acteur terrestre du monde (pas excursion/Cloches ni navigation). `heros-blender.ts` l'utilise comme première option de la sonde de chaque pied; fallback exact `ground(x,z)` d'origine, également en assise. Root et gait natif, longueurs, stride, hips, gear, collisions et save intacts.
- Callback seul lors de première tentative : J3 plat satisfait les critères, mais J2 deck/deck reste **RED −.0279406 m** (frame26, vertex2711 au portail, position −19.286227,3.807906,8.816472 ; root haut3.835846 et pieds au-dessus de +.02, semelle arrière x−19.081227 sur la rampe). Le toe-roll historique du pied libre fait franchir le changement de niveau à la botte. Essai local neutralisant le roll uniquement si support du pied diffère du niveau du root a rendu J2 plat GREEN; pour éviter de perturber le gait sur la rampe, la version finale limite ce cas au root natif **deck/extension**. En terrain ordinaire, sur support horizontal de même niveau et root sur rampe, roll historique inchangé. Pas de nouvelle animation hors ce point, pas de réajustement des coordonnées.

## Mesures finales : 4/4 ciblés GREEN, rampe non résolue

| Parcours / surface acteur → support sous vertex | Ancien minimum mesh (m) | Nouveau minimum mesh (m) | Nouveau minimum semelle (m) |
|---|---:|---:|---:|
| J2 deck→deck | −.151104 | +.002469 | +.020000 |
| J3 deck→deck | −.156130 | +.012751 | +.020000 |
| J3 extension→extension | −.155075 | +.012702 | +.020000 |
| J3 deck→extension | −.111621 | +.020000 | +.116035 |
| J3 extension→deck | −.106847 | +.020000 | +.020000 |
| J3 réduit deck→deck | −.109816 | **−.008485** | +.020000 |
| J3 réduit extension→extension | −.109816 | +.020000 | +.020000 |
| J2 rampe→rampe | −.385854 | −.125578 | −.028831 |
| J3 rampe→rampe | −.333956 | −.126151 | −.027886 |
| J3 réduit rampe→rampe | −.248498 | −.083383 | +.020000 |

La variante réduite conserve un résidu de 8,5 mm au portail (dans la tolérance 2cm préétablie, **pas** un contact absolument sans intersection). Rampe améliorée sur ces trajectoires mais **le critère d'absence de pénétration en pente reste RED** : vraie pente sous chaque vertex, pas seulement la hauteur au centre root. L'assertion de rampe est strictement un témoin de non-régression de min mesh vs ancien, aucun succès de contact complet de rampe revendiqué (trajet, appui, chevauchement de triangles continus et rail non universels). Suite future distincte : adapter l'ancre de marche et l'orientation de botte à la pente/support actif avec contrainte longueur et transition; véritable clip des triangles contre dessus, ne pas augmenter/abaisser root, masquer ou redimensionner le mesh. J6 ne doit pas être annoncé validé avec ce correctif.

Chaque frame compare les octets natifs sérialisés des deux parcours ancien/nouveau, y du carrier inchangé; vérification API hors empreinte/ownership en mer et autre rive, callback ancien invalide, query pur. Témoins sol : mêmes marqueurs réels et hash SHA256 de tous vertices des meshes visibles au sol avant la montée, puis à l'arrêt après réelle descente. Mêmes octets exacts. La mesure est échantillonnée (vertices dans empreinte, pas un test de collision continu de tous triangles); ne pas extrapoler à toutes postures/pentes/angles/vitesses/équipements.

## Qualification CPU cloud et limites

- RED final **0/4**, GREEN final **4/4** avec même blob de test renforcé. La comparaison ancien sans port et nouveau avec port donne les mêmes métrages natifs et les mêmes témoins sol, seul l'appui visuel change. [Mesures compactes par cas et SHA256 des journaux bruts](proofs/hero-foot-support-130-24dec/verification.json).
- Full native **975/975** (971+4), zéro échec/skip/TODO ; 60/60 CI locales ; typecheck/build PASS ; inventaire Playwright **612/197** byte-identical à .129 (pas d'exécution E2E). Aucun fichier workflow/config/version/art/renderer géométrie modifié. Trois chemins runtime seulement : `src/world.ts`, `src/render.ts`, `src/heros-blender.ts`.
- Pas de Chrome, pas encore de preuve visuelle GPU, pas de PR ni production. Après allocation distincte, vérifier vraies montées J2/J3, reprises, descente et vue latérale des pieds, portrait/paysage/PC, tout en conservant gardes d'actifs et anciennes missions. Ne pas élargir le lot à J6 ou à une correction de rampe approximative.
