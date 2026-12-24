# J3 terrasse — convergence du harnais, validation PC + tactile320

**LAB séparé, pas une publication ni un lot .128.** Source
`a4937d4293e88cd2467ca4da52d2e60c23cbaa3f`, arbre
`b9e0bc37042b3c3aa46d6b195769bd2d8c33adcb`, parent exact
`d6eafb8057b3fba45fa1ed05c0de38aac749eaa3`.
Le seul fichier changé est `tests/construction-j3-ui.spec.ts`
(blob `ec7653d63b186e9ffd31b0ada644a2ace29c3bb7`), +7/-4.
Ancien RED indépendant scellé [4bd0058](https://github.com/FabienROSIER/Duskvarn/blob/4bd0058247fffb60d68a2b18dd0c6dd3a6abca5a/docs/QA-J3-UI-D6E-INDEPENDANT-24DEC.md).

## Cause et correction

L'ancien navigateur réel a posé/payé, franchi rampe/dalle/extension,
rechargé et redescendu. Le dernier retour latéral vers z+.75 oscillait
entre ~.515 et .906667 (pas minimal observé .391667). Le harnais
n'acceptait en cours de boucle que <.14, alors que l'assertion finale
déjà définissait <.22 après libération de l'entrée. Une position valide
au contrat de fin pouvait donc déclencher encore un tick et repartir.

Unifie le seuil sur la constante .22 qui existait déjà pour la fin.
Aucune hausse de cette tolérance finale, aucune modification des cibles,
du nombre maximal de pulses, de la physique, de la collision, ni des
entrées natives. Vraie touche clavier ou joystick analogique CDP,
libération avant observation des coordonnées persistées comme avant;
aucune mutation directe de la position ou du temps. Les assertions
de coût, continuité et hauteur réelle, sauvegarde/reprise et restitution
restent exactement dans le test. Aucun réglage de timeout.

## Retests indépendants, 1 worker, 0 retry, Chromium cloud

| Cas | Résultat | Aperçu / acteur sur terrasse / après démontage |
|---|---|---|
| PC1280×720 | GREEN 1.6m (total1.7m) | [aperçu](proofs/j3-arrival-tolerance-24dec/pc-j3-ghost-real.png), [acteur](proofs/j3-arrival-tolerance-24dec/pc-j3-actor-high-real.png), [rail fermé](proofs/j3-arrival-tolerance-24dec/pc-j3-refunded-closed.png) |
| Tactile320×480 | GREEN 1.0m (total1.1m) | [aperçu](proofs/j3-arrival-tolerance-24dec/320-j3-ghost-real.png), [acteur](proofs/j3-arrival-tolerance-24dec/320-j3-actor-high-real.png), [rail fermé](proofs/j3-arrival-tolerance-24dec/320-j3-refunded-closed.png) |

**2/2 GREEN**, vrais 8 pilotis/2 plateformes après pose payée, aperçu
GLB et poses identiques à la construction, rampe→dalle→extension
et hauteur native réelle, sauvegarde/reprise sur extension, démontage
refusé en hauteur, descente réellement effectuée, retrait ensuite,
retour aux 4 pilotis/1 dalle/1 rampe et stocks d'origine exacts.
Dernier retour PC x1.428333,z.75 ; tactile x1.259325,z.588159,
erreur z.161841 <.22. Le cas tactile aurait déclenché un pulse
supplémentaire sous .14 malgré la position admise au contrat final.
Portrait : aperçu exposé, zones HUD/panneau et boutons44px vérifiés,
réduction/réouverture du catalogue sans mutation de stock/pose.
[Log PC](proofs/j3-arrival-tolerance-24dec/pc-green.log),
[Log tactile](proofs/j3-arrival-tolerance-24dec/320-green.log),
[extraits assertions/empreintes des traces](proofs/j3-arrival-tolerance-24dec/trace-summary.json).
Deux ZIP valides, SHA256 PC6167d39d58e42011dac46808ef0b68834451b10a645a0c806e817ba5337e7f0f,
tactile26d38b55de7e12a99b46f3913260c212f3ce07e5fc5b2e9b36466261da692acd.
Traces brutes volumineuses conservées localement.

Typecheck/build OK. Les 82 fichiers dist sont strictement byte-identiques
au dist de l'ancien snapshot d6e, même manifeste SHA256
`19947a3c2818dad2c7368577b43886c5839af7bf8c0132fdebb96465896a8e54`.
Aucune modification du produit, des GLB, du monde, des carnets ou de la
politique CI. Ne pas confondre avec la qualification complète J3 :
844×390 et deux scénarios garde modèle/stock n'ont pas été rejoués
dans cette tranche; aucune CI ou production déclenchée.
