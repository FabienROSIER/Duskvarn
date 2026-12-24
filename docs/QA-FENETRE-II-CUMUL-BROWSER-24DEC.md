# Fenêtre II cumul — recette Chromium réelle complète des neuf identités II

Source test `d2f038c249ff7e28dc02fb4cd61d0666b30ba54d`; parent audité runtime `b2cf205902be98283c4f6e107bf9195bc23888e0`, proof parent `169929eec903c5aafdfb6591e6e92e3bb60856f8`. Les 86 fichiers du dist compilé à nouveau sont strictement identiques au manifeste audité `4a027fae15aed07796ca5aa268fc191453b983a6c63970e2cb9cf7014514e7bd`. CPU cloud 5–8, exécutions exclusives une par une, 1 worker 0 retry max-failure1. Aucun changement de runtime/de version/PR/déploiement.

**9/9 identités II sur vrai cumul, toutes GREEN dans 6 exécutions distinctes.** Toutes les exécutions listées : sortie 0, résultat attendu pour chaque identité, 0 skip/échec/flaky/retry. Les quatre historiques pré-correctif réussies ne sont pas comptées ici ; leur preuve est [séparée](QA-FENETRE-II-BUDGET-BUREAU-24DEC.md).

| Identité réelle | Durée test | SHA-256 JSON |
|---|---:|---|
| Bureau 1280×720 : aperçu strict, paiement, vrai modèle ouvert/fermé, reprise, ouverture gratuite et remboursement exact | 127953 ms | `b9629d9935ebf67d9c7e120e6c62ed806537ffa44cb6d89e8de21b7b5804805b` |
| II seul, I réellement refusé, primaire II sélectionné, autre slot I protégé | 25037 ms | `67676893f03f341fe5999ab875e6283478b97ea4be8998bb610b343aa428d9c8` |
| II seul, I réellement refusé, vrai secours II sélectionné et primaire illisible | 27325 ms | `328ebda8ac14f58f8923b186f47ddf3534c8e96847bb8c34b4ab015c9e709486` |
| II primaire + véritable I en secours : blocage réel si I manque, retry I puis montage/export II | 12459 ms | `82b88a3fb25b938259c5903142c5ceaef97b48e8bc4e35f493a19bd9f77e6c5d` |
| II réellement refusé alors que I prêt : aucune reprise/substitution/écriture du carnet II | 2461 ms | `788220191f781e2742572749d3767b3eaf873c8234338bf65bab30891006d94c` |

Régression des quatre identités II historiques sur le cumul, run unique 4/4, total 174849.883 ms, JSON SHA-256 `da3141a415db943d45185ee8b9135d409e262dd4688ae4052eb359aecdfa36a8` :

| Identité réelle | Durée test |
|---|---:|
| 320×480 : refus du vrai asset, retry, aperçu strict, paiement, ouverture/fermeture, reprise, remboursement | 49519 ms |
| 844×390 : vrai aperçu strict, paiement, ouverture/fermeture, reprise, remboursement | 79413 ms |
| Vrai asset II absent : les deux ordres de copies, import direct refusé, retry, montage avant reprise/export | 14923 ms |
| Vrai secours choisi puis import prêt : montage avant reprise, export exact et octets intacts | 27847 ms |

Bureau : durée réelle >120 s, confirmant le délai global observé auparavant. Budget total bureau mesuré 180 s, mobile120s, expect local8s et transport20s inchangés. Tous gestes réels, ratio1, 44px et cinq points de cible, mêmes quatre témoins de montage pose/clé/état, vrais octets primaires/secours avant reprise, coûts et remboursement. Pas de forced click ni de changement de gameplay. Captures réelles PC, SHA-256 : aperçu Camp `3e05bcaabf3cfcd7c410950bf157cda502f12c52bcb87354290a73a0aa83af75`, ouvrage ouvert `ddb3da7de04996ee250616cf8fbda862df224ee4c3d20c24e20b247da17c1250`, ouvrage fermé `1df387fadea27d3f15dd3bc68252569d76d5482938c2677eb72a2cc9f47165de`.

Les quatre nouveaux gardes indépendance ont tous été réellement exécutés ici. Dans les deux choix II-only, l'ancien slot distinct I reste intact, le jeu reprend le vrai II, statut Pause uniquement II Blender et action gratuite de volet avec pose réelle. Le cas mixte ne contourne jamais le besoin de I dans la copie de secours. Le dernier cas absout uniquement le vrai I, jamais un faux II.

## Régression Fenêtre I sur le même cumul exact

Cinq identités I préexistantes, fichier de scénario inchangé, run unique **5/5**, sortie0, 0 retry/fail/skip/flaky, wall 178759.303 ms. JSON SHA-256 `20b57df42f3dcd21ce1ca78ab6f15657e292c2031a5b5b2b4761272373a76d26`.

| Scénario I historique | Durée |
|---|---:|
| 320×480 : vrai aperçu, refus sans débit, pose et démontage natifs | 26725 ms |
| 844×390 : idem | 34785 ms |
| 1280×720 : idem | 61907 ms |
| Carnet I absent, retry et montage réel avant reprise, deux originaux intacts | 19868 ms |
| Vrai secours I choisi, import prêt, vrai montage, export et octets préservés | 33503 ms |

**Bilan navigateur ciblé exact cumul : 14/14 identités distinctes (9 II + 5 I).** Les 629 identités complètes ne sont pas déclarées jouées ni qualifiées pour publication. Aucun test téléphone physique, aucune nouvelle version publiée ici.
