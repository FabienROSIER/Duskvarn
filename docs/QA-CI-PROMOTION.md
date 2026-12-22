# Stage 2 — promotion conditionnelle d'une recette PR exacte (laboratoire)

## Preuves et limites
Le pilote stage1 #51091575514 a exécuté 442/442 tests sans flaky sur trois
runners (33 min 36 s). Le shadow non déployant #51150851628 a réutilisé avec
succès le bundle 7d4e16a3… de la recette 442/442, 576 tests moteur indépendants,
57 fichiers scellés et arbre exact 974f9976… ; aucun déploiement. La preuve
shadow n'autorise pas par elle-même une promotion en production.

Candidat de travail : .109 ba24d753c20a7ab84649ff0fce8499e9deca2991 (tree
7386de2cd0df7ca6b5894ba0c70076d721a9a643). Aucun changement de PR110 ni main.
Première adoption de ce pipeline = **fallback complet**, car sa politique est
nouvelle. La prochaine promotion ne peut réutiliser qu'une recette issue du
nouveau pipeline déjà en production et strictement inchangée.

## Conditions d'éligibilité
1. Le job facultatif promotion est réservé au push main tentative 1. Pas
   de push direct : association GitHub officielle et unique du commit cible
   et du head au même PR fermé/mergé, squash SHA exact, parent base exact,
   même dépôt, base main, branche dot/, auteur du PR, fusionneur, acteur de
   recette et acteur déclencheur cohérents. Les deux endpoints commits/pulls
   sont corroborés ; la liste run.pull_requests peut être vide après squash
   (observé sur PR107) mais ne peut jamais contredire les preuves indépendantes.
   Recette workflow validate.yml du même dépôt, run unique pour le head
   exact tous statuts (aucun rerun/ambiguïté), tentative 1 et succès. Job set
   exact : build, 3 shards, verify success ; promotion, prepare-pages et deploy
   skipped (vérifier le vrai retour REST de la première recette nouvelle).
   Commit synthétique testé et squash cible : même arbre, parents synthétiques
   ordonnés [base, head].
2. Politique stricte : comparer les arbres des 4 commits base/head/synthétique/
   cible. Toutes les entrées racine sont inchangées sauf contenu normal
   (src, art, docs, experiments, index.html et documents d'avancement).
   Donc tests, scripts, .github, configs Playwright/TS/Vite, .npmrc ou tout
   nouveau fichier racine inconnu déclenchent un fallback. Aucun lien
   symbolique/submodule dans les chemins de politique. Workflow blob exact
   confirmé. Package.json et package-lock.json sont traités à part : JSON
   UTF-8 canonique sans clés dupliquées, seules les trois versions racine
   (package.version, lock.version, lock.packages[""].version) peuvent changer,
   versions cohérentes et semver stable ; tous les autres champs, scripts,
   dépendances, lock et versions transitive restent identiques. Les blobs Git
   des manifests et du workflow sont contrôlés. Les tests ajoutés ou modifiés
   entraînent pour l'instant une nouvelle recette complète ; évaluer une
   politique append-only avec preuve d'inventaire de base dans un futur lot
   distinct, ne pas la supposer maintenant. Cela limite les lots accélérés
   mais conserve le niveau de confiance et autorise les bumps version-only.
3. Le job facultatif réexécute les tests moteur et inventorie tous les tests
   du vrai main, sans rebuild, avant de réutiliser un résultat navigateur.
   Les scripts npm et tests ne reçoivent pas GH_TOKEN. Seuls les deux appels
   de preuve ont un token API lecture (contents/actions/pull-requests read).
   Le job de publication conserve les permissions historiques uniquement
   pour Pages. Aucun PAT, aucune permission actions:write, pas de réutilisation
   d'artefacts de fork ou d'acteur non fiable. Le modèle de confiance demeure
   un contributeur same-repo autorisé et un changement de produit revu, pas du
   code arbitraire hostile : le pipeline de recette est immuable.
4. Le ZIP de chacun des cinq artefacts du run est vérifié contre provenance
   REST et SHA256 publié par GitHub ; le tar du build unique est limité, sans
   lien ni chemin spécial/traversant, seul dist, inventaire et sceau sont
   extraits. Aucun code de l'artefact ne s'exécute. Sceau exact tree/run/attempt/
   lock/commit et hash exhaustif des octets. Trois résultats individuels et
   preuves liées au bundle et sceau, JSON fusionné, union sans trou, duplicata,
   skip, résultat inattendu ou flaky. L'inventaire indépendant main est
   exactement identique. Commit main toujours courant avant/fin de preuve.

## Routage et publication
Le job promotion ne produit reuse=true qu'après preuve complète, upload d'un
bundle same-run tentative-qualified, et **relecture de cet upload** avec
contrôle digest/sceau/target/run. Toute étape facultative échouée, sautée ou
preuve indéterminée => reuse=false (ou output absent), le build/shards/verify
stricts restent obligatoires, y compris PR, rerun et push non éligible.
Les expressions always()/cancelled() et l'XOR de prepare-pages exigent
exactement une voie : promotion réussie et trois jobs fallback sautés,
ou non-éligibilité et trois jobs fallback réussis. Une annulation ou
combinaison incohérente ne peut atteindre Pages. La préparation commune
retélécharge l'artefact same-run, revérifie preuve/sceau/digest/tree/lock et
target/attempt puis ajoute uniquement build.txt et SHA256SUMS identiques
au pipeline stage1. Le déploiement garde le verrou de concurrence et la
vérification du HEAD main après acquisition.

Limite opérationnelle : si un transport exceptionnel de prepare-pages échoue
après une promotion pourtant prouvée et revue du transfert, les jobs fallback
déjà sautés ne peuvent être réactivés dans ce run. Refus de publication et
relance de la recette **complète** à tentative >1 (promotion désactivée).
Aucune promesse de fallback dans le même run après cette frontière.

## Préflight de reconstruction (non déployant)
Environnement agent en lecture seule : 19/21 tests du nouveau script exécutés
en mémoire sur le pilot.py exact .109, dont métadonnées/checkout ambiguës ou
falsifiées, fork/autres acteurs, rerun, stale, version-only et modifications
réelles, contenu JSON malformé, digest d'artefact, politique symlink,
matrix exhaustive des expressions YAML réelles (6144 combinaisons) et
script Bash réel de décision (chaque étape ou hash invalide => reuse=false).
Revalidation sur clone cloud writable exact : **21/21 nouveaux + 27/27 garde-fous stage1**, y compris les deux cas tempfile ; moteur **604/604**, build .109 et inventaire **460 tests / 163 fichiers**. YAML parsé, syntaxe Bash contrôlée. Revue indépendante GO pour PR de politique CI et recette intégrale, pas pour publication directe. Le script de preflight
reste en lecture seule vis-à-vis de GitHub, le seul transfert est un artefact
du workflow courant. Ce résultat n'est pas une nouvelle recette GitHub et
ne garantit pas l'éligibilité d'un futur PR.

## Intégration
Revue indépendante du code/routage, nouvelle recette entière sur branche,
puis recette complète sur main autorisé **après** publication vérifiée .109.
Ne pas promouvoir la PR de modification CI. Mesurer ensuite un vrai PR
éligible, vérifier preuve et octets publics (SHA exact) ; conserver stage1
si une ambiguïté subsiste. Les timeouts historiques des tests navigateur
restent inchangés. Le gain éventuel doit être mesuré, pas déduit du shadow.

## Raccord candidat .110
Le lot stage2 exact est intégré avec les deux lots DA. Scripts et workflow byte-identiques à l’arbre de politique 160bfd87d9f33a7973d3e60e14e8fa1830cb05ed, pas de changement des barrières. Première adoption et ajout/modification de tests exigent le fallback intégral ; aucune promotion PR110. Base .109 exacte encore en recette au scellement initial, aucune publication revendiquée pour .110.


## Correction du routage transitoire PR111 (.110)
La première recette de la politique CI, run [51167705702](https://github.com/FabienROSIER/Duskvarn/actions/runs/51167705702), a refusé la publication : promotion sautée en PR, build réussi, trois shards sautés, verify en échec (BUILD:success SHARDS:skipped), aucun Pages. La cause est la propagation du skip par défaut dans la chaîne des dépendances Actions : [documentation officielle](https://docs.github.com/en/actions/how-tos/write-workflows/choose-what-workflows-do/use-jobs). Le test initial ne vérifiait que quatre conditions de job.
Deux corrections limitées : shard exige explicitement always(), non-annulation et build réussi ; deploy exige explicitement always(), non-annulation, push main et prepare-pages réussi. La condition XOR de prepare-pages, le gate strict de verify, les preuves, le verrou et la vérification fraîche de main ne changent pas. Les étapes ordinaires dans chaque job restent sous la condition de succès implicite : un échec local doit empêcher les étapes suivantes ; seuls les uploads/diagnostics existants et la décision facultative sont exécutés indépendamment.
Le nouveau test de graphe échoue sur les deux omissions du workflow initial (RED), passe après correction. La matrice lit maintenant les six expressions réelles et vérifie aussi 24 576 combinaisons de statut prepare-pages/deploy, y compris PR, rerun et annulation. Validation en mémoire : 20/20 tests promotion exécutables, YAML et syntaxe Bash vérifiés. Revalidation sur clone cloud writable exact : **22/22 promotion + 27/27 stage1 (49/49)**, y compris les deux tests tempfile ; diff ciblé uniquement sur les deux gardes de routage, tests Python et documentation. La recette intégrale demeure obligatoire avant publication. Aucun résultat de nouvelle recette GitHub revendiqué ici.

## Première recette réelle transitoire et refus sûr de promotion (.110)

Observation en cours de déploiement, sans attestation Pages :

- PR111 : le run [51168608751](https://github.com/FabienROSIER/Duskvarn/actions/runs/51168608751) confirme le routage corrigé. Promotion sautée en PR, build vert (614/614 natifs, 49/49 garde-fous Python), trois shards intégralement verts (158/158, 158/158, 155/155, soit 471/471), verify SUCCESS. Prepare-pages et deploy sautés sur cet événement PR, comme prévu. Le premier run transitoire échoué reste documenté ci-dessus ; aucun résultat n'est effacé.
- Le commit main fusionné [db25a0ba](https://github.com/FabienROSIER/Duskvarn/commit/db25a0ba0e7dffc4c177a5cc6cb626ad7bbde13a), arbre d423b41cca69182040d052cb7cc9524fbcc785d3, a déclenché le run production [51176798862](https://github.com/FabienROSIER/Duskvarn/actions/runs/51176798862). Le job promotion [158060617348](https://github.com/FabienROSIER/Duskvarn/actions/runs/51176798862/job/158060617348) a refusé la voie courte (message « Promotion refused: … CI policy/tests/dependencies changed ») ; c'est la règle voulue pour cette adoption modifiant les tests et la politique. Le job technique promotion se termine sans autoriser la réutilisation, puis build fallback vert. Les trois shards de production sont encore en cours à ce relevé : aucun déploiement ni succès Pages n'est affirmé.
- Pour mesurer un vrai cas éligible sans lancer de nouvelle modification moteur, ce rapport documentaire est isolé en PR brouillon sur la base main exacte. Le workflow n'a pas de concurrency globale et le verrou de publication n'appartient qu'au déploiement push main (cancel-in-progress:false). Ce PR ne publie rien ; sa recette entière peut démarrer séparément pendant la recette production, les runners GitHub hébergés pouvant néanmoins être mis en file. La fusion reste interdite avant la vérification effective Pages .110 et une décision explicite de l'orchestrateur. Aucune modification du workflow, scripts de recette, tests, dépendances, numéro de version ou runtime. Le résultat de promotion sur un PR documentaire éligible et le gain réel restent à mesurer, pas préjugés ici.
