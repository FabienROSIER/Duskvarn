# Goulet noir : comprendre les ouvrages sur place

Tranche privée ciblée, base exacte `428bb435` (.106 candidat), témoin de
publication `c65e1060` (.105). Aucune durée de message, géométrie, collision,
commande, règle de coût, sauvegarde ou cap global modifiés.

## Ce qui était ambigu

- **Halle :** lorsque le caisson est délié mais que le joueur n’est sur aucun des
  deux supports, les deux versions disent seulement « Deux appuis sur le quai ».
  L’anneau et le muret sont déjà visibles dans le vrai décor. Le bouton
  « Déplacer » ne disait pas que le placement est un essai à changer librement.
- **Aulnaie :** la manivelle fait pivoter un passage à pied entre les saules
  (l’oseraie) et la mare. Elle ne dépense rien et le mouvement est réversible. La
  claie voisine ne fait pas ce mouvement : elle devient soit une passerelle pour
  les saules, soit un ponton sud où accoster en canot. Cette décision est
  définitive, sans matériaux. Les deux ouvrages sont indépendants.
- Un vrai défaut de retour textuel sur les deux versions : après avoir posé la
  claie, la manivelle côté mare annonçait les saules isolés malgré le passage sec
  encore traversable. Le message distingue maintenant claie, ponton ou absence
  d’autre accès, selon l’état réel.

## Une aide, pas une solution

Au treuil : ce qui peut être manipulé. Entre les supports, les deux formes sont
nommées sans flèche ni vue déportée. À portée d’un support, seul l’effet local
est présenté ; le caisson laisse un essai visible, sans l'ouvrage activé.
« Fixer » ouvre toujours la confirmation déjà existante. Celle-ci nomme le
compromis, l’absence de coût et la sortie par le quai haut ; son choix par défaut
reste le retour au chantier. Aucun dévoilement de la fin avant le vrai geste.

À l’Aulnaie, la manivelle annonce la rive que le pont rejoint à pied. Au cordage
ou à la claie, chaque geste annonce son propre effet et son caractère définitif.
Le rappel d’un ouvrage réalisé n’apparaît que près de son ancienne commande.
L’indice occupe le bandeau existant ; il décrit aussi le bouton dans les aides
techniques. Il ne révèle ni quête ni lieu à distance.

## Preuves et limites

- Deux graines jouées au moteur depuis un nouveau monde, feu avant la vraie aube,
  navigation native et marche jusqu’aux deux lieux. Le témoin .105 exact et la
  .106 exacte reproduisent l’indice abstrait et le faux isolement. Sur base .106,
  huit contrôles de carnets (entrées/sorties sur deux chemins et deux graines)
  sont octet pour octet identiques avant/après l’aide.
- `node --experimental-strip-types --test tests/{goulet-ouvrages,cite-finale,aulnaie}.test.ts` :
  RED initial 6/6 puis GREEN 24/24 au total. Nouvelles assertions : phase
  d’essai, coût réel inchangé, effet et reprise, présence locale, vrai chemin
  sec restant après rotation de la digue.
- `tests/goulet-ouvrages-mobile.spec.ts` : quatre recettes prêtes ; deux formats
  tactiles (320×480/42 et 844×390/233), contrôle de non-recouvrement et vrais
  gestes. L’essai guidé ne permet pas de conclure à la compréhension spontanée.
  Les quatre carnets neutres et un protocole comparatif à l’aveugle sont prêts ;
  relever l’hypothèse avant tout geste et la vérifier contre son résultat. Ne pas
  annoncer la lisibilité tactile ni la compréhension tant que non observées.

**Cumul 22/12 :** 4/4 nouveaux parcours tactiles et 9/9 voisins Aulnaie/Cité verts ; contrôle supplémentaire de la notice sur HUD et actions. Le comparatif avant/après de la compréhension reste à faire ; le parcours guidé ne constitue pas un essai à l’aveugle.
