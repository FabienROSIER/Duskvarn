# .123 — revue indépendante, preuve réelle Cape doublée (LAB)

Source GitHub `7f88be2ed7e1b31a6aed9e0fe278cdc10149b5fe`, arbre `d61c075d0c2e78e2a6ed0b60f05b211ad928c704` attesté par checkout local de même arbre et ls-remote exact. Parent planche prospective `333744d0e55f1e3b9e446c56921f80d0c9c96c5b` ne contient que DESIGN et SVG original avant sculpture, SHA256 du dessin `87bff8572d5b0844a16aafa42bb8fc8625137c23918528f100658be6dc6fbe44`. Historique .122 `5e3ec4fd`. Il ne s'agit pas d'une preuve rétroactive de la première cape historique.

## Revue source et vraie géométrie

Parse indépendant des deux GLB de l'historique Git : 464 sommets exportés (336 positions uniques), 388 exportés / 298 positions uniques modifiées, maximum 0,0670990178 m. AABB X ±.479→±.501 (+2,2 cm par côté), Z max .292→.324 (+3,2 cm), min Z .35 mm plus bas ; Y min +3,52 mm et max inchangé. POSITION/NORMAL modifiées, UV et indices bit-identiques, 2016 indices / 672 triangles. Nom CapeDoublee, seule primitive et seul nœud identité, aucune animation ni squelette ajouté. GLB SHA256 `6df3061befa26dc129203ff2c8c6511ef87500a5dd0b8f9f9a62e5e733aaa37a`. L'unique asset runtime modifié est la cape ; les sources du héros, hache, pic, semelles, ancrages Grip, Spine et gameplay/carnets sont intégralement inchangées. La vraie scène GLTF est montée sous Spine avec matrice de pose de référence fixe ; les trois tests CPU de la cape comparent Grip_R/L et Sole_R/L à la même pose sans cape, avec marche, geste et assise. Pas de requête si non équipée. Le statut interne hérité `secours` signifie que le vêtement d'origine du vrai personnage reste visible, cape absente (`cape.visible=false`), non une fausse cape procédurale. Le vêtement déjà acquis reste thermiquement natif même en panne/retard. Aucun changement de ce comportement ni de son libellé interne.

Studio avant/après inspecté : les grandes îles ocre qui traversaient la surpièce disparaissent nettement de face, les straps/sac et long pan restent lisibles, un petit liseré au col demeure. Les poses observées n'établissent pas l'absence totale d'interpénétration en mouvement. Le vrai jeu est inspecté à zoom, cueillette, marche et en canot nocturne ; le mantelet teal est perceptible, plus sombre en mer. À l'échelle du jeu on ne peut pas évaluer toutes les jointures ni prétendre une amélioration exhaustive des FPS.

## Vérification cloud, zéro modification source

Build 76 fichiers, manifeste canonique avant et après test `d57c56cf420faca1adfba2ce2330317e9a7f9ffe658f2e54bbfd2c85fc10863a`. 724/724 natifs, 49 CI (27+22) dans le dossier de build exact. Inventaire 538/177, SHA `6b62de422fbac9331ee77e32612bc806a7ac2f980b928c47253ec152ec645cc0`. Aucun navigateur en parallèle ; binaire Chromium cloud, un worker, zéro retry, aucun PC local. **6/6**, 1,2 min, mêmes tests non modifiés :

- ✓  1 tests/cape-doublee.spec.ts:6:61 › Cape doublée : chargée (14.0s)
- ✓  2 tests/cape-doublee.spec.ts:6:61 › Cape doublée : refusée (11.4s)
- ✓  3 tests/cape-doublee.spec.ts:6:61 › Cape doublée : tardive (17.5s)
- ✓  4 tests/cape-doublee.spec.ts:98:1 › cape de nuit : assise et premiers coups d’aviron en vrai canot (13.3s)
- ✓  5 tests/heros-browser.spec.ts:5:1 › le héros Blender apparaît en jeu et le vrai manche conserve une marche fluide (8.0s)
- ✓  6 tests/heros-browser.spec.ts:106:1 › une partie reprise au large charge directement le héros Blender sans attendre le quai (3.9s)

Le test absent atteste aucune requête / data-cape none avant achat ; refus/retard conservent acquisition et protection, aucune géométrie de cape non authentique ; réussite/retard montrent vrai GLB, récolte +1 fibre, déplacement et reprise ; test nocturne voit vraie rame, déplacement du canot et cape encore équipée. Deux voisins héros marche et reprise au large verts. Log originel SHA256 `dc2a59d24b5f8baa4013a3ae5bf4aa8163c2e7a19fd16a5e2e7e6d5f97debd81`.

Captures originales conservées dans ce lot uniquement comme preuves :
- [Sans cape](proofs/qa123-cape-independent/01-sans-cape.png) SHA d53f982c7a47b86bf19ee7c417e5e70514699c0b1d75bde30ae7a2009c674b9c.
- [Cape véritable en zoom](proofs/qa123-cape-independent/02-cape-zoom.png) SHA 89549559b95e0a5d8fe7018c100b8073170e3e1d0e0b56363ce95481fa9442e3.
- [Vrai canot en mer de nuit](proofs/qa123-cape-independent/04-cape-en-mer-de-nuit.png) SHA f380c5f94761d0bafef3c6c73daf3df8200a5daabdca9486e226c4f9b80c4045.

Candidat LAB seulement, pas de PR/merge/publication, pas de claim de validation navigateur intégrale. Convergence sur correction .118 puis nouvelle gate exacte toujours requises.
