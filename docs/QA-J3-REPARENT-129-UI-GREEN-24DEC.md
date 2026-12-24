# J3 reparent sur J2 corrigé — 5/5 UI navigateur exacts

Source LAB testée `12e482610833180fdc2dccb860776ef14bcd1574`,
arbre `1d71734fe785a38f455a82361bbc9eaf17ac1452`, parent
`63dba3f4f84da80c607fe8536a752508e1f83449`. Aucun changement source
pendant les essais. [Provenance et contrôles locaux](CONSTRUCTION_J3_REPARENT_129_24DEC.md) :
936/936 natifs, 60/60 gardes CI, build/type OK, 599 identités, 195
fichiers; 583 historiques +6 J2 gardés et10 J3 ajoutés.
Dist82 fichiers, version package 0.1.128 (lot laboratoire .129 futur),
pas en production ni dans PR124.

## Retests réels sur cette combinaison

Chromium cloud logiciel, un worker, zéro retry, trace on; aucune
mutation de position/horloge après démarrage. Vraie souris/clavier
ou joystick CDP relâché avant observation du carnet.

| Cas | Résultat | Aperçu / acteur sur terrasse / démontage |
|---|---|---|
| Tactile paysage 844×390, construction complète | GREEN 1.4m | [aperçu](proofs/j3-reparent-129-ui-24dec/844-j3-ghost-real.png), [acteur](proofs/j3-reparent-129-ui-24dec/844-j3-actor-high-real.png), [rail refermé](proofs/j3-reparent-129-ui-24dec/844-j3-refunded-closed.png) |
| Première pose GLB volontairement indisponible, pas de débit, retry exact | GREEN 27.4s | [preuve panne](proofs/j3-reparent-129-ui-24dec/glb-first-failure.png) |
| Sélection clavier, refus de stock, Escape, P1 puis Mur | GREEN 16.5s | [journal](proofs/j3-reparent-129-ui-24dec/844-guards-green.log) |
| PC 1280×720, construction complète | GREEN 1.5m | [aperçu](proofs/j3-reparent-129-ui-24dec/1280-j3-ghost-real.png), [acteur](proofs/j3-reparent-129-ui-24dec/1280-j3-actor-high-real.png), [rail refermé](proofs/j3-reparent-129-ui-24dec/1280-j3-refunded-closed.png) |
| Portrait tactile320×480, construction complète | GREEN 1.0m | [aperçu](proofs/j3-reparent-129-ui-24dec/320-j3-ghost-real.png), [acteur](proofs/j3-reparent-129-ui-24dec/320-j3-actor-high-real.png), [rail refermé](proofs/j3-reparent-129-ui-24dec/320-j3-refunded-closed.png) |

Première session 3/3 en2.3m, [journal original](proofs/j3-reparent-129-ui-24dec/844-guards-green.log).
Seconde session 2/2 en2.7m, [journal original](proofs/j3-reparent-129-ui-24dec/pc320-green.log).
**5/5 UI J3 sur l'arbre exact**, sans échec ni réessai.

Les trois variantes testent le vrai plan payé 7 bois/3 pierre/2
planches/1 corde, même preview Blender que les 8 appuis/2 dalles/rampe
montés, entrée par rampe puis joint réel, hauteur native, reload
sur extension, démontage et retrait rampe bloqués en hauteur,
descente puis remboursement exact et vraie géométrie du rail refermée.
Les gardes GLB première acquisition interdisent réellement débit
et géométrie de secours; le retry distinct permet acquisition après
modèle chargé. Stock manquant conserve le carnet et Escape ferme le
plan; contrôle des plans P1/Mur historiques dans le même parcours.

Contrôle d'arrivée : le PC a reproduit l'ancienne oscillation
z.515→.906667 autour de .75, mais la position libérée reste à .156667
de la cible (tolérance finale préexistante .22, jamais augmentée);
le remboursement exact a suivi. Paysage dernier x1.29365,z.56536,
portrait dernier z.65426. Aucune mutation de physique ou contournement
du trajet. Les captures PNG originales sont celles réellement produites
par les tests ci-dessus. Les 5 ZIP de trace passent le contrôle
d'intégrité; [empreintes et assertions extraites](proofs/j3-reparent-129-ui-24dec/trace-summary.json),
traces ZIP brutes conservées localement, non publiées pour volume.

## Limites de recette

Les 5 tests spécifiques renderer J3 (reprise haute enregistrée,
transport absent/retry, J2 ancien sans fetch J3 et J3 distant sans
bloquer J2 local) restent à rejouer sur ce nouvel arbre, ainsi que
les retests J2/historiques sur le cumul et la CI complète 599/599.
Aucune affirmation de qualification exhaustive, de publication,
de performance téléphone physique ou de durée de jeu humaine.
