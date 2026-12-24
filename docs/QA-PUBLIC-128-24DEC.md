# Duskvarn 0.1.128 — preuve de publication 24 décembre 2026

**Publication réelle :** [jouer à Duskvarn](https://fabienrosier.github.io/Duskvarn/). Lien transmis par l'orchestrateur à Fabien à 14h14:46 CET après vérifications. Source fusionnée `c3ea1890adba3c5bd9b5f960db8879bed58b22af`, arbre `62b904bb7740227236a31c9ca55ff19acbae3e45`, parent .127 `ddda6493707a36151892bd7137e66332d7bf50a3`. PR124 source qualifiée 583/583 puis contrôle intégral post-fusion. Ce commit de preuve est documentaire uniquement, sur branche distincte; aucun changement du jeu, de la politique CI ou du déploiement.

## CI de production et artifact réel

[Run 51582317330](https://github.com/FabienROSIER/Duskvarn/actions/runs/51582317330) (production fallback, pas réutilisation silencieuse), build job159427344075 : 863/863 natifs, 60/60 gardes CI, type/build et inventaire 583 tests/192 fichiers. Shards jobs159427928730/159427928699/159427928806. [Vérification gate](https://github.com/FabienROSIER/Duskvarn/actions/runs/51582317330/job/159458481338) : **583/583**, [196,190,197], durées navigateur [2677,3359,1943] s, 0 flaky/skip/fail, dist 80 fichiers avant ajout du marqueur de publication. Prepare Pages159458670593, [deploy159458823530](https://github.com/FabienROSIER/Duskvarn/actions/runs/51582317330/job/159458823530) terminé success 13:10:40Z. Artifact17770317262 `github-pages-1`, ZIP 5 043 355 octets, digest GitHub et octets téléchargés SHA256 `1b0a70c25d914651800a19d5b9450aa8ce8e87a37e920617b9672b96590d8816`. Metadata GitHub du run et job verify consultés séparément.

## Octets HTTP et smokes effectifs

L'orchestrateur a téléchargé l'artifact CI réel et vérifié toutes les ressources HTTP publiques : **81/81** fichiers hors manifeste, **10 309 161 octets**, manifeste CI et HTTP SHA256 `30dd1f92884f7d15a2357fdf8998ccbae616573307b3733af6fde69969d844e8`. [Manifeste original](proofs/public-128-24dec/SHA256SUMS) copié byte exact. build.txt public désigne c3ea exact. Smoke Chromium cloud sur ces octets publics vérifiés, 1 worker 0 retry, cinq scénarios effectifs :

| Cas | Durée |
|---|---:|
| Auvent: ancrage, second auvent, passage et scierie | 24 073 ms |
| Canot: nouveau GLB bloqué tant que navigation verrouillée | 3 466 ms |
| Catalogue 320 portrait court: vraie carte entière, carnet acquis | 19 531 ms |
| Déplacement établi tactile: Libre/Lié respecté dès première visée | 41 345 ms |
| Plancher porteur P1a: support, vrai GLB, carnet 320×480 | 19 948 ms |

Total runner 111 537.022ms, 5/5, 0 inattendu, 0 skip, 0 flaky. Après smoke, vérification 81/81 intacte, curl build.txt toujours exact. [Receipt compact](proofs/public-128-24dec/smoke-receipt.json) (métadonnées et empreintes, sans chemins cloud privés), [reçu HTTP](proofs/public-128-24dec/public-verify.txt), [résultat manifeste post-smoke](proofs/public-128-24dec/post-smoke-check.txt). JSON brut du runner SHA256 `eb27a44eeafe3b88f668d50b76c7e61d72b0d953ca0ca07facae5831925f0f16`, log SHA256 `a11c328a515df23321f994497ac69af1bb5e38e8664fa524439f79b4b304a28f` (conservés dans cloud par l'orchestrateur, non publiés avec chemins privés). Preuves visuelles authentiques originales, aucun redessin : [auvent aperçu](proofs/public-128-24dec/auvent-apercu.png), [pose](proofs/public-128-24dec/auvent-pose.png), [débit](proofs/public-128-24dec/auvent-debit.png), [catalogue initial](proofs/public-128-24dec/catalogue-320-initial.png), [sélection](proofs/public-128-24dec/catalogue-320-selected.png), [P1 avant](proofs/public-128-24dec/p1-avant.png), [après](proofs/public-128-24dec/p1-apres.png). Canot/déplacement attestés par résultats réels du runner, pas de capture inventée.

**Conclusion : .128 publiée et vérifiée à cet instant**. La version future .129 et les études J6 sont indépendantes; aucun de leurs éléments n'est présenté comme déployé. 

