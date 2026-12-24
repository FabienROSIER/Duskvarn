# Retest ciblé cumul historique .128 — 6/6 GREEN

Source exacte `82f5bf6816b55b29669328ed8a24a66c6c70853b`, arbre
`62b904bb7740227236a31c9ca55ff19acbae3e45`, parent8a26. Candidat LAB
0.1.128, pas de publication ni CI exhaustive de cette source à la date
de cet essai. Provenance et contrôles CPU/type/build :
[qualification de l'arbre](QA-128-REGRESSIONS-HISTORIQUES-CUMUL-24DEC.md).
L'ancien run CI sur8a26 a terminé 578/583, cinq échecs connus; ces cinq
identités historiques ont toutes été rejouées ensemble sur le nouvel
arbre. Chromium cloud logiciel, 1 worker, 0 retry, max-failures1,
trace on, aucune modification d'état après démarrage.

| Cas historique | Résultat | Captures originales |
|---|---|---|
| Arpenteur tactile 844×390 : alignement, refus puis pose | GREEN 26.3s | [refus](proofs/128-regressions-cumul-24dec/arpenteur-refus.png), [pose](proofs/128-regressions-cumul-24dec/arpenteur-pose.png) |
| Foyer d'abord | GREEN 5.9s | [après toit](proofs/128-regressions-cumul-24dec/foyer-apres-toit.png) |
| Cale : annonce du bac, pose/récupération | GREEN 6.1s | [après foyer](proofs/128-regressions-cumul-24dec/bac-apres-foyer.png) |
| Foyer prend les trois dernières pierres, bac vide | GREEN 6.1s | [dernière charge](proofs/128-regressions-cumul-24dec/bac-derniere-charge.png) |
| Pictos 320×480, plans/recettes/camp | GREEN 1.0m | [caillebotis](proofs/128-regressions-cumul-24dec/pictos-caillebotis.png), [camp](proofs/128-regressions-cumul-24dec/pictos-camp.png) |

**5/5 GREEN, total1.9m**. [Journal original](proofs/128-regressions-cumul-24dec/5-historiques-green.log).
Pause réellement atteignable et 44px, stock/traits/angle après vrai tap,
défilement/hit-test des plans, notices thermiques et sauvegarde intactes,
dalles et coûts de bac vérifiés sans remplacement des interactions
historiques, pictos et commandes réels après activation clavier/tactile.

P1a PC 1280×720, même arbre, session distincte **taskset CPU0–2**,
1 worker/0 retry/trace on. **1/1 GREEN**, test1.4m total1.5m.
Vrai placement, GLB et hauteur exacte, coût payé, égalité après reload
avant limite80s, réserve30s, dépôt/retrait/démontage effectué.
Dernier bouton Déclasser le plancher redevenu activé84.911s (horloge
trace), assertion erreurs[]84.912s. [Avant](proofs/128-regressions-cumul-24dec/p1-avant-pose.png),
[après](proofs/128-regressions-cumul-24dec/p1-apres-pose.png),
[dernière frame réelle](proofs/128-regressions-cumul-24dec/p1-demontage-final.jpeg),
[journal](proofs/128-regressions-cumul-24dec/p1-pc-3cpu-green.log).
Les six archives de trace ont passé le contrôle d'intégrité ZIP,
[manifeste SHA256 et fin P1](proofs/128-regressions-cumul-24dec/trace-manifest.json).
Archives brutes conservées localement, non publiées pour taille.

Verdict : **6/6 ciblés sur le cumul exact**. Ne remplace pas le rerun
CI complet des 583 identités, la vérification de la base .127 publique,
la requalification éventuelle après reparent, ni l'autorisation de
publication. Aucun changement source dans ce commit de preuve.
