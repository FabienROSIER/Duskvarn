# Staging .133 — équipements, ouvrages et réserve authentiques (LAB, 25 décembre)

**Aucun déploiement, aucune fusion, aucune PR .133, aucun nouveau runtime.** Au 25/12 à 09 h 09 CET la .129 reste la dernière publication vérifiée (`770347086cb5279ba61ccead99b871efb752a9dc`), la .130 fusionnée `72de5a8a824fdcac04db37fafde3a6f0d0abb29a` est en recette de production 51747614003 ; .131 PR127 draft et qualification 51748479578 ; .132 staging `94526c72` non fusionné. Ce lot exige le rattachement exact à la véritable .132 fusionnée puis vérifiée publique avant toute décision de publication.

## Identité et périmètre

- Runtime cumulé exact : `6bbcc56e0b7aa2207afafb20c01903b7c5e5d3df`, arbre `5a89a3be7438dab528ab1f52e4ca91048b23d1bc`.
- Parent de preuve navigateur `b9e35f5b53e46cee354a76dd4daa5a91b992d1bc`, arbre `380d24e59b95067196309c8d9f30451043831201`, 2 219 chemins suivis.
- Staging version-only `04040e627763c0d060feadcb5dcd8eb9c79afb28`, **arbre `d5bf2a2b9da715a76681c2830fa6fd2204bd4524`**. Cinq seuls chemins changés : `package.json` et les deux rubriques de version du lock (0.1.132→0.1.133, dépendances strictement intactes), trois introductions françaises `CHANGELOG.md`, `ROADMAP.md`, `TODOLIST.md` conservant chaque octet des sections antérieures. Les cinq blobs remote sont identiques aux hashes Git locaux, le tree GitHub exactement l'index local testé. Aucun delta source, asset, feuille de style, test, CI, mécanique, modèle, coût ou carnet dans ce bump.
- Les vrais lots de modèles et gardes : haches I/II, Pic/Cape I/II indépendants et transmission stricte, vrai niveau/model II sur Mur, Établi, Scierie, Jardin et validation d'owner/pose avant paiement, réserve dédiée synchrone équivalente au vrai GLB et relève réseau fail-closed. Fenêtre II .132 seulement, aucune J6, Massif, Marais, Aulnaie ou nouvelle mécanique dans .133.

## Preuves héritées, distinctes

- [Union réelle CPU](proofs/visual-reserve-cumul-132-25dec/README.md) : **1132/1132 natifs**, **60/60 CI**, TypeScript/Vite, inventaire634/201 et véritable ancien lecteur .131 4/4 (8 ordres des deux copies). Aucun test perdu.
- [25/25 parcours Chromium sur le dist d'union](proofs/visual-reserve-cumul-browser-132-25dec/README.md) : gestes et achats/réessais réels, 0 fail/retry/skip/flaky, 86 octets/dist exacts observés. Les 48 GLB sont authentiques ; pas de modèle générique pour la réserve même lors d'un abort, vérification JPEG/hash et dessin indexé. Aucun 634/634 navigateur revendiqué.
- [A/B haches 6/6 distincte](https://github.com/FabienROSIER/Duskvarn/blob/49bb5da807f2ae4eece1931f229d650b101f7ee4/docs/QA-HACHES-AB-NATIF-UNION-25DEC.md) : vrai ancien .132 et union, hache de base pixel-identique, I↔II augmente de 26→40 pixels (>8 RGB) vue est et 47→59 vue face, mais base↔II est baisse 53→48 ; la tête reste petite à la caméra normale. Ce n'est **pas** une garantie de perception immédiate, ni un test humain. L'archive originale de cette preuve reste sur sa branche distincte, sans duplication. Prochaine DA prospective .134 : planche avant Blender, vraie silhouette/position portée lisible, contacts, coût, rendu et test taille native ; aucune amélioration .134 incorporée.

## Qualification nouvelle, limitée à la version

Cloud CPU4, copie de travail isolée, commande complète exit0 :
- `node --experimental-strip-types --test tests/release.test.ts` **1/1**, 229,2481ms, 0 fail/cancel/skip/todo ([log](proofs/stage-133-25dec/release.log)).
- `npm run build` (typecheck+Vite) sortie0, Vite1,25s, seuls avertissements historiques de configuration/chunk ([log](proofs/stage-133-25dec/build.log)).
- `npx --no-install playwright test --list --forbid-only --reporter=json` **634 identités / 201 racines**. `pilot.inventory` et `planner.digest` officiels : multiset de métadonnées et identités intégralement égal au gzip canonique de preuve CPU, SHA `7a991b41eeabbb59331ec635b4804327118a782f85469b2323daf028e16c1866`. Aucun test exécuté par la liste, aucun Chrome relancé, aucune nouvelle suite complète native/CI prétendue (preuves héritées du runtime sans changement).

SHA256 sorties brutes : release `2f817f13d8204e4442d0a703f1a48cb1c7d2f5313c90c42a0c1bb82b2b030c28`, build `0253f3fec61e4aacfb4d44b5615866f38fb245f38cdbf43f9217993229048f12`, reporter inventaire `7cc9b5cecee1cef9e15dbc82db5a628ab33175d6353ff9d1f3a2c6ca69f7cf43` (chemins techniques non diffusés, canon déjà scellé), log stderr inventaire `9aac3da9a7039a99c345545c32f286aa65c358d571bfce7e00d94625d095c829`.

## Octets dist réels

[Manifeste de staging](proofs/stage-133-25dec/dist-manifest.json) canon SHA256 `0464efab949623459170d4a6d0e1e339bbb61eef8b39d424084c73cb3c848aa6`.
Comparaison au [manifeste de l'union .132 testé](proofs/visual-reserve-cumul-132-25dec/dist-manifest.json) canon `0d3acd6f7a6c051d13a249ba4660fd9c6e46a7c04ef57c2a96ba51af57976292` : **86/86 chemins identiques, 85/86 SHA256 égaux, 48/48 GLB identiques** ; unique différence `index.html`. Le HTML nouveau contient une seule occurrence `v0.1.133` ; son remplacement inverse par `v0.1.132` reproduit exactement l'ancienne SHA256.
- index union .132 : `253474f7d2d68d934b4d887ebceac111d05418f9760afcb352ef3d1b756e77b0`.
- index .133 : `cd00bc723271437f4f1b90b5866f95da82ddf2c2c40151050bd785e5ffd63caf`.

Le bundle `index-C3I4oLaa.js` et tous les autres fichiers sont byte-identiques à l'union qualifiée. Cette comparaison ne qualifie pas des fichiers HTTP publics.

**NO-GO publication :** attendre main .132 réel et public vérifié, créer reparent exact (conserver cet arbre de staging), revue et gate intégral634 sans fail/skip/flaky, autorisation puis vrai artefact de production et manifeste/smokes publics. Aucun changement de source au stade preuve.
