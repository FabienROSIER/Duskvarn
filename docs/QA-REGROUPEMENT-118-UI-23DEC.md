# Revue indépendante — regroupement des tranches .114 → .118 + UI

**GO conditionnel d'organisation ; NO-GO publication actuelle.** Après vérification publique de .113, proposer en un seul candidat 0.1.118 les travaux déjà qualifiés par lots .114-.118 et UI, et supprimer quatre promotions intermédiaires, jamais des tests. Le regroupement ne prétend pas supprimer toutes les représentations procédurales historiques : convergence .119 séparée, ne pas retarder un candidat valide ni mélanger ses familles non qualifiées. Aucune PR, fusion, publication ni changement runtime par cette revue.

## Identité de base et exactitude du produit

- .113 PR117 head 8e399612e8be7c2122872d3adafde148faac3eb1, tree 7b51dd7822141f73a68331221dde20fecc70a9eb. Comparaison locale index de ce reparent et lab 50c7e67fa37250a9ad1ea96e7a7b92e5d974d019 : mêmes fichiers et blobs code/tests/assets/CI ; seules différences trois docs état de release (CHANGELOG, ROADMAP, TODOLIST) et docs/QA-REPARENT-113-MAIN-23DEC.md. La .113 n'est pas déclarée en ligne dans cette décision : attendre confirmation de la production, manifeste public et smoke réels du coordinateur.
- Cible exacte .118 UI : c97f081c8b5cb9e655fd2146b86a702aa97ab086 tree 97ea1b32116fa3b0c1df5ef062cda0d96abc33f0, parent 51382b9d1702854a15a10ef1e2d625d3f9aa5ae1. L'ascendance de lab 50c7e67f est confirmée via GitHub compare (7 commits d'avance, aucun retard), mais celle de PR117 est historiquement divergente à cause du reparent sur main .112 et **ne doit pas être fusionnée comme une autre ligne de production**. Reconstituer un parent unique main .113 vérifiée exacte ; cible produit, assets, tests, versions et build c97f inchangés ; différences strictement documentation preuve publique et conservation.
- Chaîne : 50c7e67f → .114 401806686a5b824b7fad476ec17df1f8c606e15a → .115 LAB 3653138b50b02303200477c67231260a1df4c026 → QA .115 403b9d0741b5ee1edbbe61449999c4e49f0d3f88 → .116 f4462b46bff56a4a917deb70bbd7e2a1be329c7d → .117 6b0a432d716fe767f8a8df3aa2b13fbf483b5426 → .118 51382b9d1702854a15a10ef1e2d625d3f9aa5ae1 → .118 UI c97f081c.
- Le comparatif des index .113 PR117 / .118 UI ne relève **aucune suppression de chemin code, test, script ou asset**; tous assets .113 identiques ; .github et scripts/ci exacts. Le GLB réseau Rivage restant est un ajout, original complet conservé ; 18 maillages résiduels dont 8 nœuds historiques non raccordés en transfert. Optimisation ultérieure distincte. Terrain, world, collisions, codec natif restent inchangés ; navigation export de BERTH_RANGE sans changement de valeur, Fours fonctions de garde UI et affichage. Pas de dérogation aux planches antérieures.
- Inventaires comparés titres complets avec chemins (normalisation seulement ligne/colonne) : 495 → 531, 482 identités strictement conservées, 13 remplacements sémantiques un-à-un de contrats secours (les affirmations métier et contrôle après relance sont conservés), 36 nouveaux nets. La cible a 531 IDs uniques / 175 specs. Aucun scénario supprimé silencieusement/skip.

## 13 remplacements exacts

1. **caisse-quai-browser.spec.ts**  
   Ancien : « la caisse reste guidée en secours avant la relève par la vraie voile Blender »  
   Nouveau : « la caisse reste guidée avec le vrai Blender Rivage provisoire avant la relève par la voile dédiée »
2. **canot-browser.spec.ts**  
   Ancien : « en mer le tactile mouvement réduit reprend sur Rivage puis relance le seul habillage sans déplacer le canot »  
   Nouveau : « en mer le tactile mouvement réduit protège le carnet puis reprend avec le vrai canot »
3. **canot-browser.spec.ts**  
   Ancien : « le canot initial reste navigable sans les deux GLB et un Rivage retardé n’écrase pas l’atlas »  
   Nouveau : « départ refusé sans vrai GLB et un Rivage retardé n’écrase pas l’atlas »
4. **fend-sel-browser.spec.ts**  
   Ancien : « si le modèle du Fend-Sel ne charge pas, l’avertissement et la défense restent jouables »  
   Nouveau : « si le modèle du Fend-Sel manque, pause sûre puis défense réelle après relance Blender »
5. **foyer-browser.spec.ts**  
   Ancien : « le vrai foyer à ciel ouvert s’éteint sous la pluie puis le toit le rallume, même après refus du GLB »  
   Nouveau : « le vrai foyer à ciel ouvert s’éteint sous la pluie puis le toit le rallume, avec vrai foyer Rivage provisoire après refus du GLB »
6. **heros-browser.spec.ts**  
   Ancien : « la partie démarre même si la ressource Blender est indisponible »  
   Nouveau : « sans modèle du Naufragé, aucune partie ne démarre et le retry authentique rétablit le départ »
7. **heros-browser.spec.ts**  
   Ancien : « le Naufragé conserve sa hache si le GLB manque »  
   Nouveau : « hache équipée indisponible : pas de faux outil ni coup/coupe, retry rétablit le vrai geste »
8. **potager-browser.spec.ts**  
   Ancien : « la panne du GLB ne masque pas le lin ; la pause permet de réessayer sans planter de nouveau »  
   Nouveau : « panne GLB sur potager ancien : pause sûre sans dépense, retry puis vraie culture du lin »
9. **quai-rivage-browser.spec.ts**  
   Ancien : « en portrait le secours garde les ancrages et permet un vrai aller-retour du canot avant retry »  
   Nouveau : « en portrait le quai absent interdit un départ invisible ; retry puis vrai aller-retour du canot »
10. **refuge-browser.spec.ts**  
   Ancien : « le foyer sous roche fonctionne en portrait même si le GLB refuse ; le retry ne crée pas de protection »  
   Nouveau : « le refuge absent protège le carnet en pause ; le foyer reprend après retry sans créer de protection »
11. **scierie-browser.spec.ts**  
   Ancien : « GLB refusé, une vraie scierie coupe toujours ; le mouvement réduit prévaut après retry »  
   Nouveau : « GLB refusé : aucune pose ni débit sans modèle, vraie scierie en mouvement réduit après retry »
12. **solides-browser.spec.ts**  
   Ancien : « refuge : le socle de secours bloque le pilier mais la vraie entrée reste accessible »  
   Nouveau : « refuge : pause sans socle visible, puis vrai pilier Blender et entrée accessible »
13. **vestiges-browser.spec.ts**  
   Ancien : « tactile sous la pluie : stèle inchangée pendant un refus des pierres, puis relance visuelle »  
   Nouveau : « tactile sous la pluie : refus des pierres, pause sûre puis lecture réelle après relance Blender »

## 36 nouveaux scénarios nets

- canot-browser.spec.ts › ancien carnet en mer : transport suspendu, délai borné, réessai distinct et réponse tardive sans mutation
- canot-browser.spec.ts › chargement sain en mer : reprise automatique après vrai GLB
- canot-browser.spec.ts › chargement sain en mer : reprise volontaire conservée
- carrelet-secours-browser.spec.ts › ancien porteur : gel sans réécriture primaire/secours; retry du vrai bloc puis montage
- carrelet-secours-browser.spec.ts › bloc au sol indisponible : prise refusée, retry distinct et vraie pierre soulevée
- carrelet-secours-browser.spec.ts › carrelet seul refusé : vrai bloc portable reste utilisable, montage interdit jusqu’au retry
- fend-sel-browser.spec.ts › charge Fend-Sel : requête suspendue, délai et retry distinct, réponse tardive sans dégâts avant reprise
- fours-ui.spec.ts › ancien carnet au four : transport suspendu, garde avant chauffe, retry distinct et consommation unique
- fours-ui.spec.ts › ferrures refusées : aucun pied fantôme, aucun débit de la paire, retry puis pose réelle
- fours-ui.spec.ts › mur ferré ancien : pieds réellement absents et carnet gelé près du mur, retry et pose conservée
- foyer-browser.spec.ts › ancien foyer sans base : pause proche, deux octets préservés, réponse tardive ignorée
- foyer-browser.spec.ts › double refus du foyer : pas de dépense sans vrai modèle, retry puis pose unique
- heros-browser.spec.ts › ancien carnet préservé pendant transport du Naufragé suspendu, retour tardif ignoré
- heros-browser.spec.ts › fabrication hache sans modèle : aucun paiement, puis vrai craft après réessai
- mur-browser.spec.ts › ancien Mur I et deux transports absents : pause, pas de mouvement, reprise délibérée
- mur-browser.spec.ts › deux vrais panneaux refusés : aucun fantôme ni paiement puis pose après retry
- patelle-asset-guard.spec.ts › Crête : patelle absent, pause avant geste puis reprise Blender
- patelle-asset-guard.spec.ts › Crête : vestige absent, pause avant geste puis reprise Blender
- quai-rivage-browser.spec.ts › ancien carnet en mer : retour de sécurité via le vrai mouillage natif malgré quai absent
- quai-rivage-browser.spec.ts › caisse vraie au quai sans bois : aucun crédit avant retry, une seule ouverture ensuite
- recif-direct.spec.ts › Récif et fenêtres maritimes Blender sans réseau commun 320
- recif-direct.spec.ts › Récif et fenêtres maritimes Blender sans réseau commun 844
- refuge-browser.spec.ts › refuge ancien : chargement normal, reprise automatique sans modifier le monde
- refuge-browser.spec.ts › refuge ancien : délai, pause et reprise volontaire sans modifier le monde
- refuge-browser.spec.ts › refuge ancien : pause choisie pendant transport sans modifier le monde
- ressources-rivage-browser.spec.ts › doubles transports refusés : vraies fibres Rivage dès le premier rendu et récolte conservée
- scierie-browser.spec.ts › scierie active ancienne dont le GLB est suspendu : timeout, carnet gelé, retry et lot intact
- stele-baked-browser.spec.ts › Stèle Blender visible et lisible avant le Rivage (320x480)
- stele-baked-browser.spec.ts › Stèle Blender visible et lisible avant le Rivage (844x390)
- toit-browser.spec.ts › ancien toit invisible : garde locale du foyer indirect, carnet gelé et reprise réelle
- toit-browser.spec.ts › double refus abri : refus de pose sans coût ni protection invisible
- treuil-browser.spec.ts › double transport treuil : vrai Rivage synchrone, choix et traction au carnet, retard dédié puis une seule caisse
- ui-pictos.spec.ts › 320×480 › Potager et Scierie II ont une gravure distincte sans modifier les commandes du camp
- ui-pictos.spec.ts › 844×390 › Potager et Scierie II ont une gravure distincte sans modifier les commandes du camp
- vestiges-browser.spec.ts › ancien carnet des ruines : transport suspendu, retry distinct et réponse tardive sans déplacement avant reprise
- voile-refuge-parcours.spec.ts › choix gratuit sans voile visible : garde du choix, retry et pose gratuite unique

## Preuves à préserver / overlay documentation pour le futur reparent

Conserver les preuves déjà incluses de la QA .115, pilotes .116/.117/.118 et UI. Ajouter dans le reparent production le document .113 **docs/QA-REPARENT-113-MAIN-23DEC.md** (seul chemin .113 absent de la cible), attestation vraie .113 publique avec SHA manifeste et smoke, mise à jour cohérente CHANGELOG/ROADMAP/TODOLIST/GDD sans claim intermédiaire .114–.117 publiées.

La QA .114 7b9bb5e06ed0a7b1f50ef91a6868c6653fa47d69 est descendante de b45994d18b36beaab5179644a3c2506ee62443b3, son diff est **uniquement 11 documents/preuves** ; son produit est celui propagé via 40180668 (avec correction test Cloches). Les onze chemins doivent être importés **à l'octet** dans le futur candidat (absents de c97f) :

- docs/preuves/qa114-cumul-23dec/05-scierie-retry-reduit-pc.jpg
- docs/preuves/qa114-cumul-23dec/07-potager-lin-mur-portrait.jpg
- docs/preuves/qa114-cumul-23dec/RESULTAT.md
- docs/preuves/qa114-cumul-23dec/SHA-CAPTURES.txt
- docs/preuves/qa114-cumul-23dec/SHA256-PNG.txt
- docs/preuves/qa114-cumul-23dec/last-run.json
- docs/preuves/qa114-cumul-23dec/mur-portrait-deux-panneaux.jpg
- docs/preuves/qa114-cumul-23dec/naufrage-canot-paysage.jpg
- docs/preuves/qa114-cumul-23dec/naufrage-nuit-paysage.jpg
- docs/preuves/qa114-cumul-23dec/plans-caillebotis.jpg
- docs/preuves/qa114-cumul-23dec/recette.log

Preuves déjà obtenues (identités des arbres de test conservées, pas une recette globale) :
- .114 b45994d : 40/40 Chromium cumul ciblé (10.5 min, un worker zéro retry), preuve 7b9bb5e. Correction Cloches .112 déjà propagée aux anciens .114+ et n'est pas perdue.
- .115 3653138b : 26 canot sur parent, RED décalage réel d'amorce test récif, test-only corrigé et 18 ressources +24 voisins verts sur produit strictement identique. 68 scénarios ciblés, preuves 403b9d07. Les 74 fichiers dist étaient strictement identiques avant/après correction ; le test est exact efea201ac2e622ca96b695771a61cace48d7fed6 dans la chaîne jusqu'à c97f.
- .116 pilote [run 51293456378 / job158450254756](https://github.com/FabienROSIER/Duskvarn/actions/runs/51293456378/job/158450254756) : exact 5ecf232d, 676 natifs, 46/46 ciblés, zéro fail/skip/flaky/retry, manifeste dist74 76828cd5177ecac00a96470902498f4b93efa2bd09b7ffea3ba4bb62ac902bce ; reparent f4462b produit byte-identique.
- .117 même pilote [job158450255289](https://github.com/FabienROSIER/Duskvarn/actions/runs/51293456378/job/158450255289) : exact44eb6693, 685 natifs, 39/39 ciblés, zéro fail/skip/flaky/retry, manifeste dist74 31b4fb4473630af384641da55f496d55edfc4832c409e48fec9adb892b33b5c7 ; reparent6b0a43 produit byte-identique.
- .118 même pilote [job158450255368](https://github.com/FabienROSIER/Duskvarn/actions/runs/51293456378/job/158450255368) : exactcbadf448, 698 natifs, 49/49 ciblés, zéro fail/skip/flaky/retry, manifeste dist74 441afee239012e36b2f32b3567b31cd24f84abfa99be37769d104511c61fc541 ; reparent51382b produit byte-identique.
- .118 UI source 124fa72b, 13/13 réels (448977 ms), un worker zéro retry ; 74 fichiers dist exacts à c97f, manifeste 848d70061dde08549f711ca45baad46236dce9bfb4dc28445c6da9b595c4545f. Rapports, infra initiale et captures inclus ; 700/700 native, 49 CI, 531/175 inventaire exact. Les pilotes et smokes recouvrent certaines identités, ne jamais sommer en prétendant une couverture intégrale distincte.

## Conditions de GO, risques et retour arrière

1. Attendre la production .113 **réellement publique** : gate 495/495, main exact et arborescence, octets Pages, smoke avec anciens carnets et nouveau décor, preuve enregistrée. Si une régression publique est détectée, traiter .113 avant tout reparent. Garder URL et manifeste .113 de référence.
2. Réconcilier parent unique main .113 exact et produire tree de cible .118 UI + documents additifs ; comparer chemin par chemin code/scripts/tests/assets, version package/lock/index et build 74/74 SHA au candidat c97f (sauf raison documentée exigeant une nouvelle qualification). Préserver preuve historique .113, 11 docs .114 et logs des pilotes. Aucune modification .119 dans ce candidat, aucune dérive de branche active.
3. Recalculer natif 700, 49 CI, inventaire exact 531/175 et artefact ; revue indépendante avant PR. Vérifier le diff sémantique des 13 remplacements, vrais contrats renforcés (pas de retrait d'assertions métier) et absence de réintroduction de proxies. Les 36 nouveaux et 482 identités exactes doivent réellement figurer dans l'inventaire.
4. **Une seule PR de qualification intégrale.** Les 531 scénarios, aucun skip/flaky/fail, garde-fous, build exact et tous shards/verify verts sur ce SHA/tree. Le pilote3 n'est pas gate release. Si RED, isoler et corriger la cause ; nouveau SHA implique nouvelle qualification complète, pas de retry qui masque un vrai défaut ni déploiement direct. La politique promote.py exige politique tests/dépendances/scripts identique à travers base/head/target ; dans ce regroupement les tests et un script art changent, donc aucune voie de promotion courte, aucune modification des scripts CI et aucun contournement. Après autorisation de fusion et tree main certifié, recette production entière sur nouvel arbre, contrôle SHA Pages et smokes publics (démarrage, vieux carnet, vrai canot/refuge et UI).
5. Risques propres au grand cumul : nombreuses gardes de modèles préflight/portage/pose/combustion/réessai, rafraîchissement UI et temps d'amorce JS plus élevé (Rivage statique), collisions invisibles et interaction en ancienne sauvegarde si état de plusieurs transports se combine. Pas d'évidence exhaustive sur téléphone physique ni FPS. Risque réduit par vrai terrain intact, ancien codec, gardes fail-closed et retour marin préservé, tests ciblés mais seule recette totale tranche. Ne pas annoncer la totalité procédurale éliminée ou des heures de jeu nouvelles.
6. Retour arrière : avant fusion, NO-GO sur tout défaut réel non résolu et laisser .113 publique intacte. Après fusion, bloquer publication si gate production rouge ; conserver le dernier artefact public vérifié. Si défaut détecté après Pages, signaler et préparer correction/revert vers arbre .113 connu, sur branche puis revue, gate et nouvelle preuve Pages, sous autorisation du coordinateur utilisateur ; ne jamais modifier main, déplacer branche, sauter gate ou publier un clone directement en secours. Garder les carnets et ne pas demander de reset.
7. Aucun PR, merge, publication ou runtime réalisé par ce dossier. C'est la revue d'organisation, pas la release elle-même.
