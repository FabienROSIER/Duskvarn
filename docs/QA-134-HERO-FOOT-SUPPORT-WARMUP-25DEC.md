# .134 LAB — oracle témoin du gait, synchronisation de l’âge de montage hache

Aucun runtime, GLB, version, seuil, politique CI, mouvement ou fixture modifié. Candidat de correction test-only, pas de publication. Main .134 exact 7a755ba0a38b9c77dea6547b6e49ed90288596a9, arbre f2cb71a142b3995fba37c540502674b028711152. La production .134 [#247](https://github.com/FabienROSIER/Duskvarn/actions/runs/51798358908) a échoué au [build 160135662527](https://github.com/FabienROSIER/Duskvarn/actions/runs/51798358908/job/160135662527) : 1164/1165 natifs, assertion « gait historique hors support inchangé », test hero-foot-support L107/108. Aucun Pages déployé par cette recette. La PR131 antérieure avait passé 647/647 ; elle ne remplace pas la recette de production interrompue.

## RED et cause reproduite

Test original blob 18eed140c68c277bbe76a3ac23a325e817ffb700, runtime heros-blender blob1187fd120de66af56cf62e6c831beb8f3f0d9a5e. Deux essais indépendants comparent les mêmes états natifs et les marqueurs/mesh SHA exacts sur sol avant support. Warm L64–66 appelle h.update toutes les 5ms réelles de chargement jusqu'à ce que axeStatus et upgradeStatus soient prêts. L'ordre des chargements réels est variable. Rayon visuel de portage hache : heros-blender L172–175 incrémente axeCarryReady à chaque frame montée visible Hache1/2, dt/.15 plafonné à 1, et heroAxeCarryOpening applique la courbe smooth de cet âge. La pose des bras en dépend, non l'état physique natif. Les deux essais peuvent ainsi avoir un nombre différent de frames depuis montage réel au départ de la mesure, même s'ils sont tous deux prêts. Les trois derniers témoins du RED CI sont identiques, les trois premiers diffèrent au Grip_R et mesh ; ce n'est pas une preuve de divergence d'appui.

L'ancien test non modifié sur CPU4 : huit passages ciblés normaux 8/8 (n'exclut pas la variation). Diagnostic isolé non livré dans le candidat : retard contrôlé de 120ms uniquement du chargement hache de base du premier essai, mêmes véritables GLB, mêmes pas, même oracle. Âge HacheII monté : premier essai 21 frames contre 2 ; **RED exact à la même assertion**, trois premiers témoins différents, trois derniers identiques. Les six SHA mesh « actual » sont strictement identiques à ceux du RED CI :

| Témoins | SHA256 mesh actual — CI et diagnostic |
|---|---|
| 1 | bb79a5daafa00dddb363d1240dd67b26fa3de1d79d12341ee848f70787fc10a3 |
| 2 | 1a61e0177c20795bca4435a8a34a9d053acbd170e1ba2fd8483f60bcf39289e0 |
| 3 | 25cfa3d30b3ff2a04a2faeffeec6086c62f6462ba01f1e3c195905a8efb99622 |
| 4 | 67369858b53edbfc2816fd1beaef6c7cd5697c575401c87bb503455fb3697678 |
| 5 | af37cf949959ad692a847b2c0e23c1b465f2c5906ef642c40d72634b10aa6e13 |
| 6 | 80ef304e8ee31235b7f1c8e56f7137f5cec8dfe3b8ad23cde7c3e7b65c6c8841 |

L'autre vecteur « expected » varie selon l'âge exact, il n'est pas revendiqué identique entre les deux RED. Le diagnostic compare les six traces sans recalculer une nouvelle baseline. Les transitions d'équipement réelles restent testées par hero-upgrade-native L118–136 (base, II, I, modèles visibles), plus le contrôle causal transitoire ci-dessus.

## Correctif et convergence

Seul test hero-foot-support.test.ts : blob nouveau ab6aa2fbbfcc63e2138ab63e3c45a33320325017. Après les assertions existantes axe Hache2 et cape Veste réels, ajouter dix pas warm fixes (dt=1/60, vitesse0, elapsed0) dans chacun des deux essais, supérieurs aux 0.15s de transition. Les deux poses sont ainsi stables sous le même état, sans modifier le système testé ni la courbe. Même diagnostic à retard contrôlé : avant settle 20 contre 2 frames montées ; après dix frames 30 contre 12 (les deux saturées), **GREEN 1/1 exact**, deepEqual des états natifs et des témoins sol/mesh et fin de gait intact. Aucune relaxation des tolérances mesh2cm/semelle1.5cm ou pente. Sept tests historiques du fichier 7/7, cinq nouveaux ciblages ordinaires du même test 5/5, aucune défausse ni retry.
Diagnostic isolé source RED blob667b4bc4680843607e54d1db6685b64f183b9074 et diagnostic GREEN blobc24fff666f9013f234c7f3b2146134e564fb238f : non ajoutés au corpus, preuve causale uniquement. SHA256 extraits CI 4a2c2c12ee61f9ef011348e6c9e89e09b84c29d03e94e4076bc910605b0d1c8c, diagnostic RED 29976deab8565196808be994859f70f71516e905d14fde74c4f3d82f1ee1e049, GREEN 3ff48a596a96c1867233c5de0d6c1f455b76d93943ffdbe4c237fac6da447d7a, sept tests b881c7effe4814bdda36875b0b1cff0ae4b2ed12040fcffe496f19e61f828cfe. Brut conservé localement, aucun chemin technique privé publié.

## Gates frais sur le patch exact

Candidat avant ajout de cette preuve, arbre test-only 932d249a86af4f5afaa9467536b925be43ee7252, 2662 fichiers, un seul blob modifié. Native frais 1165/1165, 0 fail/cancel/skip/todo, 166373.657356ms. CI65/65, typecheck et build frais exit0. Liste Playwright 647/206 exactement égale à la précédente (digest666b28ebb50c2e830a0b049cc681226c3c378f0ba4b60f9df3a5c3f11f7280ac ; plan5 71b35d520e6ec8cd212504213d91b88785c0956969fd9ca6879b981b3b73ed84). Dist frais 86/86 chemins et SHA256 exacts historiques, 49 GLB, digest 4666eff4d81372acfac4881e67112b687b8a29bcc9f0c82130e8da7e742ec94c ; duplicata retiré après comparaison, dist historique exact et manifeste préservés. Aucun Chrome.

SHA256 preuves locales : natifs e84867c1101b7e341b44dbeade3a7391afb864216fc16f87e4f581727fa2c56a ; CI pilot 4126fa237998f29d56a218e820cb648a55845bdce6d7ae94129941ec136612b5, promote a91608d1dbac9daafe1ba0e428d7706a249513bd85e5ed666d3e7ee0ffee8c76, planner 133449d6f429f0588126e0403937f271f33f90517460d5c4b39d69c2eeda0f25 ; type 5403cc7aacc50705b3a45b72ea563ed118a54c42b06b47ba7e6d10f9c2d02f91 ; inventaire brut 6daf6bee58ba55114fa9f62d73fc00ff4731e0dfdcf594596ce4d4d7152dec65 ; build 6b94d341b671709d6ef70ca1004c65e4680675c8260aebd4dd8b8ff516021eb2. Cinq repeats log SHA : c534a8fc7eb8d556c2a8af9cc3bf9332a4fd208c4b10e0975f7d506c9c1cfec4, 0dee7d969dacd9e02260ad1bf52c7cbdef94b88dabc4238a50da1a7f7e4c46b1, 9c7295008abf800f2aa9ab659ac1300ef88ade11a720ac8537739dde5418cf4a, 6bea0a082ad497a0445811070eacd9019e3e13ad93907ad585aa0ae93061bce3, 216bdfb23aa86e0737c96532920bafce435e207940b6c2491acb47174a70e651.

NO GO : revue nouvelle correction, recette intégrale fraîche 647/647 et native1165/1165, aucun fail/skip/flaky, autorisation de publication, production stricte et vérification HTTP/smokes. Ne jamais réutiliser l'ancien run #247 RED ni prétendre que ces tests CPU constituent un nouveau gate navigateur.
