# J2 : parcours natif 060 — LAB non publié

Parent art exact `a13170d602b96707707276deae1227ec30e03d97`. Le kit
natif utilise le contrat de la preuve géométrique 060, pas les variantes
050/070 non prouvées. **Aucun bouton ni rendu du kit dans le jeu actuel**.
Le GLB Blender du parent n'est pas modifié. Cette tranche est réservée à
l'intégration suivante du rendu, de la prévisualisation et des commandes.

## Ce qui est effectivement éprouvé

- `placeJ2Kit`: quatre pilotis fixes de 0,60 m + palier de 1,50 m d'un
  seul tenant, pivot horizontal, niveau terrain central +0,72 m. Coût
  provisoire LAB: 7 bois, 3 pierre, 2 planches, 1 corde. Établi II requis.
- `attachJ2Ramp`: rampe liée au même identifiant, 1,50 m de course,
  coût 3 bois + 1 corde. Pas de rampe flottante ni d'orientation libre
  de la rampe. Réservation préalable de l'accès, pas de collision de
  rampe lorsqu'elle est absente. Limite de pièces commune aux anciens
  ouvrages (le kit compte une unité, la rampe une autre).
- `step` appelle le solveur de pas bornés (0,28 m maximum) pour l'acteur
  réel à proximité de l'emprise, garde l'ancienne collision et le
  parcours terrain ailleurs. Identité `j2.on:{id,part}` seulement sur
  rampe ou palier. `playerFootHeight` expose la hauteur analytique, sans
  transformer `walkingHeight` en maximum global. Pas de téléportation.
  Le volume bas ne permet pas le passage sous le palier. Les garde-corps
  limitent le centre réel à 0,22/0,37 m; sortie par le portail seulement.
- Deux sites réels de terrain natif seed 42 (-20,9,a=3π/2) et seed 233
  (-25,18,a=π), déjà invalides pour P1a: marche d'approche, montée,
  reprise exacte sur rampe et palier, descente dans les 32 pas de retour.
  Les autres essais comprennent le palier seul, l'entrée latérale,
  un sprint contre la rambarde, les matériaux insuffisants, le
  remboursement saturé et le blocage du démontage occupé/dépendant.
- `removeJ2`: retire la rampe avant le kit, refuse quand le joueur est
  dessus, restitue les matériaux réellement payés, une seule fois.
  Aucun effondrement automatique.
- Sauvegarde v6 requiert `construction-j2-060.v1` uniquement si un kit
  existe. Coordonnées/rotation + identité des pièces, pas de hauteur,
  longueur ou position de pied libre à injecter. Reconstruction de
  l'assise et validation de la surface occupée à la lecture. Ancien
  lecteur réel du parent a131: `futureCarnet=true`, `restore=null`;
  anciens octets exacts. Enveloppes Cloches v7/v8/v9 exercées avec
  historiques réels et kit restant au Rivage.

## Limites volontaires

Rivage uniquement. Ne pas construire dans les zones réservées du quai,
refuge, stèle et râtelier; pas de construction nouvelle à travers la
réserve d'assise/approche ni sur d'anciens ouvrages, y compris P1a.
Ceci n'est pas une preuve universelle de toutes les routes possibles
autour de futurs grands bâtiments. NPC au sol (collision du volume
bas), pas de promesse de combat protégé ni de confort supplémentaire.
Aucune construction empilée, aucun casier au-dessus, pas de niveau +1
ni d'escalier arbitraire, aucun rendu ou UX annoncé. Prochaine tranche:
instances exactes des trois maillages du GLB, hauteur vraie du héros,
prévisualisation du kit et raccord, barrières de chargement, commandes
de pose/démontage, test mobile puis qualification cumulative.
