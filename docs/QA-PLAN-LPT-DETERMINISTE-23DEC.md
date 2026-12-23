# LAB — Répartition déterministe des recettes par coût (23/12, 17 h 00 CET)

**Statut : étude et prototype autonome. Pas de modification CI, pas de lancement de workflow, pas de déploiement.** Le candidat .126 reste frozen; branche de laboratoire distincte, fondée sur `0e7980c4b80a63f9c01a0f76178de51b6f2a0316` (arbre `c4f5b1d39f8ea21eac26be2df8f5e76bd8817a99`). Inventaire complet scellé : 546 cas / 180 fichiers, canon SHA-256 `2716413e9ef7f5394bd28c01d62bf3cd45f888659098f2546a439081ee4a3f60`. Aucun test en moins, aucune différence volontaire de timeout, retry, worker, projet ou artefact.

## Données réelles

Logs GitHub Actions (sommes des durées des cas réussis **au premier essai** ; ni temps mur total, ni retries, ni erreurs maquillé en réussite).

| Recette | Jobs (lot 1/2/3) | Cas réussis premier essai | Somme des cas (min, arrondi) | Temps navigateur publié (min) |
|---|---|---|---|---|
| PR117 | 158447125051 / 158447125021 / 158447125050 | 171 / 162 / 162 | 22.50 / 28.95 / 33.78 | 22.6 / 29.1 / 33.8 |
| Push #217, run 51300251888 | 158474088977 / 158474089058 / 158474088986 | 171 / 162 / 162 | 38.08 / 17.39 / 57.19 | 38.2 / 17.5 / 57.3 |
| PR119 #219, run 51322755151 | 158550563718 / 158550563742 / 158550563688 | 183 / 181 / 175 | 27.25 / 38.82 / 63.37 | 27.6 / 38.9 / 65.4 |

PR119 : un flaky carte, un échec scierie (deux essais rouges). **Aucun gate n'est assoupli.** La durée #219 du lot 3 est proche du timeout job 75 min. Écart de vitesse sur mêmes groupes PR117 vs #217 : environ 1.69 / 0.60 / 1.69. Variabilité inconnue (WebGL ou capacité finale) ; poids ne garantissent pas la vitesse d'un runner. Les durées arrondies affichées par Playwright sont les données sources.

`history.json` contient les agrégats exacts de chaque fichier : convertir ms/s/m des lignes de reporter `✓ <numéro> tests/<nom>.spec.ts:<ligne>:<colonne> › ... (<durée>)`, exclure explicitement `(retry #...)` et tout `✘`, convertir en ms entiers ; additionner et compter par fichier. Les trois séries totalisent 1 529 premières réussites, 178 fichiers connus sur l'inventaire actuel. Codes sources/jobs intacts et consultables. Historique canon SHA-256 `c9246bf52561b0b77bbcde1f9b259f5b96a74eff2acb0bfb32c2eccce234f242`.

## Algorithme et simulation

Poids du fichier = nombre actuel de cas × médiane supérieure arrondie des moyennes entières (millisecondes / cas réussis premier essai) des runs qui l'observent. Deux nouveaux fichiers UI (2 cas chacun) : fallback conservateur nearest-rank P90 des taux connus, **27.434 s / cas**, pas zéro ; le cas carte ajouté reçoit le taux de son fichier. Ordre décroissant poids, puis nom ASCII en cas d'égalité. Affecter à la charge la plus faible, numéro de lot en cas d'égalité. Toujours 3 lots, fichier entier, 1 worker chacun.

| Lot | Fichiers | Cas | Coût estimé min |
|---|---:|---:|---:|
| 1 | 60 | 182 | 42.00 |
| 2 | 60 | 200 | 42.02 |
| 3 | 60 | 164 | 42.00 |

`plan-126.json` est le résultat exact. Union des 546 identités + métadonnées originales vérifiée en mémoire par `pilot.inventory` sur le JSON de liste scellé existant (3 ensembles disjoints ; égalité stricte des 546 cas).

Revalorisation hypothétique **sur les mêmes réussites observées** (les nouveaux/manquants restent exclus des deux côtés pour cette comparaison, pas une durée prédite complète) : max PR117 30.99 vs 33.78 min ; #217 39.22 vs 57.19 ; #219 43.68 vs 63.37 min, ~31,1% de réduction simulée du goulot. Hold-out : apprentissage PR117+#217 uniquement, donc #219 non vu ; redistribution sur #219 mesurée par mêmes sommes de cas premiers essais : **43.49 / 42.00 / 43.95 min** vs 63.37 (= -30,6% simulé). Ce n'est ni un nouveau run, ni une économie réelle garantie. Tests échoués/relancés absents de ces comparaisons mais devront rester dans tous les parcours réels. Le prochain run mesurera le temps mur par lot et total, sans modifier la règle de succès.

## Vérification fail-closed avant adoption éventuelle

1. Générer l'inventaire complet avec la commande existante `playwright test --list --forbid-only --workers=1 --reporter=json`, sur le **nouveau checkout exact** à valider, et conserver les octets/seal actuels. Planifier à partir des cas actualisés : le fallback gère les nouvelles specs.
2. Exécuter trois `--list` réels, chacun avec ses sélecteurs de fichier, sans `--shard`, même config, mêmes workers et reporter JSON. Passer chaque regex en **argument séparé** (pas de concaténation shell/eval). Les sélecteurs sont ancrés au chemin absolu `/tests/<nom>.spec.ts$`, noms échappés. Le Playwright local installé utilise une disjonction sur les arguments file regex (`createFiltersFromArguments`), mais ne pas présumer que cela suffit : **exiger le listing natif réel** de chaque groupe. `validate_lists` refuse la moindre identité, ligne, colonne, titre ou attribution différente et tout plan non recalculable. Aucun nouveau `--list` ciblé exécuté aujourd'hui : le checkout .126 partagé porte désormais une modification de la scierie. Aucun navigateur utilisé pour cause de priorité de diagnostic.
3. En exécution future autorisée, la distribution remplace uniquement l'argument `--shard` par les sélecteurs, sans `--grep`, sans modifier les timeouts, retries de config, 1 worker, `--forbid-only`, reporters list/json/blob, scellement exact, preuve shard et archivage. Les rapports doivent correspondre à chaque sous-inventaire, en sus de `pilot.check_results` existant : union stricte, merged blob strict, aucun flaky/skip/fail/retry même si Playwright retourne 0. Refus de build/manifest/provenance/changement main inchangé. Pas de changement ni d'élargissement de promotion.
4. Si invalide, arrêter avant tout navigateur, conserver policy actuelle et preuve diagnostic ; ne pas « compléter » à la main. Aucun fallback silencieux à un test partiel. Mesurer un pilote exhaustif sur la branche de laboratoire avec politique strictement identique, seulement après GO root et version stable. **Pas encore qualifié pour CI ou Pages.**

Commande locale, depuis la racine :
```sh
python3 -B experiments/qa-lpt-balanced/planner.py .tmp/inventory.json experiments/qa-lpt-balanced/history.json > /chemin/prive/plan.json
python3 -B experiments/qa-lpt-balanced/planner.py .tmp/inventory.json experiments/qa-lpt-balanced/history.json --check-plan /chemin/prive/plan.json --actual-lists /chemin/prive/l1.json /chemin/prive/l2.json /chemin/prive/l3.json
python3 -B experiments/qa-lpt-balanced/test_planner.py
```

Prototype Python stdlib : RED absence de la fonction (test du contrat), GREEN **5/5** tests : affectation manuelle/cas équitables, déterminisme, garde pattern regExp, manque/extra/duplication/mauvais lot/modification métadonnée, plan altéré, historique invalide. Vérification réelle inventaire source .126: 546/546 IDs exactement une fois, 180/180 fichiers. Scripts du produit, tests historiques et workflow inchangés. Aucun coût de runner/PC/Codex user.
