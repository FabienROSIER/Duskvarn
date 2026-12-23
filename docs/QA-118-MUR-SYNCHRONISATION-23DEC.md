# .118 — reprise et gestes Mur, synchronisation du vrai modèle

Branche laboratoire indépendante, parent exact fixB `b65c608ea53da48096ac2bacfacca882937704a4`, arbre `8dfcb1b3fb504f9c9ff3037096d0e450a1af6fe8`.

## RED CI

[Log GitHub authentique](https://github.com/FabienROSIER/Duskvarn/actions/runs/51301537793/job/158478280476) : shard 2 de la PR 118, source 84776f61 (sans fixB). Six cas Mur échouent sur les deux tentatives :

- construction-blender-browser, 320×480 et 844×390 : Mur I → II, timeout locator.tap sur commande Fabriquer invisible (le cas 844 le détaille).
- construction-blender-browser, renfort neuf interdit sans modèle, timeout du scénario.
- mur-browser, clavier Lié : touche b avant la fin du chargement ; [data-build="mur"] reste invisible, timeout.
- mur-browser, deux vrais panneaux refusés : [data-build="mur"] invisible, timeout.
- mur-renfort, achat par Camp : #craft invisible, timeout.

## Vérification source et fixtures natives

- Graine 118, position −9 / 14,3 : distance refuge 1,1987915910964362 m. L'autre position −8,92 / 14,50 est à 1,3813794823566425 m.
- Le refuge réel est donc toujours exigé par la garde locale (7 m). Sur un carnet avec mur et établi à portée : la garde construction vrai si aucun panneau Mur I disponible, faux avec le panneau Rivage authentique ; la garde atelier vraie si établi non monté.
- Le panneau Mur I natif dédié peut être temporairement remplacé par le véritable maillage Rivage, validé de façon stricte par `validRivageWall` (4 962 indices / gabarit et pivot). L'état `data-rivage=blender` n'arrive qu'après la validation et la copie de toutes les vraies géométries du GLB. Il n'y a ni maquette, ni géométrie factice.
- Le correctif fixB a déjà traité la Pause intempestive quand refuge + atelier chargent sainement, mais n'a pas changé la politique de sûreté si le vrai panneau solide manque. Les scénarios qui visent l'achat/renfort doivent attendre la vraie scène chargée et non la seule disparition de l'accueil.
- Le rejet de deux transports absents sur un mur ancien reste inchangé et doit encore exiger Pause, zéro mouvement et reprise manuelle. Aucune altération des seuils, collisions, coûts, garde moteur, ni durée de tests.

## Périmètre

Tests uniquement : attendre le GLB Rivage réellement disponible avant l'entrée d'un carnet avec mur existant, puis le véritable refuge et l'établi lorsque le test achète un renfort ; vérifier que Pause n'a pas été ouverte malgré les chargements sains. Conserver les gestes originaux, l'interception réelle des deux panneaux / du GLB Mur II, les comptes, les assertions d'absence de paiement, les preuves de retry et les reprises. Les deux scénarios clavier démarrent le geste b après le vrai refuge, indépendant des panneaux volontairement refusés.

L'inventaire reste 534/176, identités / fichiers / titres inchangés. 14 changements de lignes. SHA de l'inventaire canonique compact UTF-8 : `5815836f60ee5089f30c995cd8e97dc8ec4af2cf45a2d4f9f1fd9bb4097d94fa`.

## GREEN local sur fixB, tests seuls

**7/7** Chromium cloud (2,2 min), 1 worker, 0 retry. Build privé exact fixB : 74 fichiers, manifeste SHA `1fa76bfb17390c11486bb136099db3ae22d12442f8ac313fd750d0e027b194c3` identique au build déjà testé, aucun fichier de runtime ou GLB modifié. Pas de réexécution locale RED sur source fixB : les échecs RED sont ceux du CI source 84776f61 et les symptômes expliqués par les gardes existantes. Les nouvelles synchronisations attestent les vrais GLB et une UI réellement visible avant les mêmes gestes.

- ✓  1 tests/construction-blender-browser.spec.ts:47:2 › Construction Blender 320×480 › Mur I vrai puis renfort II même pose, paiement unique, reprise (7.0s)
- ✓  2 tests/construction-blender-browser.spec.ts:47:2 › Construction Blender 844×390 › Mur I vrai puis renfort II même pose, paiement unique, reprise (7.0s)
- ✓  3 tests/construction-blender-browser.spec.ts:123:2 › Aucun paiement sans modèle de construction › renfort neuf : Mur I vrai reste utilisable, paiement refusé sans GLB puis réussi au retour (5.7s)
- ✓  4 tests/mur-browser.spec.ts:17:1 › pose clavier en mode Lié, repli sur Rivage puis retry du panneau après reprise (32.9s)
- ✓  5 tests/mur-browser.spec.ts:103:1 › deux vrais panneaux refusés : aucun fantôme ni paiement puis pose après retry (40.7s)
- ✓  6 tests/mur-browser.spec.ts:123:1 › ancien Mur I et deux transports absents : pause, pas de mouvement, reprise délibérée (14.2s)
- ✓  7 tests/mur-renfort.spec.ts:5:1 › acheter le renfort depuis le carnet Camp puis reprendre le même mur (18.8s)

Log SHA256 `3b9e91aec9426d17662a8f92da715cf426afe7754003d8ab953170622a8c9426`. Le voisin critique non modifié « ancien Mur I et deux transports absents » passe, confirme Pause et refus du mouvement avant vrai retry et reprise explicite. Aucune suppression, aucune assertion métier modifiée, aucun force/skip/timeout global augmenté. Aucune preuve de gate intégrale ni de livraison de ce laboratoire.

- Capture locale (non jointe) `construction-blender-brows-3a43e-ose-paiement-unique-reprise/mur-i.png` : SHA256 `b6c7b20dc5627f2871c53a5c335e3438e7773f7b771a33bbe47b7d25f9d52208`.
- Capture locale (non jointe) `construction-blender-brows-3a43e-ose-paiement-unique-reprise/mur-ii.png` : SHA256 `93769a0096784f0c24a240d51a6fe1caa212d3316196cd40abfb6085cfbc0608`.
- Capture locale (non jointe) `construction-blender-brows-ec156-ose-paiement-unique-reprise/mur-i.png` : SHA256 `3f6e069a990f0a74dca482631d676e03c101b0c35baa6a06eb0ad44e94ebfaea`.
- Capture locale (non jointe) `construction-blender-brows-ec156-ose-paiement-unique-reprise/mur-ii.png` : SHA256 `0ed7cfe759b481181da64e941273212b1123a47a1d85e9a672b72009906ffa46`.
- Capture locale (non jointe) `mur-browser-pose-clavier-e-12fda-ry-du-panneau-après-reprise/mur-deux-panneaux-blender-pc.png` : SHA256 `c8bf10d5de8a9e267bd671ff3e1bd5e85d0b2cbc8df76f5e3c8ec264f012a7aa`.
- Capture locale (non jointe) `mur-browser-pose-clavier-e-12fda-ry-du-panneau-après-reprise/mur-deux-panneaux-secours-pc.png` : SHA256 `c3ba6750c7900956b730417acd2824c1630d18d4f5bba438e67c549a4263588e`.
