# LAB J3 reparent — terrasse vraie sur J2 corrigé

Base exacte J2 `63dba3f4f84da80c607fe8536a752508e1f83449`, arbre
`c38baf50ee0d9b41fc880fbc406a5aa5e96d74fb`, parent86c. Ce lot
est séparé de .128 (PR124), aucune production ni CI déclenchée.
La version package reste celle de cette base, 0.1.128; « .129 » est
le nom du laboratoire, pas une version publique. J2 source a passé
906 natifs, 60 gardes CI, build/type et 5 contrôles navigateur ciblés
PC/320/844 et historiques lecture320/déplacement390. Ce n'est pas
une qualification exhaustive de J2.

## Provenance de l'extension

- Vrai delta J3 natif/géométrie/rendu/art : `8f19e5e` (ancien J2)
  → `597b44aa2da9e6a7e7e0635369756dfd4a8b3a56`. Les quatre fichiers
  modifiés du noyau world/cloches-session/render/construction-j2-render
  ont exactement les mêmes blobs avant J3 dans l'ancien J2 et dans
  63dba. Les blobs après J3 sont repris à l'octet près de 597b.
  Cela conserve le cap voile gratuit canonique J2 et l'étend à l'ID
  du prolongement, les capabilities ordonnées, l'accès au casier
  soutenu, la protection du refuge, l'auvent et la géométrie ordinaire.
  Les fichiers J2 construction-elevation et construction-auvent
  restent inchangés. Pas de modification de l'asset J2.
- UI J3 `3fe8328a71aba5faf8c3df7ed86c36ced5fda14f` (merge ancien J2/J3
  et ancien .128). Reprise exacte du symbole, carte contextuelle,
  prix natif, catalogue et module j3-ui. Fusion raisonnée
  main.ts : garder catalogueBrowsing/j2ChooserOpen de 63dba;
  nouveau mode extension, target natif, stamp serial, aperçu exact,
  commit/retry, Camp, démontage et protection du carnet. En recherche,
  effacer aussi le vrai ghost J3 et conserver l'invalidation
  spécifique J2/J3, différent du mode de construction ordinaire.
  Ne pas réintroduire l'ancien défaut Libre/Lié. Le CSS de 63dba
  reste strictement inchangé : Caillebotis lisible pleine ligne,
  poche Pause paysage de50px, menu J2 et zones tactiles.
- Le test UI J3 reprend le blob exact `ec7653d63b186e9ffd31b0ada644a2ace29c3bb7`
  de `a4937d4293e88cd2467ca4da52d2e60c23cbaa3f` (seuil post-release
  .22 déjà contractuel, ni hausse de limite ni injection de temps/position).
  [PC et tactile320 réussis sur ancienne source isolée](https://github.com/FabienROSIER/Duskvarn/blob/930ae16d137a2d340d08fac619de8cadf05dc306/docs/QA-J3-UI-ARRIVAL-TOLERANCE-24DEC.md),
  pas encore sur le cumul réparenté.
- Côté historique : préserver le batch DOM de familles, ne mesurer que
  les cartes non masquées et contrôler explicitement la carte J3
  cachée sans parent. DOM13 entrées, 12 visibles avec Établi II sans
  parent J3, 8 visibles sans Établi II; mêmes titres, prix, focus,
  clavier/taps et refus. Le harness déplacement actuel conserve ses
  trois identités, ajoute seulement le port renderer J3 et vérifie
  reset du ghost/cache depuis mode extension aussi. Les autres
  historiques restent exacts, dont foyer/P1/prix/bac/Pause/pictos.

## Art original, pas de nouveau proxy

Planche prospective `6ab178dbe545d7aa91ab86d0bc721e372eda5fbb`
créée10:06:46Z; commit auteur `13ceb7cd9f9b822ded1e9a76396c19fe42e71971`
10:10:46Z, parent direct planche. Arbre source API non tronqué :
planche blob `976489ecc4d47e7b4ae6cbf0ac3fdf6ec68b8e86`,
.blend `d6607784f102acf4b8e8e4b7b40ab80d3a6f03f1`,
GLB `812f1f6dd362dd9f92a648dd1cdde5f52341144d` (207996 octets).
Chaque blob reproduit à l'octet près. Les deux modèles complets
Blender conservent les vrais rails et appuis auteurs ; aucun modèle
procédural, aucune reconstruction nouvelle. Les scripts, sources,
preuves studio et planche précèdent l'intégration; joindre les vrais
8 appuis, 2 dalles et 1 rampe à la physique native.

## Inventaire conservé

Liste Playwright actuelle : 599 tests en195 fichiers, 583/583 identités
de .128 + 6/6 de J2 présentes, exactement10 nouveaux J3 (5 render,
5 interface). Aucun scénario retiré. Tests natifs exécutés 936/936, 0 échec/skip (20,738 s), 60/60
gardes CI (3,977 s), typecheck/build OK, inventaire confirmé599/195.
Dist82 fichiers, manifeste SHA256 (chemins dist/ inclus)
`8965b8d8e0c29b9d78186c0c6d59578ea2d3451e58500fe9ccef401f0bae1e42`.
Qualification navigateur cumulée non commencée.
Priorité à la terrasse 844×390, garde GLB première pose/refus/retry,
clavier stock/Escape, garde du transport déjà sauvegardé,
anciens J2 sans fetch J3, échec J3 distant sans bloquer J2 local,
puis PC/320, J2 et contrôles historiques.
