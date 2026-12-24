# J2 : preuve réelle puis correctif compact, LAB non publié

## Exécution initiale exacte

Source `996def6a641daabd090d3c394e7468b41f57af1a`, arbre
`a12d30cb45ba932d811b13d649a5247be6865857`, navigateur cloud
Chromium Sparticuz. Un premier lancement avec le wrapper système
`/usr/bin/chromium` a échoué **avant toute page** car son exécutable
`/usr/lib/chromium/chromium` était absent. Aucun résultat fonctionnel
attribué à ce lancement. Exécution réelle distincte avec
`/tmp/chromium`, un worker, zéro retry, aucune modification de source.

Résultat initial réel: 2 réussites, 3 échecs, 7,2 min.
Les deux scénarios d'échec volontaire du vrai GLB ont réussi:
reprise proche avec carnet original conservé et retry URL distincte
(12 s), premier achat interrompu, Agir refusé sans débit, retry puis
vrai kit payé (32,9 s).

Les 3 parcours PC 1280×720, tactile 320×480 et tactile 844×390 ont
tous effectivement réussi avant leur dernier blocage: aperçu et
instances exactes 4 pilotis + palier + rampe, prix/débit exact,
annulation sans débit, vraie montée par commandes natives,
hauteur du modèle du héros conforme à la surface native, reprise
au sommet, refus de démontage occupé, vraie descente. Ils **n'ont
pas** validé le remboursement complet: les relâchements de
commande après polling visuel ont dépassé la portée de 3,5 m
du Camp. Les trois cartes réelles affichaient 4,6 m, 3,7 m,
4,8 m et correctement aucune commande de démontage. Le test
attendait à tort cette commande jusqu'au délai total de 120 s.

En plus, l'inspection visuelle réelle du fantôme 320×480 a révélé
son occultation par le HUD du haut. Ne pas considérer cet écran
qualifié, même si les assertions de pose avaient réussi.

SHA-256 des captures synthétiques antérieures:
- portrait, fantôme occulté: `56f5c0e230cb9bf5c173d31d6014025a66e9bf114674a1e69e34851e31b85740`.
- PC, vrai héros sur palier: `93e6297c553f7f385d2646a4511f372cb6d7888460d04c6be5f4004df9f7f711`.
- paysage, vrai héros sur palier: `bf04b967dad47af2c4b1b0904e8ef1819c9e42a572970fe220444a95d76a9046`.

## Correctif isolé

Le catalogue compact reste ouvert avant sélection. En mode J2
sélectionné seulement, un bouton Plans/Masquer accessible restitue
le catalogue complet, sans changer la pose ni payer. Tarif, raison,
validation et texte d'aide restent présents; boutons essentiels
au moins 44 px. En portrait ≤380×520, la caméra orthographique
recadre les vraies bornes projetées des maillages J2 dans
l'intervalle mesuré entre HUD et panneau. Pas de mutation de
géométrie, angle, zoom utilisateur ou position du joueur; le
`fit` historique restaure la projection normale dès la sortie.
La confirmation exige le vrai fantôme exact et dégagé, sinon
message explicite. Le test mesure les rectangles et les matrices.

Le parcours de test revient à portée avec de courtes commandes
réelles clavier/joystick si nécessaire, vérifie que le joueur
reste au sol, puis confirme le démontage et le remboursement.
Aucune augmentation de la portée, aucun setter de position,
aucun skip ou retry. Les cinq scénarios doivent être rejoués
sur cet exact descendant avant toute revendication de qualification.

**État de ce document: correctif non encore joué en navigateur.**
