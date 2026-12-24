# LAB futur .130 — contact visuel rampe J2/J3 à partir du vrai rig

Parent visuel plat exact `e820757ca627a55a69f2dced61277f6115afda6f` (voir [preuve précédente](LAB-HEROS-APPUIS-J2-J3-130-24DEC.md)). Tests-first distant `61639c12cc145e4a2028c2c7b747d1ec8711e5f5`, arbre `35e735f9cb88cbdc688e6b75b317577c88593c2f`, parent e820, seul test modifié blob `ea820b3d2a18b2e4b1c39913f465a9132eeebc75` (4 anciens critères plats conservés, 3 ajoutés). Aucun code du jeu natif modifié hors port de lecture déjà utilisé par le renderer. Pas de nouveau maillage, J6, version, PR/main ou publication. Cloud CPU uniquement.

## RED réel : un marqueur de semelle ne suffit pas

Sur le vrai parent e820, **0/3** nouveaux tests rampe réussis, avec mêmes critères mesh ≥−.02 m et semelle ≥−.015 m. Le vrai parent possède déjà les 4 tests plats. Les nouveaux tests chargent les GLB réels (Three GLTFLoader, texture CPU sans pixel comme le lot précédent) et évaluent le SkinnedMesh actuel via getVertexPosition + matrixWorld. Les triangles réels sont découpés mathématiquement contre les rectangles X/Z exacts de la rampe et des dalles (la partie visible du dessus, pas le domaine de centre acteur). Minimum de Y moins la hauteur du plan physique sous le triangle : fonction linéaire sur le polygone clippé, extrêmes aux sommets/intersections. Les triangles entièrement au-dessus du plus haut support+.10 sont exclus de ce calcul de minimum, car ils ne peuvent pas le pénétrer. Les vraies semelles Sole_L/R sont également mesurées à leur X/Z exact. Aucune géométrie à rendre créée. Parcours payés seed42 identiques aux anciens : J2 x−20,z9,a3π/2, J3 x−18,5,z7,5,a0, montée, arrêt en haut, retour, repos, 60Hz; J3 aussi mouvement réduit. Aucun changement de trajectoire ni tests assouplis.

| Cas | Triangle min rampe/rampe e820 | Semelle min e820 | Triangle min raccord rampe→deck e820 |
|---|---:|---:|---:|
| J2 | −.125578 | −.028831 | +.015888 |
| J3 | −.126151 | −.027886 | −.009548 |
| J3 réduit | −.083383 | +.020000 | −.080353 |

Le réduit confirme la limite d'un marqueur seul : semelle correcte, botte réelle traverse encore la pente.

## Cause, essais intermédiaires et correction bornée

Dans l'ancien `hero-gait.solve`, le terrain sous la cible est clampé à rootY±.18, tandis qu'une vraie rampe monte .72 sur 1,5 m. Le pied a également une pose neutre horizontale et l'offset cheville/semelle n'est pas orienté. Le premier essai lecture de pente vraie + orientation de cheville/sole + retrait de cible à portée physique a donné 5/7 : les 4 plats et J3 normal réussis; J2 pente encore −.03550, J3 réduit −.05364, bien que leurs semelles sur support mesurées soient à +.020. Résidu causal : les sommets du bout de botte croisent le pied de rampe alors que le **centre de Sole est encore hors de l'empreinte**, sur terrain. Par exemple réduit frame219, sommet local z−2.082286 pénètre la rampe, marqueur z≈−2.298 et root juste à l'intérieur du pied. Une erreur de syntaxe pendant préparation du hull a interrompu une tentative sans exécuter les mesures; corrigée avant les résultats 7/7 suivants. Aucun test affaibli.

Correction finale :
- `world.ts` étend le port read-only `visualFootSupport` e820 avec un échantillon de plan (hauteur et gradient exacts) et la même vérification de propriétaire/empreinte/part/shore/stale. Le callable historique conserve sa hauteur exacte, hors empreinte retourne undefined. Aucun état de jeu supplémentaire. Le plan de rampe provient de la vraie assise native et de .72/1,5, normalisé dans son orientation réelle; plancher reste plat.
- `heros-blender.ts` calcule **une fois** au chargement du vrai rig le hull conservateur de contact de chaque botte : vertices de skin dominés par Foot_L/R au bas de la semelle (relative −.02…+.08), 64 vertices référencés mesurés par pied, 36 uniques X/Z, convex hull **12 coins**, X ±.131/Z ±.22 m, plan bas autour de 0. Le hull est analytique, pas un volume/mesh de substitution. Pas de skinning complet/probe par sommet chaque RAF. La normale locale du support oriente le vrai os du pied, avec l'offset cheville–semelle d'origine après même rotation.
- `hero-gait.ts` : seulement cible sur pente du vrai support, ou acteur rampe et hull de contact qui touche la vraie rampe/son raccord. On échantillonne les véritables plans sous les coins du petit hull orienté; terrain `worldHeight` d'origine aux points hors empreinte. Choisir la hauteur de semelle qui satisfait les appuis du hull + clearance/lift existants (ni clamp de terrain arbitraire, ni hausse du root). Si longueur anatomique hors portée, au plus **8** candidats rétractés vers sole neutre, même contrôle exact de reach; si aucun, solveur borné existant ne fabrique pas une jambe plus longue. Les cibles rétractées ne sont pas déclarées planted. En dehors de ce cas, chemin historique, y compris support plat, inchangé; si hull invalide/moins de trois sommets, fallback historique. Le renderer e820 n'est pas modifié, le port reste purement visuel. Pas de changement de rootY/position/speed, physique, AI, collisions, sauvegarde, coût, missions, taille ou modèle.

## GREEN : seuils rampe/raccord atteints sur ces parcours

Mesures finales du test dans la suite complète, 7/7 cas ciblés (4 plats anciens et 3 nouveaux). Les minima par **triangle clippé** :

| Cas | Rampe→rampe (m) | Rampe→deck (m) | Deck→rampe (m) | Semelle min rampe→rampe (m) |
|---|---:|---:|---:|---:|
| J2 | +.019999954 | +.024697873 | +.045951716 | +.020000014 |
| J3 | +.019999968 | +.020000020 | +.019999909 | +.020000026 |
| J3 réduit | +.020000017 | +.020000029 | +.019999913 | +.020000065 |

Les 4 anciens cas gardent leur seuil d'origine, témoins sol exacts (hash de tous vertices visibles et marqueurs avant et au repos après descente), octets natifs comparés à chaque frame, même montée/reprise/descente. Pas de prétention à un solveur universel ni à chaque angle, terrain, course ou fréquence ; notamment pas de preuve du contact triangle/terrain procédural continu en dehors de l'empreinte, ni rail J6, pas de réutilisation comme preuve artistique. Les anciens critères plats de tolérance ne sont pas remplacés par des assertions plus faibles.

## Coût mesuré de la nouvelle sonde (CPU seulement)

[Script de benchmark reproductible](proofs/hero-ramp-130-24dec/measure-cost.mjs), mêmes GLB, mêmes chemins natifs, 5 répétitions par cas, 190 frames rampe/cas. Mesure `h.update` + `updateMatrixWorld` CPU, hors chargement GLB, rendu GPU, capture et découpage QA; temps mur cloud potentiellement sous charge concurrente, pas un benchmark FPS mobile. Counters déterministes de `planeAt`/height/terrain. L'essai initial recherche à16 avait max158 queries sur J2; final limité à8 et fallback terrain direct évitant double interrogation de support hors empreinte. Mesure bornée effectuée juste avant le garde final hull≥3 (hulls authentiques de12 donc même chemin exécuté; garde final est vérifié par suite complète). Les mêmes digests natifs de parcours sont strictement égaux sur les cinq répétitions ancien/nouveau.

| Cas | p95 update CPU parent→borné (ms) | Max borné (ms) | Max total probes borné | Dont max vrai terrain |
|---|---:|---:|---:|---:|
| J2 | .136→.650 | .964 | 93 | 17 |
| J3 | .063→.093 | .194 | 80 | 9 |
| J3 réduit | .019→.071 | .510 | 54 | 18 |

Continuité mesurée distance max entre deux frames des repères Sole : transition J2 .234906→.232735 m, J3 .229626→.231594 m, réduit .093431→.131996 m. La variante réduite change donc l'appui frontière de ~3,9 cm supplémentaires sur ces samples; ne pas prétendre cinématiquement identique ni interpolation continue parfaite. Max sur rampe elle-même .213547→.199967, .200563→.197207, .095981→.091473. Témoins ground exacts; aucune garantie mobile ou absence universelle de glissement. Vérifier visuellement montée/descente au prochain créneau autorisé.

## Qualification

- Suite complète cloud **978/978 natifs** (975+3), zéro fail/skip/TODO, 60/60 CI locales, typecheck/build PASS. Liste Playwright **612/197 byte-identical à .129**, pas de Chrome ni E2E exécutés. Aucun changement workflow/config/art/runtime de construction, pas de publication.
- [JSON compact : RED, GREEN exact full, métriques benchmark et SHA256 journaux](proofs/hero-ramp-130-24dec/verification.json). Les journaux bruts restent dans le cloud. Reproduire test `node --experimental-strip-types --test tests/hero-foot-support.test.ts`; benchmark `node --experimental-strip-types docs/proofs/hero-ramp-130-24dec/measure-cost.mjs <label>` sur sources exactes. Les résultats établissent un progrès visuel sur ce périmètre, pas la validation d'un futur escalier J6 ni d'une production publique.

## Régression navigateur ciblée ultérieure (source exacte 133d31da)

Source `133d31da1b962f2c2c57a52fe5ffdb605be435dc`, arbre `ff85385dca542797e3db361f793469d06c3fc91e`, build vérifié à nouveau, Chromium cloud uniquement. Un run unique, 1 worker, 0 retry, stop premier RED : **3/3 tests PASS en 207,112 s** (aucun flaky/skip/fail). Trois scénarios historiques repris sans changement. Les trois contextes d'origine sont `reducedMotion:'reduce'` : complément navigateur des tests CPU normaux et réduits, **pas** mesure de toute marche animée en conditions matérielles mobiles.

- J2 PC1280×720, 81,902 s, vrai achat kit/rampe et contrôle du montage 4|1|1, montée par clavier, acteur natif et Y rendu à tolérance historique, vraie reprise, retour sol, démontage pour rembourser exactement stocks/atelier, zéro pageerror. [Haut](proofs/hero-ramp-130-browser-green-24dec/j2-haut-1280.png), [retour sol](proofs/hero-ramp-130-browser-green-24dec/j2-sol-1280.png).
- J2 tactile844×390, 62,797 s, même vraie chaîne avec joystick natif, aucune pose ni débit au simple browsing, reprise/descente/remboursement, zéro pageerror. [Haut](proofs/hero-ramp-130-browser-green-24dec/j2-haut-844.png), [retour sol](proofs/hero-ramp-130-browser-green-24dec/j2-sol-844.png).
- J3 tactile320×480, 60,182 s : aperçu authentique et contrôle géométrie/HUD, annulation sans paiement, vrai paiement extension et montage8|2|1, montée réelle rampe→deck→extension, Y natif exact, reprise haute, démontage refusé sur ouvrage occupé, descente réelle extension→deck→rampe→sol, retour et remboursement exact (ancien J2 4|1|1 restauré dans les données renderer). [Acteur sur extension](proofs/hero-ramp-130-browser-green-24dec/j3-haut-320.png), [carte Camp après remboursement](proofs/hero-ramp-130-browser-green-24dec/j3-remboursement-320.png). La deuxième capture est la carte Camp, pas une vue du rail.

Inspection des originaux : héros authentique visible sur palier et au sol, vraies structures présentes et pas d'absence visuelle anormale. Ces scénarios prennent des captures d'états haut/sol/camp, **pas d'image au milieu de la pente** ni cadrage latéral précis des semelles. Ils prouvent les parcours réels et montages historiques, pas un contact sub-pixel universel. Le contrôle strict des triangles de semelles reste la preuve CPU précédente ; aucune mesure de FPS, de terrain procédural continu ou de toutes les poses n'est revendiquée. [JSON résultats et empreintes des journaux/captures](proofs/hero-ramp-130-browser-green-24dec/verification.json).

Aucune assertion, aucun source/runtime, aucune version ni configuration modifiés par cette recette. Pas de qualification des 612 scénarios en entier, ni production/PR/main.
