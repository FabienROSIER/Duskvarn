# Audit des origines artistiques — .119+UI exact et lot .120 optiques

Base 6b88e54bf27c4edf149e28134da1adb6a37e4d7a, arbre 238b6c50ce8e8be74d4b312f38bd10bd31f335a3. Source relue dans clone exact, pas de Chrome. Le fait qu'un objet utilise un vrai GLB et qu'il soit désormais impossible d'afficher son ancien proxy n'établit PAS qu'il dispose de la planche originale préalable exigée le 22/23 décembre. Deux axes séparés : rendu runtime et provenance de la création. Ne pas confondre texture/atlas ou capture de rendu après le modèle avec planche artistique originale avant modèle.

## Audit runtime des secours et objets

Les 23 documents QA-SECOURS couvrent 22 familles/étapes (ponton correctif distinct, matrice globale, résiduel ressources). En retraçant les usages effectifs dans render et les loaders, voici les branches restantes: Mur/foyer/toit/voile, potager/scierie/ateliers, héros/hache/cape/pic, Fend-Sel/Lisière/Patelle, vestiges/refuge/stèle, ressources/entaille/fragments/récif, canot/quais/ponton, treuil/caisse/toile/corde, stations/bac/câble/contrepoids/carrelet, Fours/ferrures, Cité/Aulnaie/gestes/Halle, calcaire/poissons/optique. Maillage observable vient d'un GLB dédié au format contrôlé, d'une variante GLB Rivage exacte montée après validation, ou d'accessors GLB authentiques décodés statiquement. Ancres vides ou pause locale à l'indisponibilité ne sont PAS des modèles de remplacement. Les données baked des ressources/Rivage, stèle, treuil, débris et corde sont des données extraites (tests comparent vrais octets GLTFLoader), non des générateurs 3D du moteur. Câble est segment Blender x18 transformé selon vraie courbe; stations et fret du bac sont vrais meshes GLB; ponton Goulet et Quai Cloches vrais modules. La pose/échelle/animation et la fusion d'instances GLB ne recréent pas de topologie procédurale.

À la base exacte .119, seul reliquat ambigu matériellement visible permanent confirmé dans render seaMarks, alors lignes 843–855 : deux cubes (verre ambre et ruban inférieur) pour chacun des deux fanaux, trois beams cubiques par fourche, un octaèdre doré par losange. Le document QA-SECOURS-AMERS-RECIF les classait historiquement FX, mais lampMat est MeshBasic OPAQUE, la géométrie fait partie permanente visible du fanal/de la balise. La règle stricte motive la conversion .120; aucune autre primitive d'objet effectivement montée identifiée dans les sources relues. Les vrais corps des balises `lantern/fork/diamond` déjà GLB Rivage ne sont pas changés. Les optiques distinctes Cité/Aulnaie du lot .113 sont déjà vraies.

Ne pas confondre les fonctions `shoal-visual.ts:147/165` basaltSliver/bentTuft avec un repli visible du jeu : le seul appel production de makeShoalVisual dans render passe toujours `shoalModels` rempli d'accessors Blender synchrones. Ces anciennes branches sans models servent aux tests de relief; elles ne sont pas un modèle runtime monté. Autres géométries programmées légitimes : terrain (relief et hauteur), mer/shader, écume, ombres, pluie, poussières/air, étincelles, flamme/forge, copeaux éphémères d'impact, halo contrepoids et marquage craie/cercles UI. Aucun fait sur le rendu navigateur réel de .120 n'est revendiqué avant recette.

## Inventaire de fichiers source artistiques

42 fichiers .blend sur .119+UI exact (43 après OptiquesMaritimes.blend). 40 GLB dans le vrai build .119 (certains autres GLB source sont baked ou résiduels, pas une correspondance 1:1). Les 15 familles nouvelles ou révisées post-consigne disposent de planches originales dans cet arbre; historique de planche seule vérifié sur les 13 références ci-dessous quand identifiables. Les 3 autres familles à archive présente ont leur antériorité attestée par README/source de lot mais non re-vérifiée via commit séparé dans cet audit. Aucun conflit ne prouve que la planche est postérieure; aucune validation rétroactive inventée.

| Famille source | Planche originale(s) dans l'arbre | Vérification d'antériorité disponible |
|---|---|---|
| Ateliers.blend | art/da-public-2212/ateliers/planche-ateliers.svg | GitHub 5763c0cd, commit board seul |
| CalcaireDetache.blend | calcaire-detache/planche-calcaire.svg | deda4729, board+design seuls |
| CordeTreuil.blend | corde-treuil/planche.svg | 3200e036, board+design seuls |
| Debris-Rivage.blend | debris/planche.svg | 9a84bb33, board seul |
| HalleCite.blend | halle/planche-halle.svg | e758a68e, board seul |
| OptiqueAmers.blend | optique-amers/planche-originale.svg | 0681dc43, board seul |
| PoissonVeillemer.blend | poissons-veillemer/planche-originale.svg et planche-correctif-gabarit.svg | d767b865,94b2a65a deux commits board seuls |
| QuaiCloches.blend | quai-cloches/planche-quai-cloches.svg | ae8d9dcc, board seul |
| Cable.blend | art/cable-goulet/planche-originale.png | 957372ad, PNG+design seuls |
| OuvragesAulnaie.blend | aulnaie/planche-ouvrages.svg | bdd2322a, board+design seuls |
| CiteOuvrage.blend | art/da-public-2212/planche-cite.svg | 751460c, 3 boards+design seuls |
| BeteLisiere.blend | planche-lisiere.svg puis lisiere/planche-poses.svg | initial 751460c confirmé, chronologie planche 3 poses attestée README |
| ConstructionBois.blend | construction/planche-construction.svg | README atteste commit avant modélisation, SHA de ce commit non revérifié; Mur I historique distinct |
| GestesGoulet.blend | aiguilles/planche-gestes.svg | README atteste commit avant génération, SHA de ce commit non revérifié |
| OptiquesMaritimes.blend | optiques-maritimes/planche-originale.svg | cba24ceeb524c9b7cbb0080a1bc4e89805820174, board+design seuls vérifiés AVANT Blender |

### Historiques avec référence présente mais preuve stricte insuffisante
- **Rivage.blend** : `art/rivage/references.jpg` décrit 4 captures .1.9, `exporter.py` fabrique les volumes dans Blender (fonctions pole/ring/gem et géométrie). Vrai mesh GLB baked authentique mais ni planche prospective originale selon nouvelle consigne ni preuve de modélisation manuelle créative vérifiée. Sous-familles encore utilisées par données extraites : tronc/cime/souche, bois/pierres/fibres/baies, herbe/galets/basalte/touffe, amers/récif, stèle et trio treuil/voile/caisse; variantes empruntées mur/toit/foyer lors du chargement dédié. En cas de re-author, traiter par lots de silhouettes et préserver les contrats de matrice/budget et les vrais gabarits.
- **Hache.blend** : `art/hache/references.jpg` capture de l'ancienne hache procédurale .1.8; pas une planche originale prospective. Source éditable et atlas attestés, runtime vrai GLB, aucune affirmation de nouvelle conformité.
- **Casier.blend** : `art/casier/planche.svg` présente, README dit planche préalable, mais ordre commit séparé non établi par ce relevé. Chercher la preuve source avant de décider une refabrication, ne pas jeter une planche potentiellement conforme.

### 25 sources .blend historiques sans fichier de planche original identifié dans cet arbre
Liste exacte par dossier (ne pas inventer de preuve a posteriori; récupérer planche antérieure si disponible, sinon refaire **seulement** ces familles non certifiées, planches prospectives avant nouveaux modèles). Les sources restent .blend/GLB véritables, et les textures originales présentes; il ne s'agit pas d'affirmer que le modèle est un proxy runtime:

- Acteurs/équipement : art/naufrage/Naufrage.blend, art/cape-doublee/CapeDoublee.blend, art/pic-carrier/PicCarrier.blend, art/fend-sel/Fend-Sel.blend, art/patelle-de-veille/PatelleDeVeille.blend. README décrivent planche interne, capture, ou dessin préalable mais octets inattestables ici.
- Camp : art/abri/Abri.blend (réemploi), art/voile-refuge/VoileRefuge.blend (planche reste audit), art/foyer/Foyer.blend, art/mur/Mur.blend (SHA planche interne non distribuée), art/etabli/Etabli.blend, art/potager/Potager.blend, art/scierie/Scierie.blend. Garder variante vraie jusqu'à nouvelle source qualifiée.
- Monde/ressources : art/refuge-roche/Refuge.blend (capture), art/reserve-basalte/ReserveBasalte.blend, art/ressources-rivage/Ressources-Rivage.blend (reprise volumes Rivage), art/vestiges/Vestiges-Rivage.blend.
- Nav/transport : art/canot/Canot.blend (géométrie Rivage), art/quai-rivage/Quai.blend, art/ponton-goulet/Ponton.blend, art/treuil/Treuil.blend (SHA planche interne non incluse), art/stations-cable/Stations.blend, art/bac-cable/Bac.blend, art/carrelet-goulet/carrelet-goulet.blend et art/carrelet-goulet/contrepoids-goulet.blend (planche raster interne commune), art/fours-cloches/Fours.blend (four/ferrures/objets d'atelier).

Priorité de re-author si preuves originelles introuvables : 1 héros/outil et créatures (identité et danger), canot; 2 Rivage/ressources (monde fréquent), mur/abri/foyer/établi/production; 3 ruines/refuge, équipements de navigation et atelier rares. Un remplacement nouveau doit suivre la planche originale avant Blender et vraie recette cumulative sans diminuer couverture. Aucune prétention universelle « 100 % conforme planches » jusqu'à résolution des preuves historiques.
