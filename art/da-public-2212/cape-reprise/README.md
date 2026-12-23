# Cape doublée — reprise de surpièce marine .123 LAB

Planche originale [dessin](planche-originale.svg) et DESIGN scellés seuls dans commit GitHub **333744d0e55f1e3b9e446c56921f80d0c9c96c5b**, arbre 4ad0eea5088eda4fccd000ec67cbe59b0fbe156a, parent .122 5e3ec4fd98a670cd461497cdf358700b36d79316. SHA256 planche 87bff8572d5b0844a16aafa42bb8fc8625137c23918528f100658be6dc6fbe44. Re-fetch exact et inspection raster avant retouche. L'ancienne CapeDoublee.blend est déjà une véritable source Blender éditable, conservée en art/cape-doublee ; introduction historique .1.75 commit 74830e05699111ae3f603898fa68646d51179745. README historique atteste un dessin interne, mais preuve indépendante antérieure non retrouvée ; pas de crédit rétroactif. Pic .1.73 6ec2f3c45708c9baa2a260b63a99a89bad839bc3 reste une véritable source Blender, hors scope (outil moins visible, observé uniquement au minage).

Reprise réelle sculpture à la planche, dans le même espace neutre du Naufragé : 298/336 sommets déplacés au maximum 0,06710 m. Relever la surpièce pour réduire les traversées visibles des couches ocre (ancien col et long pan) vers un mantelet marin lisible ; l'ancien sac et sa corde, la capuche et le pan long restent dégagés. UV et topologie historiques, deux plis de l'encoche arrière gardés exactement. Le nouveau studio comparatif montre les larges îles ocre frontales disparues dans les vues contrôlées, petit liseré de col et straps/sac historiques toujours visibles ; pas une affirmation d'absence de collision de tissu à toute posture. Atlas dessiné original marine/lin, PNG et JPEG 256×128, texture réellement incorporée. Même shader et matière, un mesh nommé CapeDoublee, une primitive ; 672 tris / 464 sommets exportés (336 source), GLB 26364 octets vs 26000, sans décodeur ni nouvelle texture supplémentaire. SHA256 GLB 6df3061befa26dc129203ff2c8c6511ef87500a5dd0b8f9f9a62e5e733aaa37a. Contrôles GLB indices/UV bit-identiques, pivot identité, aucun rig nouveau, aucune modification du transform Spine, équipement/geste/froid/outil/recette/carnets. Seul asset runtime remplacé cape-doublee.glb.

## Sources, reconstruction CPU sans réseau
Depuis la racine :
```sh
mkdir -p .tmp
python art/da-public-2212/cape-reprise/peindre.py
blender -b --factory-startup -t 2 --python-exit-code 20 --python art/da-public-2212/cape-reprise/reprendre.py
blender -b --factory-startup -t 1 --python-exit-code 20 --python art/da-public-2212/cape-reprise/verifier_source.py
blender -b --factory-startup -t 2 --python-exit-code 20 --python art/da-public-2212/cape-reprise/studio.py
```
Capuche/perso/outil n'ont pas été refaits : studio porté source .122 rouverte, comparaison face/3/4/dos avec ancienne vraie cape et deux poses temporaires du héros (marche et inclinaison), pas de capture en jeu. Le modèle Blender réellement sauvé ne contient que CapeDoublee, sans éclairage/caméras ni poses. GLB export .tmp/cape-reprise.glb, vérifié identique à l'asset scellé (source reprend ancienne vraie .blend). Aucun lancement navigateur, publication ni promesse de FPS mobile.
