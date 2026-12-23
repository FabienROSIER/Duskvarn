# Audit Blender — .110 publique et candidat .111 (23/12/2026)

## Périmètre et preuve

Lecture statique du tree public .110 `db25a0ba0e7dffc4c177a5cc6cb626ad7bbde13a`, tree `d423b41cca69182040d052cb7cc9524fbcc785d3` ; candidat non publié .111 `5ae3091d07317f4b1faf2d67dd51d9aecf9406f7` tree `4d81c64a8698076cee1b61146850b268359d3eed` (clone de preuve local au même tree, pas même SHA). Inventaires obtenus via git ls-files ; lecture des chargeurs et chemins de géométrie réellement utilisés. Pas de nouveau test navigateur, nouvelle génération d'image, modélisation, changement runtime, fusion ou publication. Lire ce document comme **audit de source et de provenance**, non contrôle des pixels d'une session ou garantie de présence de tous les modèles sur téléphone.

Disposition terrain par seed, surface du relief et de l'eau, vent, ombres, animation de squelette, câble reliant des points natifs, UI (anneaux de détection, aperçus colorés, marqueur de coupe), poussière, flamme et éclats de bois = simulation/FX, non objets finaux. Les rochers, arbres, piliers, plantes et poissons distincts de la surface sont en revanche des modèles. Une géométrie Blender exportée puis instanciée, fusionnée, orientée et colorée par le moteur reste Blender ; inversement un atlas appliqué à un proxy runtime n'en fait pas un modèle Blender.

## Inventaire de production .110

32 fichiers GLB dans src/assets, 32 fichiers .blend dans art. Ce sont des familles d'assets (plusieurs maillages par famille), non 32 objets individuels. Le chemin README de chaque dossier explicite export, provenance, source, UV et limites. Reprendre inventaire historique .108 (`art/da-public-2212/INVENTAIRE-PUBLIC-108.md`) sans y confondre captures anciennes, planches prospectives ou atlas. Voici la correspondance exhaustive :

| GLB dans src/assets (.glb omis) | source éditable art/ (.blend omis) | planche/provenance |
|---|---|---|
| abri | abri/Abri | historique attestée, SHA cité, fichier absent |
| bac-cable | bac-cable/Bac | historique attestée non archivée |
| bete-lisiere | da-public-2212/lisiere/BeteLisiere | prospective originale conservée (planche-lisiere.svg, lisiere/planche-poses.svg, branche dédiée pré-modèle) |
| canot | canot/Canot | historique attestée non archivée |
| cape-doublee | cape-doublee/CapeDoublee | historique attestée non archivée |
| carrelet-goulet | carrelet-goulet/carrelet-goulet | historique attestée non archivée |
| casier | casier/Casier | planche.svg conservée et README préalable ; pas preuve indépendante ici de date historique |
| cite-ouvrage | da-public-2212/cite/CiteOuvrage | prospective planche-cite.svg et plan design, branche art |
| construction-bois | da-public-2212/construction/ConstructionBois | prospective planche-construction.svg, commit local ce4c437 avant génération d5ac7ee ; mur II vraie adaptation, porte véritable |
| contrepoids-goulet | carrelet-goulet/contrepoids-goulet | historique attestée non archivée |
| etabli | etabli/Etabli | historique attestée non archivée |
| fend-sel | fend-sel/Fend-Sel | historique attestée non archivée |
| fours-cloches | fours-cloches/Fours | planche préalable non démontrée |
| foyer | foyer/Foyer | intention historique citée, planche absente |
| hache | hache/Hache | references.jpg = capture ancienne, pas planche prospective prouvée |
| mur | mur/Mur | réemploi du maillage Rivage, atlas original, planche préalable non démontrée |
| naufrage | naufrage/Naufrage | historique attestée non archivée |
| ouvrages-aulnaie | da-public-2212/aulnaie/OuvragesAulnaie | planche-ouvrages.svg, planche-ouvrages-goulet.svg, README et branche pré-modèle |
| patelle-de-veille | patelle-de-veille/PatelleDeVeille | historique attestée non archivée |
| pic-carrier | pic-carrier/PicCarrier | historique attestée non archivée |
| ponton-goulet | ponton-goulet/Ponton | source + atlas, pas planche historique disponible |
| potager | potager/Potager | historique attestée non archivée |
| quai-rivage | quai-rivage/Quai | historique attestée non archivée |
| refuge-roche | refuge-roche/Refuge | capture Rivage, planche préalable non démontrée |
| reserve-basalte | reserve-basalte/ReserveBasalte | historique attestée non archivée |
| ressources-rivage | ressources-rivage/Ressources-Rivage | historique partielle, intention citée, planche non archivée |
| rivage | rivage/Rivage | references.jpg est capture ancienne ; lot partagé, pas preuve de planche originale |
| scierie | scierie/Scierie | historique attestée non archivée |
| stations-cable | stations-cable/Stations | historique attestée non archivée |
| treuil-rivage | treuil/Treuil | historique attestée, SHA cité, fichier absent |
| vestiges-rivage | vestiges/Vestiges-Rivage | historique attestée non archivée |
| voile-refuge | voile-refuge/VoileRefuge | historique attestée non archivée |

Ne pas déclarer la conformité rétroactive aux planches des actifs antérieurs sans archive authentifiée. Les 18+ anciens modèles attestés peuvent rester de **vrais GLB Blender** même si la planche est perdue ; priorité à la récupération d'archives ou une révision réelle prospective (ne pas fabriquer une planche après coup et la présenter comme original). Aucune source Blender manquante sur les 32 familles listées, à distinguer d'une planche perdue ou d'un élément de décor sans source Blender.

## Diff .111 non publié

33 src/assets/*.glb (+ gestes-goulet), **34 familles utilisées** car import effectif de `art/da-public-2212/ateliers/Ateliers.glb` dans `render.ts` ; 34 sources .blend. Deux ajouts : `aiguilles/GestesGoulet.blend`, `ateliers/Ateliers.blend`. Planches prospectives dans chaque dossier : branche art Aiguilles log e7a5c64 avant c069606 ; Ateliers log fef78db avant fc1a226 (README atteste SHA distant 5763c0cd461a9af2c628448844a1fac91a4a05bc). Au rendu .111, nouveaux maillages WorkbenchII + Caillebotis chargés réellement via `selectAtelierPack` (1932/456 triangles), casier et Établi I `atelierVariant` sélectionnent vrai mesh, géométrie et matériau; I provisoire explicite pendant attente du II, aucun faux asset final. .110 copie déjà asset.model.geometry vers crateBase/table après charge: ne pas appeler systématiquement ce chemin matériau-seul. .110 affiche le caillebotis via deckGeo natif et la boîte de levier/poteaux Aiguilles; .111 remplace ces objets par gestes Blender et tablier réemployé, avec état d'attente et protection. Les tests navigateur de .111 ont échoué sur PR113, donc ne pas publier avant recette intégrale verte.

## Objets procéduraux réellement normaux (hors fallback de chargement)

| Objet, emplacement code .110 | comportement .111 | décision |
|---|---|---|
| Halle et anciens murets décoratifs (8 boîtes instanciées), toits noyés (sommets à la main + cheminées), jardin drainé cube + bandes : cite-scene.ts, hall/roof/gardens, visibles selon choix Cité | idem | P1 intégré ailleurs, requalifier |
| Quai Cloches 1,9m BoxGeometry dans drawCloches, indépendamment du vrai relief et du vrai canot | idem | P2 intégré ailleurs, requalifier |
| Aiguilles blanches, 3 piliers cylindriques de la corniche : shoal-visual.ts ; lames calcaires distinctes sur île Cloches, CylinderGeometry instancié : cloches-visual.ts | idem | P3 projet nouveau commun |
| Banc de poissons Veillemer : 9 ico vertes allongées instanciées, render.showShoal | idem | P4 modèle simple, pas nouvelle espèce/interaction |
| Caillebotis runtime deckGeo ; boîte de commande et piquets Aiguilles | corrections .111 ci-dessus, conditionnées par recette | ne pas refaire |
| basalte/tufts/bac générés au démarrage shoalModels, nombreux formes Clay (Rivage), casier/table, toit/mur/foyer, patelle/relique, héros, Fend-Sel, potager/scierie et ferrures | beaucoup basculent vers sources Blender lors de load ; revoir readiness et secours; ne pas confondre objet normal et transit | registre de fallback et transition, non remodélisation de tout |

Exemples vérifiés : `render.ts` preloadCrate/preloadBench copie les géométries; `syncPatelle` masque ico après modèle, relique fusionne Ashlar/Slab/Cap Blender ; `ferrures-visual` remplace tige/plaque initiales par `FootStem/FootPlate` puis libère géométrie initiale. Ces fallbacks sont **visibles en attente ou échec** et restent un risque de conformité si l'échec persiste ; ce ne sont pas 32 objets supplémentaires normalement procéduraux. Ne pas les supprimer brutalement s'il en résulte un danger invisible ou un carnet bloqué. Exiger un statut clair, retry borné, aucune consommation si nouveau placement n'a pas son vrai asset, et les charges déjà posées doivent rester récupérables/identifiables. Au fur et à mesure remplacer les géométries de secours par vrais GLB même gabarit à faible coût ou repères UI explicites non trompeurs. Cité/Aulnaie/Lisière ont déjà des slots bornés et évitent faux maillage final ; poursuivre cette logique. Garder glints lanternes, marqueurs fourche/losange (base vraie Blender), particules et traits de corde dynamique en FX/simulation ; une lame distincte ou une créature n'est pas FX.

## Ordre de travail recommandé après validation .111

1. **Halle/Cité (P1)** : lieu principal d'histoire et changement visible selon choix. Ne pas remodéliser caisson/anneau/appui/treuil. Récupérer la branche GitHub `dot/da-halle-integration` **ac9c98e7130765b64c41b7cb2128f9de62cfb882** et art `dot/da-public-halle` b34c230dafd393bdf3921ceeb7f362c55ef28380 ; planche préalable e758a68e1af118a697fc155fa939ad7e5374fa99. 11 parcours Chromium historiques archivés dans QA-HALLE-BLENDER-LAB.md ; pas preuve sur le cumul final. Reparent sur .111 réellement verte, contrôler vrai changement géométrique, accès et choix, recouvrement réel et refus d'objet/stock si asset indisponible.
2. **Quai Cloches (P2)** : première impression d'une île distincte, forme de quai utile à l'accostage. Branche art `dot/da-public-quai-cloches` 6667176722ae64ead9418c21e7709872b64a868e et intégration `dot/da-quai-cloches-integration` **216f50b3664bce8314bd01db6f38110f77c4038a** (QA-QUAI-CLOCHES-BLENDER-LAB.md), planche préalable ae8d9dcc12553e5fecd85a6689e82e8247133b55. Reprendre vraie adaptation Blender, pas faux rail, garder largeur et enveloppe entrée/retour natives, comparer canot dégagé/arrivée sur mobile; recetter cumul sans imposer navigation.
3. **Calcaire : lames et Aiguilles (P3)** : nouvelle planche originale, puis Blender éditable. Deux formes différenciées dans le même atlas pastel craie usée ; 1 instance par volume existant, aucun relief remplacé. Garder matrices et dimensions mesurées (3 piliers Goulet, une lame Cloches), ancrage et silhouette hors chemin, pas de nouveau collider ni signal d'action. Budget équivalent à la poignée de cylindres, même nombre de drawcalls. Contrôler seeds pairs/impairs 42/317 et 118/233 pour le vrai relief, portrait et paysage, jour/nuit, cône de vue depuis mer et marche. Ne pas laisser un rocher masquer la vraie route. Ensuite poissons Veillemer (petit atlas/une forme Blender instanciée x9; mêmes positions, sans inventer pêche).

Aucune de ces branches et aucun modèle non intégré n'est annoncé en ligne. Sur chaque futur lot : planche originale commitée **avant** construction Blender, .blend+textures et GLB vérifiés, code de chargement réel, tests natifs et navigateur, inventaire cumulatif sans suppression, contenu Pages réellement vérifié avant livraison.
