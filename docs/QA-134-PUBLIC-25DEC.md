# 0.1.134 — publication vérifiée, 25 décembre 2026

**Jouer :** https://fabienrosier.github.io/Duskvarn/?v=3e45c5b7

Commit public 3e45c5b70834ea0d7ba2faf5f76fbfd69c655389, arbre 40ae1ab796c65aa7859f4f0d39fa5a6a06cd7fcc. Fusion de la PR132 autorisée ; gate frais #248 : 1165/1165 natifs, 65/65 tests CI de contrat, 647/647 parcours navigateur, aucun fail/skip/flaky. La correction du témoin historique de marche après montage réel a conservé le runtime et les seuils.

## Production indépendante

La [production #249, tentative 1](https://github.com/FabienROSIER/Duskvarn/actions/runs/51820858932), a qualifié la version fusionnée puis déployé son artefact réel. Le job de gate 160227443628 est vert : 647/647 scénarios, répartition [108, 131, 147, 138, 123], durées [1436, 1728, 2831, 2186, 2967] secondes ; aucun échec, skip ou flaky. Les 1165 tests natifs et les 65 tests CI de contrat sont verts.

Artefacts GitHub Actions de cette même production :
- preuve 17864467695, SHA256 c9288fc0f24e3eccf4b7bafa9a24ba0df239956a3cf4d7b3b22622c7f8ef74f5 ;
- build 17862620939, SHA256 bc2c91fffcb9f52e6e9ee6b1abf46d848ca4942a936777de90f007ebe033b6ca ;
- Pages 17863844845, ZIP SHA256 29890f0b56688ca76302e2e99f102d68fb7bf2f91c43af30b4450f6bbdfd1ff5.

Le job deploy 160227876465 a réussi le 25 décembre à 18:13:06 UTC avec exactement le même artefact Pages et le même commit. La vérification HTTP publique confirme **87/87 entrées** du manifeste (11 868 822 octets) ; le manifeste est identique, SHA256 f01e7478bbde409f1b640d4bd96025eec860f128d3915ed6b4f3cfcdfde64959. Le marqueur public de commit est exact et a été revérifié après les tests publics.

## Recettes additionnelles après publication

Dix scénarios de fumée navigateur supplémentaires, exécutés sur un miroir des octets HTTP effectivement publics, sont verts : **10/10**, 331,776 secondes, sans échec, skip, flaky ni erreur. Le rapport de cette recette a l'empreinte SHA256 f5175c561c0b17f8c05855597b359c1ab7101da897ae4d036268956afc0f31ca. Les journaux/captures bruts restent en preuve locale ; aucune donnée de joueur n'est incluse dans ce document.

Le lien de jeu a été transmis le 25 décembre à 19:21 CET après vérification. Ce bilan confirme la .134 publique, pas la publication ultérieure .136. Les notes de préparation .136 reflétaient l'état de vérification au moment de leur rédaction ; ce rapport confirme le parent public réel. Le gate et la production .136 demeurent distincts. J6, Massif et les autres laboratoires non qualifiés ne sont pas revendiqués par cette publication.
