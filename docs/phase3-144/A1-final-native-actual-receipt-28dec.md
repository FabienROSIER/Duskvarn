# A1 final — reçus natifs + actual69 sur le produit d174cc0

**Produit exact :** d174cc0e6df8193f4e9c45d4077fa7fd07d58cd1, arbre5d7f590debf0089d510ff628269b2e628b8bd471, src6ca3977c08810f72d8f170572287ea892854dd0d, tests14450b5e20dac1330e26cbc27decb976271483ff. Parent A1 a176e78, uniquement correctif CSS Pause [preuve](https://github.com/FabienROSIER/Duskvarn/blob/173850b5dc835cdc250e5e5d5ace73c349ea77f3/docs/phase3-144/A1-pause-scroll-proof-28dec.md). Comparaison GitHub des trois gates et du correctif diagnostique : parent d174cc0, aucun changement src/tests du produit. Aucun merge ni publication ici.

## Natif final
[Run 52292945980](https://github.com/FabienROSIER/Duskvarn/actions/runs/52292945980), diagnostic d1aab7deb91f82ef2eade1e466920f3187157d9e, **15/15 jobs success** (13 partitions, builds/guards, aggregate). Aggregate job161727018102, log exact : `{"exactNativeGate":true,"files":398,"manifestSHA":"2b23b7765587fd371188be529ed14387c9b9a93c88bbab35f1281c89cf9ae191","sourceTree":"6ca3977c08810f72d8f170572287ea892854dd0d","testsTree":"14450b5e20dac1330e26cbc27decb976271483ff","totals":{"cancelled":0,"fail":0,"pass":2208,"skipped":0,"tests":2208,"todo":0}}`. Guards **33+24+8**, deux builds, inventaire historique762 tests/239 files; agrégation vérifie manifest, parent, disjonction, empreintes logs et comptages, exit0.

## Actual 69 : run originaire conservé RED et 18 lanes indépendantes strictement vertes
[Run 52292929755](https://github.com/FabienROSIER/Duskvarn/actions/runs/52292929755), diagnostic 63f91e8299c26476149706bbd34e6c5fafbf9638, terminal **failure** : lane touch 3/4, 18 autres lanes success. Total observé 68/69, mais **pas un run entièrement vert**. Les 18 reçus stricts JSON ont été lus individuellement (pas seulement statut du job) ; chaque ligne expected exact, unexpected/skipped/flaky0, tests uniques et un résultat passé sans retry.

| Lane originale | job | succès strict | unexpected/skipped/flaky |
|---|---:|---:|---:|
| massif-app | 161720638391 | 4/4 | 0/0/0 |
| history | 161720638811 | 3/3 | 0/0/0 |
| repair | 161720638820 | 1/1 | 0/0/0 |
| dent-copy | 161720638877 | 9/9 | 0/0/0 |
| lifecycle | 161720638967 | 1/1 | 0/0/0 |
| refresh | 161720639004 | 1/1 | 0/0/0 |
| borrow-save | 161720639233 | 5/5 | 0/0/0 |
| camp | 161720639244 | 1/1 | 0/0/0 |
| travel | 161720639245 | 4/4 | 0/0/0 |
| borrow | 161720638759 | 6/6 | 0/0/0 |
| field-ui | 161720638854 | 2/2 | 0/0/0 |
| t0-real | 161720638895 | 2/2 | 0/0/0 |
| ordinary-v12 | 161720638896 | 3/3 | 0/0/0 |
| borrow-return | 161720639001 | 4/4 | 0/0/0 |
| cape-ui | 161720639167 | 2/2 | 0/0/0 |
| title-ab | 161720639178 | 14/14 | 0/0/0 |
| alpine-map | 161720641681 | 2/2 | 0/0/0 |
| passive-touch-held | 161720641878 | 1/1 | 0/0/0 |

Total lanes originales indépendantes **65/65** (n=18). Lane touch exclue entièrement de cette somme.

## Cause réelle du RED touch et correction seulement diagnostique
Job161720641906, spec diagnostics/a1d-touch/preflight.spec.ts:52, appel ligne59 après held four-button→rotation→release. [Artifact 18047474829](https://github.com/FabienROSIER/Duskvarn/actions/runs/52292929755/artifacts/18047474829), SHA2568af0df0629d0c68803e5e24585d3076faca2776b65af3b7923d5d6f89a43b825 matérialisé. Premier Pause clavier réussi, déplacement6.5017m. Second tap `ppcq@360`: stable/enabled à44419.632ms, input réel point(814,29), boîte792,7,44×44, snapshot538 enabled ; tap effectif44594.1→44664.0ms ; snapshot547 après tap : Pause, Save, Retour titre disabled, panneau Pause hidden, **aucun nouvel événement document capture** (array console identique du premier tap). Snapshot611 à49763ms Pause réactivé. Capture visuelle = HUD réel paysage, icône Pause atténuée, aucune mauvaise cible. Causalité : sauvegarde passive réelle entre contrôle d'actionabilité et geste physique, barrière propriétaire refuse tôt. Ce n'est pas le correctif CSS. Aucun retrait du busy guard ni file d'attente/replay du geste. 

Correctif diagnostic [45a4edecefee9efa397d4d1690d9c5a2518a8fdb](https://github.com/FabienROSIER/Duskvarn/commit/45a4edecefee9efa397d4d1690d9c5a2518a8fdb), arbre f0a9721e2967b585a211f87821e42666affd7296, **même parent produit**, les 4 cas mêmes, assertions poses, rotation, ancien pointer release, historique, owner maintenues. Synchroniser les gestes Pause sur vraie nouvelle révision passive/ACK enabled, un seul geste frais (pas de retry, pas d'horloge ou writer truqués). Ajouter contre-exemple pendant concurrence réelle d'une transaction IndexedDB readonly maintenue par gets, sans écritures : vrai touch CDP sur Pause disabled, panneau reste caché, paire physique lue dans la transaction et verrou owner/Dent strictement inchangés ; relâcher le vrai read lock puis attendre l'ACK, nouvel acte volontaire.

[Run correctif 52295611883](https://github.com/FabienROSIER/Duskvarn/actions/runs/52295611883) job161729548038 **4/4 strict green**, 121.512s, expected4 unexpected0 skipped0 flaky0, no retry. Logs: `busy physical pause touch refused, row/owner unchanged 5` puis `real passive ACK after released competing read 6`, nouveau Pause physique après ACK et vrai save, clavier6.658333m puis touch après rotation6.736667m, état stationnaire après reprise et release, paire parent exacte et propriétaire unique. Trois autres tests inchangés passés. [Artifact18051345654](https://github.com/FabienROSIER/Duskvarn/actions/runs/52295611883/artifacts/18051345654), SHA256 28acc2a6edfaeaa1f7a45d6e2a78b49521cce6bcf80a4fcf3400d3c9e2c744c0.

**Reçu actual qualifié ciblé : 65 strict originaux + 4 strict correctif = 69/69 sur source produit identique.** Ne jamais présenter le run original comme vert ni effacer son RED. Correctif test seul rend le scénario honnête à l'état propriétaire, contre-exemple réel maintenu. Pas de changement produit ni seuil.

## Historique 762
[Run52292849993](https://github.com/FabienROSIER/Duskvarn/actions/runs/52292849993), diagnostic3064be39b5ff05c44612142ca10676534be4a216 : build/seal success, cinq shards en cours au moment du reçu ; qualification historique finale dépend du gate strict et de ses preuves, non revendiquée ici. H1 humain distinct. Intégration sous contrôle du coordinateur.
