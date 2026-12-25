# QA finale LAB UI — formes de construction

**15/15 E2E ciblés sur même code et dist : 3 nouveaux cumulés, 12 anciens sans aucune modification.** Aucun déploiement, aucune fusion. Environnement cloud uniquement, Chromium ELF, CPU5–8, worker1, retry0, maxfail1, trace off pour espace temporaire limité ; les délais et seuils historiques n'ont pas bougé.

Base exact .133 16d0f2db983d228ae0ca0777189e85bacba8a181, code initial testé 7b0427932b3c45a37bd68c7cffeed17032a61c62. Suite complète native 1137/1137, CI60/60, TS+build OK (voir [preuve native](QA-CONSTRUCTION-FORMES-UI-25DEC.md)). Seul le nouveau E2E a subi deux corrections strictement test-only : oracle exact ponctuation/refus 2703de92…, scroll Camp réel e029dccea… ; [RED1 et infrastructure](QA-CONSTRUCTION-FORMES-UI-RED-25DEC.md), [RED2](QA-CONSTRUCTION-FORMES-UI-CHROME-PARTIEL-25DEC.md), [Camp GREEN](QA-CONSTRUCTION-FORMES-UI-CAMP-25DEC.md). Aucune correction du code game lors de ces validations.

| Validation réelle | Résultat |
|---|---:|
| Nouveau 320×480 actif : paiement, forme/angle, Libre/Lié, cible44px et non-chevauchement | GREEN 28,0 s |
| Nouveau 844×390 actif : refus de stock natif exact, aucun débit, identité | GREEN 30,3 s |
| Nouveau Camp : angles possédés et terrasse, vrai scroll, dépose et remboursement exact | GREEN 14,1 s |
| Ancien caillebotis carré 320 et 844 achat/reprise | 2/2 |
| Ancien catalogue familles 320/844 et lecture seed42 | 3/3 |
| Ancien J3 rendu 320 reprise haute/retour sol et J3 UI 320/844 achat, montée, reprise, descente, démontage | 3/3 |
| Anciens pictos plans/recettes/Camp et Potager/Scierie II 320/844 | 4/4 |
| Total ciblé | 15/15 |

Journal exact 12 anciens (8,1 min) : [ui-formes-chrome-historique-25dec.log](proofs/ui-formes-chrome-historique-25dec.log), SHA256 `cf6783dca6ec2cc2582bc2fd78075b3b6a0d198387f6540a55a66c4ad2734c7e`. Captures historiques réelles : 62 ; nouvelles : 5 captures pertinentes inspectées (identité portrait, refus paysage, Camp terrasse, scroll de démontage, Camp palier remboursé). Les preuves de captures et SHA individuels sont dans les documents cités.

Manifeste dist SHA256 `99f87f46282b12952c3d403c075d8bf5120aa11c381879042960595c33080be2` avant/après les reprises identique. 48 GLB byte-identiques par rapport à la base. Inventaire final 637/202, byte-identique à l'inventaire avant corrections test-only, SHA256 `df20c75f0aee08bdfb50baf8055429bf209174d5609a7539c48f2f9d74963b49`, 3 nouveaux IDs seulement. Les autres 622 scénarios ne sont pas déclarés exécutés ici. Le code de jeu demeure exact, le nouveau spec final blob `4b738fec7727e5cc9dc165c69d329e7b62dea20b`, SHA256 `a068826b0fc7e6bd95dc0da271c3911985096e3f3409ec04ae6a94042d5731de`, GitHub re-lu exact au clone.

**Fin du lot** : vérifications locales complètes ciblées, branche LAB disponible pour revue/intégration orchestrée. Ne pas traiter comme publication .133.
