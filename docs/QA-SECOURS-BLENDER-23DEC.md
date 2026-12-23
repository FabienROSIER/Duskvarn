# Audit et lot Mur I — secours procéduraux, 23 décembre

**Laboratoire, jamais publié.** .110 db25a0ba0e7dffc4c177a5cc6cb626ad7bbde13a (arbre d423b41c) et .111 candidate eb0aef3f3e5a3e5a7e51825ba2acac189e3e96c4 (arbre fb024a12) : audit statique render, loaders, helper scenes, comparaison des src sur GitHub puis re-fetch du candidat exact. Aucun navigateur utilisé dans ce lot. Ce recensement est statique, ne prouve pas l'absence de proxy visible sur toutes scènes.

## Matrice de remplacement

Un maillage nouveau = planche originale scellée **avant** Blender, source éditable, atlas, GLB, contrat d'enveloppe/pivot, budget et contrôle visuel. Les anciens README affirmant une planche non archivée sont une preuve partielle, pas de certification rétroactive. Réutiliser un vrai modèle existant documenté (sans fabriquer un nouveau maillage) quand son gabarit est démontré; l'indiquer explicitement comme Blender provisoire. Ne pas masquer un obstacle, une menace, un outil ou un repère indispensable en laissant simulation/actions tourner sans garde. Relief/terrain/collision et disposition des instances par seed autorisés; pluie, ombre de contact, écume, flamme, particules, halo ou cercle de pose sont des effets/UI, pas des modèles d'objet. Les pièces solides des balises et lanternes ne sont pas assimilées à des effets.

| Famille/usage source | Proxy / modèle normal restant | Remplacement et garde |
|---|---|---|
| render.makePlayer, animateActors, heros-display | corps/bras/bottes/manteau/hache Clay avant héros prêt ou échec, permutation arrêt/embarqué | naufrage.glb, attente sûre et reprise volontaire; ne pas cacher héros sans garde |
| heros-blender: axeTemplate, loadAxe | clone hache Clay même avec héros Blender tant que GLB absent | hache.glb, Grip_R; ref ancienne capture procédurale (aucune prétention nouvelle planche); bloquer geste armé ou pause sûre si absence |
| heros-blender: Cape/Pic | surpièce/pic réellement absents si GLB manque, labels secours même si aucun proxy spécifique; vieux manteau Clay si héros non chargé | cape-doublee/pic-carrier.glb, absence explicite, retry, effet chaleur/inventaire natif conservé |
| render.makeIntruder/preloadFend | corps/halves/ankles Clay, swap en phase sûre, pas retry dédié | fend-sel.glb, garde combat et timeout/retry/late disposal, ne pas supprimer warning au sol |
| syncPatelle | Patelle Icosa, relique Icosa | patelle-de-veille et vestiges-rivage.glb; deux états distincts et garde menace/interactions, retry |
| Lisière | aucun proxy dans .110/.111, absence gardée | préserver état timeout/retry et garde existante |
| knot, leaf, stump, dryWood, shalePile, fibre, berry; slots | Clay initial; loadRivage remplace toutes cibles géométriques sauf cutMark; ressources-rivage change alive, pas spent/cime | Rivage + ressources-rivage, charger/valider avant interaction, garder cime/bois coupé/collision/repère récoltable |
| cutMark | deux beams Clay **toujours** sur arbre vivant non décoratif, pas tranche de souche coupée | lot normal distinct, matérialiser indice récoltable sans le perdre |
| bladeTuft/beachShard; decorate | herbe/gravillons Clay avant Rivage ou échec | déco uniquement, vraie géométrie après chargement, absence temporaire annoncée |
| shoal-visual basaltSliver/bentTuft | basalte/herbes runtime avant Rivage; instances décor seed | vraies cibles de Rivage, indisponibilité déco explicite, pas de nouveau collider |
| sites / landmarkModels refuge, apron, stèle, ruines | Ledge/stele Clay init puis Rivage, pierres apron et recouvrements peb/sharp/ruines SplitRock/Cap/Chip restent normaux avant dédié ou loin | refuge-roche/vestiges-rivage; lot normal fragments distinct; garder vraie protection/collision, absence proche = garde |
| seaMarks/sites récif et rochers | reef Rivage après load, recouvrements peb/sharp normaux, init Clay | lot fragments normal distinct; écume VFX conservée, silhouette de récif réellement lisible |
| sites/syncQuay bois quai Rivage et épave | piles/ribs/traverses Clay, planks/wreck Rivage puis dédié | quai-rivage.glb avant embarquement/interactions, vraie emprise et save |
| landmarkModels/syncSites treuil, voile, caisse, corde | Clay init, Rivage puis dédié; corde solide Box dynamique | treuil-rivage; corde connexion d'ancres fonctionnelles, si stricte substitution section Blender étirée (aucune modif trajectoire) |
| skiff-visual/preloadCanot | hull et avirons procéduraux init, 3 cibles Rivage puis dédié, race transport à vérifier | canot.glb; vrai Rivage provisoire seulement après validation, pause sûre si deux absences (quai et mer), conserver assise/gestes/eau |
| wall/ghost/syncBuildings | Mur I Clay init puis Rivage puis mur.glb; Mur II vrai Mur I dédié temporaire ou absence protégée | **lot de ce commit**, voir dessous |
| Porte | aucun proxy; garde 6m et refus pose | préserver construction-bois.glb |
| roof/preloadShelter/preloadRecovered | frame/cloth Clay puis Rivage, abri/voile dédiés, fantôme aussi | abri.glb/voile-refuge; vrai Rivage provisoire déclaré si gabarit exact; garde thermique et collision, voile/raycast |
| hearth/ghost | pierres/bois Clay init puis Rivage puis foyer.glb; flamme VFX | vrai foyer/Rivage provisoire, pas de paiement sans réel base, conservation chaleur native |
| farmParts/syncBuildings | potager/plant/flax/baies et scierie/pile/lame Clay, aucun substitut Rivage pour ces postes | potager/scierie.glb, garde pose/proximité, animation réelle des récoltes et lame |
| Établi/casier/caillebotis | .110 ancien proxy banc/crate, .111 slots vides et vraie variante I temporaire pour II | .111 résout famille; ne pas réintroduire proxy, garder tests absence/dépense |
| seaMarks/applyPier Goulet | legacy stringers/piles/boards Clay | ponton-goulet.glb, vérifier avant accès/accostage, préserver marqueurs |
| shoreFox | shalePile init, vrai ressources-rivage puis réserve dédié | reserve-basalte, secours réel ressources si enveloppe vérifiée |
| cable-visual stations/basket/fret | beams/blocks, basketGeometry, 4 Icosa pour fret; Sag Tube tether normal connexion dynamique | stations-cable + bac-cable (Basket/Stone1..4), Rivage basket provisoire si valide; ne pas confondre charge visuelle et quantité native |
| carrelet-scene | Dodeca contrepoids, Box bois et boom jusqu'à réussite Promise.allSettled; pas de retry après erreur | carrelet-goulet/contrepoids-goulet, retry individuel des deux et garde bloc/acte; halo/sillage VFX conservés |
| fours-visual | four boxes/torus/cinders avant GLB, feu Cone effet | fours-cloches; garde vraie interaction forge et timeout |
| ferrures-visual | Cylinder stem et Box plate avant FootStem/FootPlate, pending sans retry | mêmes vraies pièces GLB, garder matrices sol/teinte fantôme, garde pose/appui |
| Cité/Aulnaie/gestes .110/.111 | slots sans géométrie de secours; lampe cadre Clay et verre Box, cadre remplacé par vrai GLB quand loadedParts, verre solide encore modèle | garde proximité/actes à auditer malgré absence proxy; vraie lanterne sans faux volume, lumière comme effet |
| seaMarks balises/lanternes | poteaux/fourche/acorn init avant Rivage, glints box/beam/acorn normaux sur parties solides | vrai Lantern/Fork/Diamond Rivage, distinguer lueur et volume solide; préserver repérage sans faux waypoint |
| Halle/jardins/toitures, quai Cloches, lames/Aiguilles, banc poisson | modèles normaux indépendants | lots DA séparés (autres agents), ne pas modifier ici |
| coastline, sea, shoal relief, Cloches relief, rain/sparks, air, chalk, shadows, halo, chips éphémères | générés au runtime | terrain moteur, pose seed, signaux, effets autorisés et distincts des assets |

## Lot minimal Mur I, architecture et preuves

Le README art/mur établit le mur dédié comme identique triangle orienté par triangle orienté au panneau Rivage.blend; géométrie 1654 triangles, X ±1.385, Y −.220..2.230, Z −.195..0.265. Le GLB texturé SHA256 06d9e28afca32d7d2a1309b64466a69db5924798af35b015deace74f1a3ff08a existe. La planche intention interne ancienne SHA 745444b87196fa526d49c04c49865c466ecee0cf1f40fc263fcf27ffcce11c21 n'est pas archivée. Ici aucun nouveau modèle fabriqué ni nouvelle provenance revendiquée.

- Supprime wall() Clay, BufferGeometry initiale vide qui ne reçoit que le vrai panneau Rivage après validation atomique. Le loader vérifie le contrat dédié Rivage, attributs, index, dimensions et pivot. Le test existant mur-modele vérifie la même topologie et normales triangle par triangle des vrais GLB. Pas de modification world, place, coûts, collisions, semences, sauvegardes.
- Statut explicite rivage (vrai Blender provisoire), blender (dédié), chargement/indisponible. Fantôme masqué quand aucun réel panneau, anneau validité UI gardé; paiement refusé par checkBuild/applyBuild si absence. Vrai Mur I provisoire peut aussi couvrir le gabarit d'un Mur II existant; distinct du rendu spécifique II.
- Garde native de proximité 6m et rive active inclut Mur I quand aucun vrai modèle, sans changer l'ancienne logique portes/Mur II. Pause sûre, contrôles et sauvegarde périodique gelés, retry depuis Pause, reprise volontaire. Dedicated timeout 12s (helper constructionDeadline existant), URL d'essai distincte et disposal réponse tardive, same geometry/material ownership.
- RED natif reproduit Mur I ancien non gardé (assert false!==true); GREEN. RED contrat Rivage absent; GREEN refuse cube recoloré et panneau hors dimensions, accepte les octets du vrai GLB. Tests historiques mur-browser maintenus, **deux changements de label** secours→rivage et UI Blender Rivage provisoire sans changer rotation, poses, jonction, coût, reload et retry. Deux parcours ajoutés : double refus sans débit puis retry/pose, double refus carnet ancien puis pause/mouvement bloqué et reprise délibérée. Listés mais non exécutés Chromium (créneau réservé). Attention : toute autre attente E2E révélant un vrai modèle indisponible doit être diagnostiquée, jamais désactiver la garde pour un test.
- La charge réelle et la copie des géométries partagées ont une validation statique/moteur ici, pas encore recette tactile/navigateur intégrale. Pas de qualification de publication.

Priorité suivante: gardes acteurs/ennemis et constructions, puis bateau/repères, ressources et poste de production, câble/carrelet/forge/ferrures; re-audit source lors des cumulatives. Aucun code de production de ces familles dans ce lot.
