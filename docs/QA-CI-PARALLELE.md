# Recette parallèle stage 1 — reconstruction après incident cloud (candidat .108)

## Provenance et preuve déjà acquise
Le pilote **isolé, non déployant** de la 0.1.106, GitHub Actions
[#51091575514](https://github.com/FabienROSIER/Duskvarn/actions/runs/51091575514),
a réussi 442/442 parcours sans flaky : trois runners standard GitHub,
un worker par runner, même build scellé, union exacte. Durées des shards
31,5 / 29,9 / 31,1 min, total 33 min 36 s contre environ 83 min en série
(#199). Cette mesure concerne le pilote .106, pas la recette .108 reconstruite.

Les trois fichiers ci-dessous ont été reconstruits à partir du pilote distant
f5ab8826 et des transformations du stage1 privé testé avant l'incident
du 22 décembre 2026. SHA Git des blobs recalculés puis comparés au retour
GitHub. Les résultats du préflight originel (27 tests de garde, contrôle YAML
et syntaxe Bash, 588/588 tests moteur, build 57 fichiers, 450 identités/161
fichiers avec union 151/149/150, CLI gate sur six vrais résultats Playwright)
ne constituent pas une nouvelle vérification des octets restaurés : **refaire
les contrôles et la revue indépendante avant toute intégration**.

## Contrat stage 1
- Le déclencheur reste pull_request et push main. Recette moteur complète et
  **un seul** build par run ; aucune promotion PR vers main ni skip de suite.
  Inventorier tous les parcours avec Playwright --list --forbid-only, sans
  filtre ni nombre figé. Les trois shards natifs gardent un worker chacun,
  mêmes tests, configuration et retries que la recette d'origine.
- Archiver dist avec le SHA/tree/lockfile du checkout, run et tentative,
  manifeste exhaustif SHA256 et inventaire. Chaque runner contrôle l'archive
  et tous les fichiers avant et après recette, y compris les ajouts,
  suppressions, liens symboliques et chemins que upload-pages-artifact
  exclurait (.git et .github, même imbriqués). Noms d'artefacts qualifiés
  par la tentative ; une relance partielle qui ne retrouve pas les preuves
  actuelles doit échouer fermée. Relancer toute la recette si nécessaire.
- Trois résultats JSON natifs et preuve individuelle, rapports blob
  fusionnés, gate verify exige succès de tous les jobs et identité exacte
  de l'union des tests (ID, projet unique anonyme, fichier, ligne, colonne,
  titre). Aucun trou, doublon, résultat ignoré, inattendu, flaky ou retry
  masquant un échec. La fusion native omet projectId ; le gate en tient
  compte uniquement pour l'unique projet anonyme prévu. Adapter et vérifier
  le contrat si configuration multiprojet.
- Sur push main seulement, prepare-pages dépend de build et verify réussis.
  Le vérificateur de Pages reçoit le même archive SHA et le sceau du gate,
  n'exécute pas de nouveau build et ajoute seulement build.txt et SHA256SUMS.
  Les permissions de publication restent dans deploy. Après acquisition du
  verrou historique de concurrence, vérifier le HEAD actuel de main pour
  refuser un déploiement obsolète. Si main avance entre contrôle et dépôt
  effectif, le prochain run de publication est ordonné par ce verrou.
- Outre les preuves internes, l'artefact Pages est nommé
  github-pages-<github.run_attempt> dans upload-pages-artifact v3 (input
  name) et deploy-pages v4 (input artifact_name). Aucun déploiement PR,
  aucun repli sur un artefact d'une autre tentative. Voir les [inputs v3](https://github.com/actions/upload-pages-artifact/blob/v3/action.yml)
  et [inputs v4](https://github.com/actions/deploy-pages/blob/v4/action.yml).

## Avant intégration
1. Récupérer les trois blobs restaurés, exécuter python3 scripts/ci/test_pilot.py
   (27/27 requis), parser le workflow YAML et vérifier la syntaxe des commandes
   shell. Contrôler les permissions, les noms d'artefacts, les dépendances
   et les protections de branches existantes ; faire une revue indépendante.
2. Sur le candidat exact .108 reconstruit, moteur complet et build, inventaire
   complet sans omission ni doublon par rapport au lot autorisé. Vérifier les
   tests stationnaires et Arpenteur durcis sur le même produit. Les précédents
   faux échecs de CI ont été reproduits sur horloge de rendu lente, puis les
   scénarios ciblés rétablis sans changer le moteur ni réduire la couverture.
   Le test PC treuil garde un timeout historique de 95 s ; ancien shadow
   ~1.3 min, 76.946 s au préflight .108 : marge à surveiller, aucun gain de
   durée de ces correctifs QA promis.
3. Ne poursuivre qu'après la vraie publication .107, sans ancien job de
   publication séquentiel en vol. Lancer la recette complète sur la branche,
   puis sur main autorisé. Mesurer la durée effective, les résultats et
   l'intégrité de la publication Pages ; comparer au pilote .106. Ne jamais
   annoncer une version en ligne avant son contrôle public.

Le pilote de promotion d'artefact PR après fusion est distinct et reste
hors périmètre. Si le nouveau pipeline est en échec, diagnostiquer ; le
rollback est la restauration du workflow séquentiel et sa recette complète,
pas un contournement de tests.
