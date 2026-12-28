# A9 cumul v2 — reçu historique du contrôle navigateur rouge

28 décembre 2026 — preuve documentaire uniquement, sans modification produit ni relance.

- Produit exact : `cb105852e01b857f2316513d30a54222e3476c80`.
- Commit de diagnostic : `6cc4214342bfee74808390ffc370bb0959ee7509` ; seul fichier de workflow ajouté `.github/workflows/a0-final-standard-28dec.yml`.
- Arbres contrôlés par le build : src `9b2e867490bc0ade0b4c670320f9593e2297b512` ; tests `c7f4247a530d2cabe081186a821b767386c5b1d6`.
- [Run 52313844337, tentative 1](https://github.com/FabienROSIER/Duskvarn/actions/runs/52313844337) : **ROUGE**, pas de promotion autorisée.

## Résultats originaux des cinq partitions

Lecture des cinq logs bruts terminés, y compris les lignes de résumé Playwright. Aucun nouveau cas rouge non déjà identifié ; pas de flaky ni de skip rapporté dans les résumés. Les huit cas ont échoué, ne sont pas comptés comme réussis au motif de corrections ultérieures.

| Partition | Job GitHub Actions | Réussis | Échecs | Cas identifié |
|---|---:|---:|---:|---|
|1|[161791485751](https://github.com/FabienROSIER/Duskvarn/actions/runs/52313844337/job/161791485751)|147|1| `construction-series.spec.ts:174`, 1280×720 souris/clavier : attente masquée mais élément visible |
|2|[161791485880](https://github.com/FabienROSIER/Duskvarn/actions/runs/52313844337/job/161791485880)|146|1| `mur-browser.spec.ts:64`, tactile portrait, rotation/extension pendant chargement tardif : tap sur cible désactivée |
|3|[161791485790](https://github.com/FabienROSIER/Duskvarn/actions/runs/52313844337/job/161791485790)|154|2| `passive-notice-placement.spec.ts:118`, 1280×720 et 844×390, géométrie de l'avis refus/aperçu absente |
|4|[161791485707](https://github.com/FabienROSIER/Duskvarn/actions/runs/52313844337/job/161791485707)|161|1| `construction-window-wall-browser.spec.ts:27`, Fenêtre I 320×480, ancien avis de modèle indisponible encore visible |
|5|[161791485651](https://github.com/FabienROSIER/Duskvarn/actions/runs/52313844337/job/161791485651)|170|3| `plancher-porteur.spec.ts:17`, P1a 1280×720, 320×480 et 844×390, locateur strict .camp-card correspondant à deux cartes |
|Total||**778**|**8**|**786** cas de l'exécution d'origine |

Le job final [verify 161834894293](https://github.com/FabienROSIER/Duskvarn/actions/runs/52313844337/job/161834894293) a correctement refusé les statuts de partitions rouges. Il n'existe pas de preuve agrégée verte pour cette exécution. Ce décompte provient des logs bruts, pas d'un rapport fusionné certifié.

## Identité des artefacts originaux

Digests SHA-256 retournés par GitHub pour les archives d'artefact, tous associés au même commit diagnostic `6cc4214`. Chaque résultat de partition conserve son rapport brut, inventaire et preuve d'intégrité ; les liens sont soumis à expiration de rétention GitHub. Le digest publié n'est pas une affirmation de retéléchargement indépendant de chaque octet.

| Nom | ID/lien GitHub | Digest publié |
|---|---|---|
| duskvarn-result-1-4 | [18064200110](https://github.com/FabienROSIER/Duskvarn/actions/runs/52313844337/artifacts/18064200110) | `sha256:1ccff96eeb9a7d408e2ca5d2a26346bda67f8aeae49f9ae616f90c4729e4b448` |
| duskvarn-result-1-2 | [18062180990](https://github.com/FabienROSIER/Duskvarn/actions/runs/52313844337/artifacts/18062180990) | `sha256:b2f075c0e71544f729fe3e75029e726472a2fe29b376953faa5e65fb1fb500f8` |
| duskvarn-result-1-3 | [18062034426](https://github.com/FabienROSIER/Duskvarn/actions/runs/52313844337/artifacts/18062034426) | `sha256:9e98a8eece275cbc899a5725d5f643851c43b6015882723e828189a082e3140f` |
| duskvarn-result-1-1 | [18060792693](https://github.com/FabienROSIER/Duskvarn/actions/runs/52313844337/artifacts/18060792693) | `sha256:a1f6136fa3a27da6df7c5dfae18323430b67a95ac48b52e32013d885c90dfef3` |
| duskvarn-result-1-5 | [18060524912](https://github.com/FabienROSIER/Duskvarn/actions/runs/52313844337/artifacts/18060524912) | `sha256:846aa83151a7967d2a8ad816d65c1a378bf4e09b45108828c70f2ea2f8dca497` |
| duskvarn-build-1 | [18056094046](https://github.com/FabienROSIER/Duskvarn/actions/runs/52313844337/artifacts/18056094046) | `sha256:4632ccaa89561314eb811ca1304ccd1a9acc1818d41ab097aeb046f62ee0648b` |

Le build commun scellé et le workflow restent identifiables au commit de diagnostic exact. Les corrections ultérieures doivent faire l'objet de réception sur leur propre identité produit, sans réécrire ce résultat historique. Aucune autre anomalie indépendante n'a été observée dans les lignes d'échec finales. Aucun test, code fonctionnel, asset, fichier de sauvegarde, branche LAB ou main n'a été modifié pour établir ce reçu.
