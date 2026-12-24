# Qualification ciblée — foyer et P1a

**LAB uniquement, non qualifié dans son ensemble.** Source testée
`086c6b8f3db9cf3876e4db0e1717523e6a099d6a` (arbre
`9a7cebf4cfad6d11f0ebab99f798c267336d4ce5`), parent
`8a26f13e463dfbe0f0be6dd4808775613c5a7943`. Le delta ne touche que deux
spécifications Playwright. CPU 863/863, gardes CI 60/60, types et build
OK, 583 identités Playwright (192 sur le projet orthographique) inchangées,
80 fichiers dist identiques; manifeste SHA256
`70ea26f8438fbfd5a5edaa887e55bad64730b3245c31ba2cd7eafdc195d599b1`.

## Foyer : RED reproduit puis GREEN

CI ancien46e run51556060101 shard2 job159340129475, deux échecs du cas
foyer-d'abord. Reproduction exacte 8a26, vrai Chromium :
1 RED (13.1s), 3 GREEN. Le foyer est déjà posé; le second tap CDP vise le
centre géométrique de la carte Toit, hors du clip de la grille
320×568. La trace DOM montre Foyer toujours sélectionné et
« Emplacement occupé » (capture [RED](proofs/128-foyer-p1-24dec/foyer-red-8a26.jpeg)).
Mécanique native seed233 sur ab4 et8a identique : au point (140,4),
foyer puis toit autorisés; sac après feu 4/0/3, après toit 0/0/0;
chaleur passive et active vraie avec toit, restore OK. Deux foyers
au même point refusés. Pas de changement de collision.

Correction test seule : centrer le vrai bouton dans le défilement,
vérifier clip ratio1 et hit-test, vrai tap CDP comme auparavant,
assertions supplémentaires aria-pressed et nom du plan. Aucune assertion
thermique, coût, notice, sauvegarde modifiée.

Retest exact086c, Chromium cloud, 1 worker, 0 retry, trace on :
**4/4 GREEN**, 33.1s total :
foyer-d'abord 7.0s, toit-d'abord 9.0s, sec 7.0s, roche 5.1s.
[Pose](proofs/128-foyer-p1-24dec/foyer-pose.png),
[après toit](proofs/128-foyer-p1-24dec/foyer-apres-toit.png),
[journal](proofs/128-foyer-p1-24dec/foyer-green.log).

## P1a PC : RED de durée subsiste, ne pas considérer GREEN

Ancien CI double timeout80s (archive trace inaccessible, HTTP401; non
analysée). Reproduction réelle 8a26, taskset CPU0–2, un worker, zéro retry,
trace on : placement/GLB/hauteur/coût/reload vérifiés vers 63s, dépôt
vers79s, timeout avant retrait/démontage. Trace locale initiale valide.
Correction test seule086c : conserve la limite80s jusqu'à l'égalité
après reload, réserve30s uniquement PC1280×720 pour stock/démontage.

Retest086c sous les mêmes 3 cœurs : **RED 110s**. La lecture directe
pendant le test de la trace locale brute montre l'égalité de reload
terminée avant ouverture du carnet à72.9s. Dépôt terminé vers91s,
retrait lu vers96s, clic Démonter à100.9s, Confirmer à107.49s.
Timeout avant preuve du retrait final du bâtiment et réactivation du
plancher. Archive finale trace tronquée, aucune preuve complète de
démontage. Captures originales du [preview](proofs/128-foyer-p1-24dec/p1-avant-pose.png)
et [casier porté posé](proofs/128-foyer-p1-24dec/p1-apres-pose.png)
ne valent pas qualification de la fin. [Journal red110](proofs/128-foyer-p1-24dec/p1-red-110s.log).
Le test ne doit ni perdre ses assertions ni déclarer cette exécution
réussie. Priorité : réduire le surcoût du harnais de vrai clic,
sans changer la mécanique ni simplement rallonger la limite.
