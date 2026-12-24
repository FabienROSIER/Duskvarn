# Audit ciblé des équipements joueur .131 / .132 cumul
Base exacte **63eb7edec0d8e29abb77ce9571fc19f0d6626073** (.131 staging, pas une version publique). Comparaison **d2f038c249ff7e28dc02fb4cd61d0666b30ba54d** (.132 cumul) : aucun changement de blob pour `src/heros-blender.ts`, `hero-upgrade-native.ts`, `hero-strict-slot.ts`, `hero-action.ts` ni les cinq GLB. Les différences fenêtre ne modifient pas la sélection visuelle des équipements. Aucune modification moteur, art de jeu ou version.

[Planche comparée des vrais modèles montés](proofs/hero-gear-audit-24dec/comparatif.png)

## 1. Ce qui existe réellement
GLB effectivement chargés par le vrai makeBlenderHero et observés par traverse visible, géométrie CPU Three (seul décodage bitmap substitué pour Node). Source Blender et atlas du dépôt, vérifiés par provenance et hash :

| Possession / action | Modèle effectivement visible | Tris | Source éditable |
|---|---|---:|---|
| Initial | Naufrage seul | 4 844 | art/da-public-2212/naufrage-reprise/Naufrage-Reprise.blend |
| Hache de silex, repos | Hache_de_silex | 464 | art/da-public-2212/hache-reprise/Hache-Reprise.blend |
| Tranchant renforcé | Hache1 | 268 | art/renforts-revision/HerosAmeliorations.blend |
| Hache II | Hache2 | 320 | idem |
| Pic I, vrai geste mine | PicCarrier | 584 | art/pic-carrier/PicCarrier.blend |
| Pic II, vrai geste mine | Pic | 232 | art/renforts-revision/HerosAmeliorations.blend |
| Cape doublée | CapeDoublee | 672 | art/da-public-2212/cape-reprise/Cape-Reprise.blend |
| Veste II | Veste | 1 008 | art/renforts-revision/HerosAmeliorations.blend |

Provenance : Cape I actuelle = reprise sculptée .123 (SHA6df3061b, planche originale commit333744d0 avant fabrication, voir [QA](QA-CAPE-REAUTHOR-123-LAB.md)), pas l'ancien .blend historique; Pic I historique vrai Blender, README mentionne planche interne mais audit .123 n'a pas retrouvé un commit indépendant avant fabrication, aucune preuve rétroactive revendiquée. Les variantes sont des maillages complets, pas des overlays cumulés ; ancres Grip_R et Spine. Le modèle de base peut être préchargé sans propriété, mais n'est pas visible (état initial : peau seule, l'indicateur canvas axeVersion est conditionné à la propriété). Pic n'est pas porté visuellement au repos, comportement intentionnel historique. Avec tous les niveaux II : repos et chop = Hache2+Veste ; mine = Pic+Veste ; craft, carryWeight, siège = Veste seule, deux mains libérées. Aucun proxy de hache/pic/cape : makePlayer crée un Group vide avant le héros authentique. L'ancien vêtement incorporé au Naufrage reste sous la surpièce ; si cape indisponible, le vrai vêtement initial reste visible, pas un modèle faux. Si pic indisponible, le geste de secours sans outil et le rendement historique restent. Contrepoids du carrelet : `syncCarrelet` / `carreletHeldBarrier`, export art/carrelet-goulet/contrepoids-goulet.blend et statut séparés ; hors test direct de cette planche. Les rames et embarcation relèvent de la scène canot authentique, pas d'un équipement hache masqué de substitution.

Hashes tailles des cinq GLB dans [native-summary.json](proofs/hero-gear-audit-24dec/native-summary.json), dont pack actuel 0443b41d0e9592dfb153cbada1c74e71ad6b07b1b4bfa8d1e6684a755ff1b914 / 193 248 octets. 15 états synthétiques effectivement passés par le renderer natif, pas les achats UX. Le pic II est géométriquement différent et sa pointe plus large à la pose test ; la Veste II a un bord ocre/yoke distinct de la cape I, différence modeste au cadrage historique ≈40 px. Aucun nouveau modèle Pic/Veste recommandé sans preuve utilisateur et planche préalable.

## 2. Priorité 1 : réintégrer le lot haches déjà authentiquement fabriqué (pas recommencer l'art)
Il existe un lot LAB séparé non adopté par ces cumuls : [planche originale avant fabrication](https://github.com/FabienROSIER/Duskvarn/blob/06d1303cf612c9b8f3d833ed611e8f160b8eab68/art/heros-lisibilite/planche-prospective.svg), [art final a5e14fb](https://github.com/FabienROSIER/Duskvarn/blob/a5e14fb51a9a2923d0017ab4d0b636a3b9c6b3b9/art/heros-lisibilite/README.md). Vrai fichier éditable HerosLisibilite.blend/atlas, GLB 191 344 octets, SHA4290d103d8a65c65ec45aa2715087a2899487dac7b84e2ef320f1c4c47de9e07. Hache I 278 et II 324 triangles, poignées et manches identiques, Pic/Veste inchangés géométrie/UV normalisés/image, contrat exact de bornes distinct. Aucun halo ni changement de recette. Le lot historique mesure 107 poses skinnées sans intersection des nouvelles têtes avec peau ; 120 vues projetées montrent surface visible tête +26,2 %/+14,8 %, pas une preuve universelle.

Nouvelle comparaison réellement montée : exécution du vrai candidat LAB **3a543e0328ba573f1c4846935b6453ab5e87ee9b** dans une copie isolée, mêmes poses synthétiques et mêmes états que .131. Les sommets peau en float64 sont bit-identiques dans les cinq comparaisons (max delta 0, [matched-body.json](proofs/hero-gear-audit-24dec/matched-body.json)). Aucun mesh procédural superposé. À cadrage historique 844×390, verticale 17,388 m, pitch .785, rendu orthographique CPU (atlas originaux, lumière simplifiée), mesure de l'outil entier visible après occlusion, 2× sous-échantillonnage :

| Angle | I actuel → LAB px² | II actuel → LAB px² |
|---|---:|---:|
| 225° | 33 → 35 | 38,25 → 40 |
| 270° | 31 → 35,25 | 39,75 → 41,25 |
| 315° | 26,5 → 31,5 | 36 → 38,5 |

Dans la planche à 1:1, I blond/crème se distingue nettement mieux du II jade par couleur et silhouette ; II pale plus perceptible mais demeure petit. Les agrandissements sont uniquement pour inspection. Pas de caméra live .131, pas perception universelle, pas FPS. [Preuve 4/4 historique Chrome du vrai candidat 3a543](https://github.com/FabienROSIER/Duskvarn/blob/d40ab6566b5615df84e65c7d54f8987c6620de75/docs/QA-HEROS-LISIBILITE-3A543-24DEC.md) : vrais achats base→I→II, Pic/Veste, pack échec/retry et anciennes reprises hache I/II. Acquisition validée, A/B en jeu pas concluant (occlusion, parcours sans cadrage strict) ; ne pas transformer en garantie de lisibilité.

**Plan de correction futur isolé :** reparent minimal sur futur candidat exact, reprendre les vrais blobs art et pack a5e14, URL/validator exact de 3a543 et tests (pas rebase aveugle de heros-blender plus ancien : préserver appuis J2/J3 .130 et garde stricte). Build doit livrer un seul pack chargé, vérification ancien pack refusé, Pic/Veste identiques, base intacte, aucune évolution de monde/save/coût. Rejouer native/full build et acquisition réelle/abort/retry/owned axe, captures même pose/cap/caméra normale. Si besoin A/B jeu en clairière à lumière comparable, sans halo ou téléportation. Aucun nouveau .blend avant planche originale approuvée ; celle de lisibilité existante est antérieure à sa fabrication.

## 3. Priorité 2 : uniformiser les transports de Pic I et Cape I
Les slots stricts hache et pack ont timeout 12 s, validation complète et retry URL distincte, dispose tardif. `loadPic/loadCape` dans heros-blender restent des promesses simples, validation Mesh+material.map seulement, pas d'échéance, pas de différenciation succès/attente/échec ; `retryPic/retryCape` ne réarme que si pas loading. `render.ts` expose secours quand absent, mais la condition `retry-models.hidden` et l'état modèles dans main ne consultent pas ces deux secours. Une panne isolée peut donc manquer d'indication précise/commande de retry ; conclusion source, pas constat d'écran live.

Probe transport synthétique exact, vraies réponses GLB en succès :
- Rejet des deux GLB de base : Pic/Cape absents, pas de proxy. Retry manuel explicite récupère les deux modèles, mais URL inchangée (5→7 requêtes). 
- Deux promesses suspendues : après attente 40 ms + retry manuel, 5→5 requêtes, Pic/Cape restent absents. Seulement à libération des promesses initiales ils apparaissent. Cela confirme le verrou pending ; l'absence de timeout est établie par le source, pas un test d'attente infinie ni 12 secondes mesurées.
- Pack amélioré refusé chez possesseur II : vrais équipements base provisoires présents, retry `?retry=2` remonte les vraies variantes. Ne pas casser ce contrat.

**Plan futur isolé :** migrer Pic/Cape de base vers slots stricts comme hache, validator exact nom/triangles/bornes/UV/pivot/material et atlas, requêtes lazy par possession, timeout borné, URL distincte, disposer réponses tardives sans montage. Exposer état explicite distinct version montée dans statut Pause et accès retry scoped, propriétaire II réel disponible ne doit pas dépendre de base. Garder geste de secours et thermique/rendement historique ; ni pause globale ni nouveau débit/condition mission. Tests-first refus/suspendu/late/modèle invalide/owned II pack/base, puis UX réelle. Pas de code écrit ici.

## 4. Pictogrammes
Cartes carnet ont symboles distincts `woodcut-axe/pic/cape/lame/axe2/pick2/jacket2`, noms/prix/états réels. HUD `pack-axe` reste symbole `act-axe`, titre générique Hache et visibilité propriété ; pas d'indication de niveau ni pictos pic/cape persistants. Amélioration secondaire de lecture : badge/texte accessible niveau et état de chargement, sans multiplier les boutons, après audit mobile. Pas de nouvel icône/modèle fictif ni disparition forcée des outils au repos.

## Reproduction
Scripts et résultats [dans le dossier](proofs/hero-gear-audit-24dec/). Lancer Node dans clone exact .131 ; copier **measure-new.mjs uniquement** dans même chemin relatif d'un clone exact 3a543 et exécuter là-bas ; pas de source moteur graft. Copier sa sortie JSON et le vrai GLB du lot en fichiers de travail locaux dans clone .131. Ces JSON intermédiaires lourds ne sont pas committés (géométrie publique synthétique seulement).
```sh
node --experimental-strip-types docs/proofs/hero-gear-audit-24dec/measure.mjs > .hero-gear-audit-geometry.json 2>.hero-gear-audit-summary.json
# clone 3a543, après copie du seul script de QA :
node --experimental-strip-types docs/proofs/hero-gear-audit-24dec/measure-new.mjs > .hero-gear-audit-new-geometry.json
# copie résultat et src/assets/heros-lisibilite.glb de ce clone -> .hero-audit-new-pack.glb en clone .131 :
python docs/proofs/hero-gear-audit-24dec/verify-comparison.py
python docs/proofs/hero-gear-audit-24dec/board.py
inkscape docs/proofs/hero-gear-audit-24dec/comparatif.svg --export-type=png --export-filename=docs/proofs/hero-gear-audit-24dec/comparatif.png
```
Pas de navigateur, de nouveaux modèles, de runtime, de PR ou de livraison. User peut décider de priorités sur ces preuves partielles.
