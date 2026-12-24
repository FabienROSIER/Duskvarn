# Staging .128 — candidat LAB, aucune publication

Base parent exacte : 140f875f9b5ed419fe295d972ac49759c77c02e9 (arbre ad249e63348fe61aa5942d26dfaa9235f395a6e6, PR122 .127 en attente de recette complète 51555151766). La publication .127 n'est pas constatée lors du staging ; .126 reste seule base publique vérifiée. Le staging sera reparenté au véritable SHA publié .127 seulement après sa qualification intégrale.

Delta binaire exact cfe5ab639074b4434c22175d69dc79f113561ca5 → 656a21b138c4313ca77f45dbc82f88e7d31c7d7d (70 chemins, tree 64574d82e7d7dac8c6a8e57c0557c1f21cdb96bf). Application sur 140f sans conflit. Avant changement de version/docs, seule différence d'arbre par rapport à 656a : tests/ui-prix-recette.spec.ts, blob 9eacc04214fbbbb0cc36589ba9173bc08b34366d identique à 140f. Le staging ne contient pas les options haches lisibilité, décor durci, J2, J4 ni nouvelles portes.

Version candidate 0.1.128 dans package.json et package-lock.json uniquement (pas de changement des dépendances, gardes, workflows ni politique CI). ROADMAP/CHANGELOG distinguent laboratoire/publication. Les 70 paths du delta ont tous les mêmes blobs que la source qualifiée. Auvent GLB blob ddc49ec9f68b76f0319f72f821121e1c3e12b66c, SHA256 764e193e0494f9b6cf9ecbf28c713f81768374e72c93dd0419f0233cc436ec8e, source d'auteur et preuves historiques intactes.

## Vérifications sur ce staging

- 861/861 tests natifs ; 60/60 tests garde CI (31+7+22), typecheck et build réussis.
- Inventaire Playwright **580 tests / 191 fichiers LIST ONLY** ; 555 identités historiques .127 (fichier+titre sans ligne) conservées, 25 nouvelles, aucune supprimée. Pas de Chrome ni dispatch dans ce staging.
- Dist 80 fichiers, manifeste SHA256 trié des sha256sum : 353b318aee520f7b810c34f08b57f80e9f038c036e49f51293576af910384b43.
- Preuves antérieures exactes à conserver : [cumul 18/18](https://github.com/FabienROSIER/Duskvarn/tree/d2ef742a70173f9377f709a36a9e2969ed78c884) sur runtime 98978 ; [menu c205](https://github.com/FabienROSIER/Duskvarn/tree/ad17f4ded5ef686ad24ab0a9440bcf99fa9068fa) et [menu 656a](https://github.com/FabienROSIER/Duskvarn/tree/7403ca1e722f4159c9dc40dc3f24c260a32ac70b) ; [harnais prix .127 3CPU](https://github.com/FabienROSIER/Duskvarn/tree/fd09472ce1e0f1dabcf5e41dbb2e699bb4645ec2). Elles ne constituent pas une recette navigateur exhaustive de ce nouvel arbre.
