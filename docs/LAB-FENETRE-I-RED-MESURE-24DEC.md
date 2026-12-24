# LAB — Mur à fenêtre I : RED natif exécuté sur le socle documentaire

24 décembre 2026. **Prospective, avant toute modification du runtime.** Branche `lab/window-wall-i-red-contract-24dec`, indépendante de .129/J6 et PR125. Aucune exécution navigateur, Blender ou suite globale.

## Provenance exacte

- Parent documentaire `93b023cf8919909d6d300a706a5756bde03f264b`, lui-même sur le candidat .129 `64acf66a7b5ab596c239716fa05064c0ba99205d`.
- Premier commit de deux sources tests `705c7d30ce567da5f70f5dc4fc8fc5b5693b5f8d`, plan `7919fa48e5462735fb6aa5e676ac5f4f28d2646d`.
- Premier correctif **de fixture seulement** `166ebe88efa0dd331937e92d251261b5fe9e88e5`, second `5fb2bebce8afff4577cd9db454adf39075431061`.
- Blobs final RED : test natif `5e14c9fc81a8f7278622e527d74e09a3eb217bad`, test carnet `8b81bbf369a0749f8303b07fcb1acd259eb4d0cf`, `src/world.ts` inchangé à `cfe8cbda11862d761c872547073395895200d3e9` (comparaison Git exacte avec le candidat .129).
- Archive source cloud du candidat : SHA-256 `4fe2852ac01ecc0a9d77f4b96009066f0094b7a1fd9b22cceef67a79fc329795`. Extraction isolée, complément des deux documents et des deux fichiers test récupérés au connecteur GitHub et vérifiés par blob Git. Node v24.24.0, affinité CPU 3,4 contrôlée.

## Commande et résultat

```sh
taskset -c 3,4 node --experimental-strip-types --test --test-concurrency=1 \
  tests/construction-window-wall-native.test.ts \
  tests/construction-window-wall-carnet.test.ts
```

| Exécution | Tests | Passés | Échecs | Durée runner | SHA-256 log brut |
|---|---:|---:|---:|---:|---|
| Source plan d'origine | 25 | 1 | 24 | 1397.247767 ms | `2f6d01daa5ffd9b194f9d8ef347c7f3a0910336473b8643e2be7044f43bf330e` |
| Après correction découverte | 25 | 2 | 23 | 1521.626831 ms | `851e08315b633c7816ae1d8caea6791bc83803f0748d5622c2221abde2e2d3f3` |
| **Source corrigée exacte `5fb2bebc`** | **25** | **2** | **23** | **1287.936735 ms** | `dd820f6b9cdc7f85cd81fdc6877c8e8051f3098dc4d132190fd456ad83e9e999` |

Exit 1 sur chacune, zéro skip, cancel, todo. Les 23 RED finaux proviennent de l'absence de fonctionnalité sur le socle : 16 premiers échecs « Ouvrage inconnu. » (acceptation ou raison métier attendue), 5 capacités/enveloppes manquantes, 2 géométrie/jonction incorrectes. Les deux tests verts actuels sont le carnet antérieur byte-identique et le refus de pose sur caillebotis porteur (cette dernière garde existe déjà même pour un type non admis).

## Le RED observé, non inventé

| Groupe | Cas | Premier écart concret |
|---|---:|---|
| Carnet v6 I seul | 1 | La porte de référence accepte ; `place(fenetre)` renvoie « Ouvrage inconnu. » |
| Enveloppes annexées v7/v8/v9 | 3 | `cloches.prior` reste 5 au lieu de 6, le nouveau type ne déclenche pas l'enveloppe |
| Cumul J2/J3 et cumul angle/P1/auvent/lot | 2 | Liste des capacités natives exacte, mais token fenêtre absent |
| Sol/pieds/pente, J2, accès casier, cale et crête, vent | 5 | Le témoin existant passe ; fenêtre inconnue au lieu du contrôle métier ou de la pose |
| Prix/remboursement, appoint, limite | 3 | Fenêtre inconnue au lieu du prix/garde/mise en place |
| Contour de fenêtre | 1 | Dos -0.265 m (pseudo-meuble) au lieu de -0.195 m (mur natif), exemple rotation 0 |
| Jonction aiguë | 1 | `conflit(fenetre,mur)` retourne `undefined` au lieu de `false` sur l'ancre prévue |
| Meuble adossé, mouvement à 0/45/90°, garde du joueur, thermique, porte voisine | 7 | Fenêtre inconnue, pas de validation des assertions de comportement ultérieures avant implémentation |

## Deux corrections de fixtures délimitées et témoins natifs avant édition

1. Seed 118, `newWorld` non découvert : la restauration appelle la découverte et ajoute « refuge » à `seen`. Ce n'est pas une régression fenêtre. Le test utilisait un état initial non canonique comme s'il était déjà enregistré. Le témoin natif `discover(s); serialize(restore(serialize(s)))` est byte-identique pour 42, 118, 233 ; le carnet v5 réel `bac-halte-233.v5.json` l'est également. Seul l'appel de découverte a été ajouté avant la comparaison. L'assertion byte-identique demeure inchangée.
2. La garde de bout de mur tourné déplace le joueur hors des 3,5 m de son établi originel : l'oracle porte retourne alors « Établi à proximité requis. », le mur plein retourne « Tu te tiens sur l’emplacement ». Un établi de fixture placé en coordonnées locales (3.8, .10), hors de l'emprise de la paroi et près du joueur, aligne la précondition ; le témoin natif **porte et mur** retourne ensuite « Tu te tiens sur l’emplacement ». Ajout de cet établi et de l'assertion de contrôle porte, aucune relaxation du motif attendu de refus ni des assertions sans débit.

Contrôles diagnostiques natifs supplémentaires, sans modification de runtime et sans substituer un faux résultat aux tests à venir :

- Appoint porte : refus sans option ; acceptation explicite, sac 0 bois/0 fibre et casier 0 bois/2 pierre/0 fibre ; démontage restitue 4 bois/1 fibre (casier inchangé).
- Angle 45°, pose réelle de mur de référence (-9.080761184457488, 16.919238815542514), ancrée à `pose-1` (-10,16) ; chevauchement décalé de .2 m refusé ; ancre suivante vers `pose-3` à distance exacte 0.
- Meuble face à deux côtés : conflit faux au poseur adossé, vrai au centre du mur.
- Mur plein témoin à 0/45/90° : détour à 1.82 m donne v ≈ -2.6583, charge ennemie bloquée à v ≈ .57516, HP joueur 100. Le comportement future fenêtre sans bouclier reste à prouver après implémentation.
- Porte voisine du mur à 45° : placement réel et ancre `pose-2`, fermée le joueur s'arrête à v=-.4850 ; action native « Porte ouverte », traverse à v=3.1583.
- Thermique seed118, distance refuge 2.68198 m : feu sec t300 oui, sous pluie t650 non, couverture false ; vrai toit présent donne covered/fire true.
- Terrain de référence : seed42 rack eau (64.2095393460013,10.921798409555969) ; seed42 ruines pied sans contact (-10.493117699865252,-21.463840732583776) ; seed118 ruines pente (-9.057728364132345,-19.905454332008958). Les trois gardes ont été trouvées sur terrain réel.
- Goulet atteint par le parcours natif existant ; crête refusable à (156.02064665714278,-11.406318113626911), a=0, action native Rembarquer et départ à flot réels. Le test fenêtre lui-même s'interrompt plus tôt au refus cale inconnu.
- Les mêmes annexes v7/8/9 avec vrai type porte imposent bien `prior=6` et roundtrips byte-identiques ; le nouveau type doit obtenir ce comportement sans marquage de porte.
- Le carnet v6 avec une porte native ne crée pas artificiellement d'atelier/Établi II.

## Limites et suite

RED authentique sur le **type non implémenté**, sans aucune prétention de GREEN. Un premier échec arrête un test ; toutes ses assertions ultérieures ne sont donc pas démontrées avant l'implémentation. Les contrôles natifs ci-dessus valident les préconditions principales et corrigent deux erreurs de fixture, sans masquer les échecs du produit. Le contrat [LAB-FENETRE-I-PLAN-NATIF-RED-24DEC.md](LAB-FENETRE-I-PLAN-NATIF-RED-24DEC.md) demeure la marche à suivre. Ponton/Cité/levier/contrepoids/tronc, extension J3 spécifique, ancien lecteur avec vrai carnet fenêtre et preuve large restent explicitement à couvrir ; pas de claim de recette complète.

CPU 3–4 libérés. Le runtime et la CI restent intacts ; attente de décision GO d'implémentation.
