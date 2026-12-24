# .128 — mission bac à la cale, compatibilité catalogue portrait (LAB)

Base exacte `8a26f13e463dfbe0f0be6dd4808775613c5a7943`, arbre `70eefbb253df7075c333b2103453c81438e94d5d`, parent comparaison stable .127 `140f875f9b5ed419fe295d972ac49759c77c02e9`, arbre `ad249e63348fe61aa5942d26dfaa9235f395a6e6`. Audit cloud uniquement, copies isolées. Retours CI du parent run `51562301055`, shard2 job `159360966522`, deux tests `tests/titre-bac-cale.spec.ts` lignes originales 57/139, deux tentatives chaque. Attendu « Il faut 3 bois » après touche215,196 / « dont 3 du bac » après192,198 ; obtenu « Sol trop près de l’eau ». Aucun Chrome exécuté ici (allocation détenue par autre agent), pas de PASS navigateur revendiqué. Aucun changement moteur/terrain/cost/mission/CSS ni stable.

## Reproduction déterministe native de la raison

Fixture `bac-halte-233.v5.json` et fichier spec strictement identiques de .127 à 8a avant correction (`git diff 140f875 8a --` ces deux fichiers = zéro). Vrai état : joueur x134.64484863914802,z4.702273441751317,a−1.6966963153463386; bac réel receveur(133.454,4.551548408865928), 4 pierres au quai et 0 sac, bois7. `getFront()` identique calcule **(132,4)**. En .127 ET .128 `canPlace(feu,front)` = `Sol trop près de l’eau`. C’est précisément le message CI, pas un terrain de la dalle attendue devenue inutilisable.

| Dalle | .127 & .128 natives |
|---|---|
| (137,6), dehors rayon3.5 | `Il faut 3 bois · 3 pierre`, fromCable=0 |
| (136,6), dedans rayon3.5 | emplacement valide, fromCable=3 |
| Vraie pose du foyer dedans, bac initial4 | phase réception, auQuai1/dansSac0, message pierres bac |
| Puis vrai `useCable(...collect)` | phase retour, auQuai0/dansSac1 ; `footInteraction.hint` Rembarquer vers premier rivage |
| Vrai jardin (132,7) consomme d’abord une pierre ; vrai foyer dedans ensuite | phase retour, auQuai0/dansSac0 ; même geste Rembarquer |

Les deux versions ont été réellement importées et exécutées. Ancien lecteur par extraction exacte de ses fichiers TS dans `/tmp/dusk-bac-140f`, pas par supposition ou substitution. Script reproductible `node --experimental-strip-types scripts/qa/bac-cale-catalogue-native.mjs /tmp/dusk-bac-140f`, avec dossier préparé et `git archive 140f875f9b5ed419fe295d972ac49759c77c02e9 $(git ls-tree -r --name-only 140f875 src |grep '\.ts$') |tar -x -C /tmp/dusk-bac-140f`.

### Témoin géométrique CPU des taps d’origine (pas un test navigateur)

La projection de sol de `render.ts` est inchangée pour un ouvrage feu : `fit`, échelle .84*.93, pitch construction .96, azimuth initial0, focus hauteur réelle+.39, caméra orthographique, canvas plein viewport320×480, buildLift .29*y ; `aim` sol utilise même raycast/terrain et dichotomie. Le cas P1 ajoute seulement une branche `onFloor` non utilisée pour feu. Le script reproduit cette mathématique avec vrai `three`, vrai `walkingHeight/constructionGround` et fixture : dans .127 ET .128, tap **215,196 → (137.004994889,5.986249647), arrondi (137,6)** ; tap **192,198 → (136.018024639,6.005245378), arrondi (136,6)**. Le positionnement du panneau en surimpression ne change pas `#scene` largeur/hauteur ou paramètres caméra. Ce miroir CPU ne prouve pas le layout/hit réel du navigateur — garder les assertions `elementFromPoint` déjà présentes avant chaque tap, et l'ouvrage effectivement posé à (136,6) dans le test réel. Si cela échoue encore, diagnostiquer projection/layout exacts avant ajuster un pixel ; ne pas remplacer l'emplacement attendu par une nouvelle dalle.

## Cause de séquence UI établie par source

.127 `prepareBuild(selected='feu')` passe directement à pose, `bindBuildTap` autorisé si mode et !blocked ; .128 `prepareBuild` fait `buildCatalogue.reset()` ouvert ; `mode=selected??'feu'` mais en 320×480 `catalogueBrowsing()` vrai (portrait≤380×520, expanded, pas déplacement). `renderGhost` y retire le ghost ; `bindBuildTap` et `aimBuild` bloquent volontairement visée ; CSS cache statut/pose. Le `touchDalle` original vérifie seulement que le pixel appartient au canvas, pas que le mode est prêt à viser. Ainsi le statut DOM caché calculé par HUD reste sur `placement??getFront()` (132,4), même après le tap. **Nouveau flux intentionnel** de choix de plan, pas échec métier du financement. `#change-build-plan` « Réduire » est le vrai geste pour garder le plan actif par défaut et passer en compacte de pose, `buildCatalogue.toggle()` sans modifier pose/angle/coût. Pas de click masqué ni setter de mode.

## Correctif test-only proposé, non exécuté navigateur

Dans les **deux seuls scénarios RED**, appeler helper `prepareFoyer` : vraie touche `#build` puis assertions panneau ouvert, titre Choisir un plan, Foyer sélectionné, bouton Réduire aria-expanded=true, Poser caché et `data-foyer-preview=aucun`; vraie touche `#change-build-plan` par helper CDP existant qui vérifie `elementFromPoint` au centre et vrai touchStart/touchEnd ; vérifier compact, aria-expanded=false, titre Bâtir au sol, Foyer sélectionné et `aria-pressed=true`, catalogue caché, statut/Poser visibles. Puis les **mêmes** `touchDalle(215,196)` et `touchDalle(192,198)`, les mêmes textes/coûts et assertions `[136,6]`, charge au quai/sac, retour bateau, notice, titre, modèles, erreurs. Ajout garde `data-foyer-preview` vrai Blender/Rivage connu juste avant pose. Ne pas changer les deux tests neutres/occupée, durées, fixture, cote/caméra ni paiement. `--list` vérifié; campagne réelle dans un autre créneau Chrome nécessaire. Le fait que le terrain et la projection CPU soient identiques ne vaut pas qualification navigateur.
