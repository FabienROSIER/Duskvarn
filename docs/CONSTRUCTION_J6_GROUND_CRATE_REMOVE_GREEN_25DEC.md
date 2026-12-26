# J6 LAB — démontage direct du casier au sol corrigé (25 décembre)

Source `588575f2309162967a659c637ffbd9a7d5e4c9b1` arbre `1781ba41df5157eb357869e8c03b0431429e50ec` recalculé sur copie testée. Parent RED `b3f77f09fa84c94c5effa0856de9dd0927f8b348`, [preuve RED](CONSTRUCTION_J6_GROUND_CRATE_REMOVE_RED_25DEC.md), test exact inchangé blob `093e3453484610f59455cfefea556e1949f97cfb`. Seul fichier modifié : world.ts blob `8d1c673811b1a797c3d24980d9c261e486a901f0` (+2/-2 : commentaire + une condition).

Le vrai `manage(remove)` appelle la garde commune `directCrateAccess` lorsque casier ou ancien support. Support historique conservé : même crateAccess. Casier au sol sans J6 ou hors Rivage : comportement précédent. Casier au sol Rivage J6 : refus avant toute mutation si aucun accès pratique. Casier non vide conserve son refus et le prix/remboursement, limite de stock, dépendance de plancher et serial ne changent pas. Aucun autre chemin manage/production/crafting/appui/codec/paiement touché.

## Vérification
- RED 4/5, remboursement fautif à travers quatre vrais balayages slab. GREEN 5/5 nouveaux, même assertions. **27/27** ciblés, incl. transferts directs, support initial, CAS natif et J5.
- Casier vide posé réellement au sol (-21,6.5), L fixe fixture synthétique mais record validé natif; joueur (-23,9.1) quatre rayons sur landing:high-slab segments 9/18/10/13. Refus démontage, carnet ET JSON State exacts, casier conservé. Détour (-23.4,4.9) 4/4 libre : vrai remboursement unique **+3 bois +1 fibre**, sac 56/57/60/0→59/57/61/0, atelier/serial intacts, clone relisible LAB, second geste refusé sans mutation. Sans J6 même geste ancien valide, carnet ordinaire roundtrip; casier supporté bloqué reste à son emplacement et démontage au détour laisse plancher porteur intact. Casier rempli refuse même au détour jusqu'au retrait, confirmé sans débit. Trace fixture jointe.
- Full native **1193/1193** =1188 historiques+5, 0 échec/skip/cancel, 207392.174 ms CPU0. CI 60/60, strict TS et Vite build exit0, 83 fichiers, 53 communs byte exacts dont tous assets non JS/index. Ancien lecteur .131 exact 4 blobs, v6–9, 16 permutations raw/backup, 0 écriture, preuve bit-identique à P1c.

| sortie | SHA256 |
|---|---|
| RED | 0e7f1590121cb2c9d00a21c8fb44964a0d5a334de773f31d052f3626812c28ba |
| ciblés | 8c4ffb21427fa33b499c6e8eab40c0e788b38a42be350ed994df8f7745845b2d |
| full | 1ea45126ac24b8229b9aeba9465fe3805bc41ab26a458741a2b013a9ee13c622 |
| CI | 8bf66c4f8082ad7c1afb22efe209f1cde2cea5cc31bdfa7b8f713f0f57cc8b16 |
| TypeScript | 459b5d10b23a18fa007fb51b8dd1281a38ed33a47d9642af476a41cbf529a820 |
| Vite build | aafed60503d41018164695f88facb1063f51d3b08525f5305455bff50859bf55 |
| ancien lecteur | 930437e1d9ff79294ba3ee3361b4d8d469d47a030cea7b49f10e6e56a355819f |

Aucun Chrome/main/PR/version/production. Aucun nouveau paiement/activation J6. Les approvisionnements indirects construction, atelier et scierie restent inchangés intentionnellement : audit séparé de la relation poste↔casier avant correction.
