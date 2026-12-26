# J6 P1d-b — accès direct au casier, correction étroite LAB

Base exacte `0d3bc41a6f19a044c7d1299473e7f217f76988d9`, arbre `6c076e8b4ccad34214436e687d78e3755a016f71`. Autorisation explicite de Fabien : correction du seul accès au casier sur une branche LAB et suite complète de régression avant toute publication. La précédente preuve RED isolée est conservée dans son parent : [preuve du défaut](CONSTRUCTION_J6_P1DB_CASIER_RED_LAB.md).

## Correction minimale

`crateAccess` applique le helper de balayage déjà qualifié `checkJ6Route` exclusivement aux demandes directes du joueur sur le Rivage avec un enregistrement J6. Les plans viennent exclusivement de `validateJ6NativeRecord` après toute sa validation existante ; une dérivation indisponible refuse. Le callback optionnel retourne localement les plans/unités déjà authentifiés, immédiatement avant le retour de la copie gelée, sans modifier la mathématique ni la sérialisation. La validation d'accès irréversible appelle `crateAccess` avec `fromPlayer=false` : elle ne réentre donc pas dans la nouvelle garde. La taille des pas, la réserve de hauteur de .05 et les anciens contrôles restent identiques. Les autres régions et le chemin sans J6 restent inchangés.

Source `src/world.ts` : blob `719046c27ada18091f4e2aa988560a2ade23c89c`, SHA256 `e6fd9c26e618d38085b36cdbf338716c159cb515fcaa2359737e6f9b86a85a40`. Test diagnostique `tests/construction-mezzanine-crate-route-lab.test.ts` : blob `e895279ec37c1648a57216f49a5b2fd0ef80992f`. Les 1994 autres fichiers trackés de la base (1996 au total) ont été contrôlés par hash et sont identiques, avant ajout de cette preuve. La branche de prototype CAS pure est indépendante et non modifiée.

## Vérification causale et régression

- RED isolé observé avant modification : `real supported casier cannot withdraw through L slab ...`, assertion `true !== false` au premier retrait. Source et historique RED préservés.
- GREEN du même test sans changer ses assertions : retrait, retrait multiple et dépôt à travers L refusés, octets intacts ; retrait normal depuis l'autre voie puis carnet LAB relisible. TypeScript strict OK.
- Premier full après correctif : 1172/1173, unique échec du test diagnostique qui exigeait expressément la traversée pré-fix sur un clone J6. Le test a été corrigé pour conserver le contrôle positif **sans J6**, ajouter le refus du même accès J6 et la parité complète du clone bloqué, et garder le détour positif et les quatre rayons natifs. Aucune autre règle/test n'a changé. Ancienne trace du défaut conservée dans son commit parent.
- Ciblés finaux : **6/6**, y compris les quatre gardes historiques/J6 et les deux tests du trajet pur. Les quatre rayons obstrués rencontrent toujours `landing:high-slab`, segments 9/18/10/13, et la vraie approche alternative (-23.4,4.9) reste 4/4 claire. Le carnet de départ 1408 octets conserve SHA256 `01b318f6a6e12f876f75c8f1dcf8289a9d5ab99c4fefc29865dc371f97d81bbf` ; le contrôle sans J6 effectue réellement bag bois 52→53.
- Full finale **1173/1173**, 0 échec, skip ou annulation, 181733.945 ms, CPU0. **60/60 CI unitaires** ; TypeScript strict et Vite build 83 fichiers verts (avertissement taille de chunk non bloquant, historique).
- Ancien lecteur `.131` exact `63eb7edec0d8e29abb77ce9571fc19f0d6626073` : quatre blobs historiques vérifiés, refus du nouveau record J6 marqué dans world/wrapper v6/7/8/9 et 16 ordres raw/backup avec/sans wrapper, **0 écriture**, anciens octets ordinaires roundtrip. JSON de preuve SHA256 `930437e1d9ff79294ba3ee3361b4d8d469d47a030cea7b49f10e6e56a355819f`, bit-identique à la preuve P1c déjà scellée.

Empreintes des sorties brutes locales (les journaux d'exécution ne sont pas publiés intégralement, notamment leurs chemins de travail) :

| Sortie | SHA256 |
|---|---|
| full avant mise en cohérence du test | `f3aae1822142e46054de708f255a1296943294b2244910cd36073a6690595f96` |
| ciblés finaux | `e4adfa8f6a3ff0c877aaf5961b5d0e7796e8046358fd5b852adc10b12097e6cc` |
| full finale | `615c52a25c1aca1356eac87cfef9d7619fc09f1002b8dc55cc8d53196cb78b20` |
| CI | `76114b263f9aa315a2faafb476bcd623d03b60f08b32fe850f237abfad813f23` |
| typecheck | `459b5d10b23a18fa007fb51b8dd1281a38ed33a47d9642af476a41cbf529a820` |
| build | `5d429506413daf92e8ecfb3fed9d853209efcb24b3c90edb87377fce2f2c807b` |

Commandes : `node --experimental-strip-types --test tests/construction-mezzanine-legacy-guard.test.ts tests/construction-mezzanine-crate-route-lab.test.ts`, `npm test`, `python -m unittest discover -s scripts/ci -p 'test_*.py'`, `npm run typecheck`, `vite build --configLoader runner`, `node --experimental-strip-types scripts/qa/j6-codec-old-reader.ts <checkout-ancien-exact>`.

Ce correctif couvre l'accès direct au casier porté dans la fixture J6 LAB, et les véritables appels natifs qui emploient cette garde. Il ne prétend pas résoudre les transitions de plancher/porte indépendantes, le mouvement global du héros, le démontage, les casiers non supportés, la totalité de J5 sur terrain J6, ni un achat J6 natif. Aucun utilisateur, aucun carnet réel, aucun Chrome, aucune activation du J6, aucune PR/main/version/publication de production.
