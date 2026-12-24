# J4 facultatif — débit sous le vrai auvent, réintégré au cumul J2/J3/HUD

Base exacte `b0e475ff94584a5b3d9b7a927a3dbe3af11e7467`, arbre
`aee0cd403edfd25ee1facf2352edfcea41a32758` (936 natifs, 60 gardes,
601 identités). Branche LAB séparée de .128, pas une publication ni
nouvelle version package. Deltas d'origine `a4cf1ba`→`2f048ff`,
puis test-only `5e2002187638ab66acce7a408082482f27426295`, repris
sans régression du lecteur ni des missions actuelles. Voir
[contrat et ancienne preuve native](CONSTRUCTION_J4_AUVENT_DEBIT_LAB.md) ;
[ancienne preuve navigateur isolée](https://github.com/FabienROSIER/Duskvarn/tree/1f42b34ee9751ae2ebf0ed433fb7f957f359f9c6).

## Fusion bornée

- Durée du nouveau lot couvert verrouillée au paiement, –10% (I40,5s /
  II20,25s), coût3 bois, sortie3 planches, mêmes récolte unique,
  plafond de stock99, remboursements, amélioration et garde d'ouvrage.
  Dehors45/22,5s, ancien lot sans marker idem même si construction
  de l'auvent en cours; retrait d'auvent après début ne change rien.
- Véritable socket I/II, sol admissible, auvent et scierie de même rive,
  joueur sur cette rive et à terre; le modèle auvent doit être Blender
  chargé avant commande couverte (garde vraie existante + contrôle
  à la commande). Aucun bonus thermique/météo, pas de nouveau lot de
  production ou recette. Aucun changement modèle/asset/CSS/HUD.
- `construction-canopy-sawing.v1` ajouté **en dernier** après J3, pour
  batch.covered===true seulement (persistant même après retrait
  auvent; disparition après dernière collecte). Ordre exact du
  serialize/restore et wrappers v7–9, expected-length et omission
  historique angle inchangés sauf inclusion de ce nouveau marker.
  Refus explicite token sans champ, champ sans token, duplicata,
  ordre faux, faux attribut couvert/durée/espèce.
- Aucun changement de plafond 100 pièces payées + seule voile
  historique gratuite101; pas de nouveau conflit/contournement
  géométrique. Le fixture rotation45° de l'ancien test J4 résout
  l'authentique choix treuil gratuit, comme la preuve auvent .128,
  pour respecter la réservation de la future voile. Native réciprocité
  de placement, cap, mission, J2/J3, anciennes identités préservées.
- 10 scénarios J4 originaux +3 cas natifs : camp réel angle/plancher/
  auvent/J2/J3 jusqu'au cap et voile gratuite, portée de rive et
  marker verrouillé, vrai départ côtier avec dernier token. Les
  tests auvent historiques changent uniquement les durées effectivement
  attendues et ajoutent les vrais contrôles J4.

## Qualification CPU et lecteur précédent exact

**949/949 natifs**, 22.572s; **60/60 gardes CI** 4.233s,
typecheck/build OK. 604 tests Playwright listés dans196 fichiers,
les 601 identités de b0e sont toutes préservées, exactement 3 nouveaux
dans auvent-render. Dist82 fichiers, manifeste SHA256 (chemins dist/)
`4146a78f73a3db24c3d1d37d01b5fd51c952414a3c67291c51658e67162b06b1`.
Aucun navigateur testé sur ce nouvel arbre à ce stade.

Le lecteur exact b0e a été extrait indépendamment avec `git archive
b0e475ff94584a5b3d9b7a927a3dbe3af11e7467 src package.json`.
Blob world `a63b45701a7957c09d8e7db55deb8ea9e81deaf6`,
cloches-session `c79c795298d71113544a79028e504a18e0df7110` confirmés
à l'octet près. Reproductible par
`node --experimental-strip-types scripts/qa/auvent-debit-reader.mjs <lecteur>`.
Les 12 vérifications affichées sont GREEN :
- vrai ancien lot aligné45s, réexport même brut;
- nouveau lot v6 présent/retrait auvent, ancien classe futur/refuse,
  collecte rend ancien lecteur lisible;
- wrappers historiques v7/8/9, sans auvent actif, ancien classe futur/refuse;
- camp natif mixte, 100 payés + voile gratuite101, anciens octets
  stables, dernier token J4, anciens et nouveaux refus des forgeries
  attendues; retrait auvent garde le marker, collecte rend lecture
  b0e exacte;
- wrappers v7/8/9 mixtes (implantation du camp synthétique vraiment
  payé dans les fixtures historiques, métadonnées voyage/excursion
  préservées), ancien et nouveau lecteur réexportent sans marqueur
  à l'octet près, ancien refuse marqué, nouveau refuse token
  manquant/dupliqué/inversé.

Pas de carnet utilisateur ou de données privées. J5 exclu.
