# Audit final de couverture DA — 23 décembre, note documentaire

Parent documentaire : matrice 3282a8190f84178ef2ca5e8f6066d0d431dc1fdf. Contrôle secondaire en lecture seule de `render.ts`, `src/*visual.ts`, `carrelet-scene.ts`, `cite-scene.ts` sur les candidats locaux .115/.116, base .115 exacte 3653138b50b02303200477c67231260a1df4c026; recoupement des lots distants ci-dessous. Les chemins dédiés Aulnaie, portes/Mur II, Cité, lisière et ateliers/Aiguilles déjà couverts dans la matrice initiale restent à conserver et requalifier au cumul. Aucun Chrome, modification produit ou publication pour cet audit. 

**Résultat de couverture des tâches : aucun nouvel objet physique normal ou secours visible non attribué identifié dans le périmètre principal.** Ce résultat ne signifie ni que toutes les branches sont fusionnées, ni que toutes les qualités visuelles ou comportements sous panne sont démontrés, ni que la production est à jour.

## Lots exacts à comparer et préserver

| Famille | SHA de référence | Preuve / limite |
|---|---|---|
| .112 Halle, jardins/toitures, quai Cloches, calcaire, pictos | `187d4493308d75fe36d9f6b18ac51274ca18f1b5` | Matrice initiale et preuves du lot; ne pas déduire une publication de cette référence. |
| .113 poissons, optiques Cité/Aulnaie, débris/entailles | `2e65244a20ecd7b991cdb928249033dc779c9b9c` | 19/19 ciblés historiques ; vrais modèles, pas terrain. |
| Mur I, potager/scierie | `bcfb8361c838444fed47dffc445219be146adfba` | 9/9 indépendant 91bcff2caaf6e01d95303d06ff33e085a4c20501 ; garde obstacle maintenue. |
| Héros/hache; Cape/Pic sans modèle de substitution | `bdfef7ef5fde3f9d87f239f26740f7469496adac` | 18/18 ciblés; préflight/cape b6edb4ed39f3ff416e44340898ca022de87069ec ; absence n'est pas nouveau modèle. |
| Patelle et pare-vent de crête | `d1022386bfb20e109019f0f17f748f7b8b144d00` | Garde locale; danger et pied solide natifs. |
| Fend-Sel | `3e27898de32e3af83027326f5efedd6d8b824537` | Garde 5m avant danger, pas Clay. |
| Vestiges du Rivage | `56e698500c1085e295448bf464e2e742e8a900f1` | Garde 6m, vrai GLB ; conflit de débris à résoudre sans restaurer le proxy. |
| Stèle Rivage | `e1a61928603ff4035a80920fe4dc938b9aa04e19` | Vrai buffer synchrone, retirer précisément le nœud commun au cumul. |
| Treuil, voile suspendue, caisse | `a51b8075677551b8d4d9a5a67163fed7a139f0ac` | Vrai Rivage synchrone provisoire, vrai enrichissement séparé. |
| Refuge rocheux | `c4d3445a10d555588f93459cb8851cc70f24e135` | Garde 7m normale transitoire et pause explicite panne. Pilote 1: 19/25; correctif a788428176d434bddbdf851c6e66706c9b3219a0 (641 natifs, E2E pilote2 à qualifier). |
| Corde physique treuil | `d1737ac13d8b61fe394b46a00aff168557637041` | Vrai segment Blender atlas, matrices natives, ne pas confondre tether Goulet. |
| Foyer | `a86203814e231e35a92e87cf67e055950b33dd1d` | Vrai Rivage ou garde proximité, thermie native. |
| Abri/voile récupérée | `02494be5631b09581b0cbb04dda258e94d6a03e7` | Garde thermie/choix gratuit, distinct voile du treuil. |
| Canot | `471506fabfa34805aa4a5dbd0e5ca889c4b59246` | 8/8 ciblés historiques, vrai GLB, garde accostage/reprise. |
| Ressources & cadres d'amers/récif | `884924c1543adab0b4dd990658790c904e41198a` | 18/18 pilote isolé, 15 pièces synchrones exactes, réseau résiduel; cumul .115 3653138b50b02303200477c67231260a1df4c026. |
| Quai Rivage/épave | `1515a2e13880fa1b5ad67eb4c4cd1dff20ea8052` | Vrai GLB, garde locale et retour sûr. |
| Ponton historique Goulet | `a8ee6cff91c9d63e936cad0e0af8d75da156d620` | GLB uniquement, manœuvres protégées. |
| Stations, bac, fret | `84e8fad1d6e1812c6f73f16caae28bdc28a30140` | Vrais GLB seulement, stock/transit protégés. |
| Câble physique Goulet | `aa39e59894a0a423d163a04f09071eb939a7d37a` | Segment 28 tris, 18 instances exactes; budget mobile, pas corde treuil. |
| Carrelet/contrepoids | `c9a43ecc924dddd4b824642af568a60c37e1d8a5` | Vrai GLB, gardes locales. |
| Fours Cloches | `af647692bdb755ea3e282e236900cadb5428d4c6` | Vrai GLB seulement, garde locale. |
| Ferrures | `7a5fc3fe387d807489e9355bc2590c852e3e8be5` | Lot 65b3d458afece9568bf719af2ec8acabf22fda07 + correctif init/retry/tactile. Ne pas supposer preuve cumul. |

Ces références sont vérifiées par lecture des commits connecteur ; elles attestent l'existence des lots et non une publication. Le statut de chacun doit être repris dans le registre QA courant, particulièrement les pilotes ayant échoué ou dont le cumul n'est pas exécuté. Pas de nouveau décompte ni extrapolation de couverture en pourcentage.

## Analyse des usages de géométrie

- `seaMarks` dans le cumul .115/.116 : huit pièces physiques du récif utilisent `parts.reef` vrai Rivage synchrone et cadres des amers `parts.lantern/fork/diamond`, sans secours. Le paquet `glints` (MeshBasicMaterial, matière lumineuse historique distincte selon export Rivage) représente uniquement lumière/embouts lumineux et écume, sans autre cadre ni collider ; préserver la signalisation native. Les optiques physiques Cité/Aulnaie sont déjà de vrais GLB dans .113. Aucun nouveau lot requis pour un effet réel.
- `shoal-visual.ts` : `basaltSliver` et `bentTuft` existent comme fonctions historiques/compatibilité de test ; le rendu normal appelle `makeShoalVisual(...,shoalModels)` avec géométrie synchrone Blender `basalt/bent` validée. Elles ne sont pas un fallback visible dans ce chemin, mais tout nouvel appel runtime doit conserver ce contrat. Les sources auxiliaires hors montage ne constituent pas des objets affichés.
- `cloches-visual.ts` monte les lames via `useCalcaire` et laisse la poussière animée ; relief est échantillonné sur la surface native. `goulet-ouvrages-visual` et Cité utilisent cadre lantern emprunté + optique GLB, structures GLB, pas un substitut opaque invisible. `goulet-gestes-visual` utilise pièces du contrat GLB. `skiff-visual` : `emptyPart`, géométries vides/ancres avant montage ne sont ni objet ni modèle de secours ; la garde/protection en transport est à prouver.
- Dans un candidat .116 avant convergence, des appels Clay et primitives opaques restent effectivement dans makeIntruder/Fend, Patelle/relique, refuge/stèle/treuil/quai/ponton, cable-visual, carrelet-scene, fours-visual, ferrures-visual. Chaque usage a une tranche attribuée ci-dessus ; ne pas confondre absence de tâche non attribuée et absence de code de secours dans cette version.
- Après convergence, conserver : relief, terrain et mer, géométrie moteur/collision, matrices et pose seed, déformation du vent, écume, rayons/éclats lumineux `glints`, ombres de contact, pluie/particules, flamme, dust/air Cloches, `chips` (8 fragments éphémères animés de maçonnerie), halo pêche, anneaux de placement, repères d'interface et signalétique moteur, traits de craie. Ce ne sont pas des objets physiques permanents à rebâtir en Blender ; conserver animation et lecture native. Corde et câble réels ont été traités comme objets et non masqués sous « effet ».

## Avant toute déclaration « tout remplacé »

Intégrer par familles et vérifier chaque scène (chargement normal, double refus, timeout/réessai à URL distincte, ancienne sauvegarde, stocks/actions/carnets/collisions, puis mobile jour/nuit), notamment les conflits sur `render.ts`, `main.ts`, gardes/réessais et HUD. Débris/vestiges/refuge : ne pas réintroduire de Clay de ruines ni conserver de faux apron du refuge ; préserver fragments skerry et entailles Blender. Au cumul, vérifier toutes les cibles du réseau résiduel Rivage et les retirer uniquement quand remplacées par une source exacte ou un GLB dédié, conserver source historique complète et preuves d'octets ; ne pas casser les anciens consommateurs. Les lots séparés ne valent pas recette du nouvel arbre. Qualifier tous les tests natifs, build/inventaire exact, pilotes ciblés premier essai, puis recette intégrale et contrôle du build réellement servi avant de déclarer public.

**Dent / Massif / Moulin et autres branches exploratoires : hors activation de la version principale, audit séparé complet requis avant activation.** Ne pas extrapoler ce contrôle à ces territoires, ni inventer un nouvel asset sans planche préalable. Les lots historiques utilisent des sources Blender réelles et documentées sans certifier rétroactivement qu'une planche originale aujourd'hui introuvable existait.
