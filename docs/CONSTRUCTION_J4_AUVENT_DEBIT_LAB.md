# J4 — débit sous le vrai auvent : premier bénéfice facultatif

**LAB indépendant, base exacte a4cf1ba6c272766f76f5da8514f9d4f15a584669 (arbre b27872b81caa394cd6867d87e9fca8f0433aa9e2).** Pas un changement de la version publique ou du cumul .128 actuel.

## Audit et choix d'équilibrage

Le cycle historique consomme 3 bois (sac, ou appoint explicite du casier), produit exactement 3 planches et dure 45 secondes de simulation en scierie I, 22,5 en II. La collecte est unique et manuelle, impossible lorsque le stock planche dépasserait 99. Le lot en cours bloque amélioration et démantèlement de la scierie. Un auvent coûte 6 bois et 4 fibres, nécessite Établi II, reste un objet autonome, n'apporte encore aucune chaleur ni protection météorologique simulée.

Un nouvel intérêt architectural modeste proposé : **−10 % de durée d'un nouveau débit commencé sous le véritable auvent aligné** (I : 40,5 s ; II : 20,25 s). Cela représente 4,5 s ou 2,25 s de simulation économisées par lot, au maximum +11,1 % de débit théorique si les lots s'enchaînent sans délai de collecte. Aucun rendement matière supplémentaire, aucune économie gratuite ni exigence d'auvent pour progresser. Dehors reste historiquement identique. C'est une convention volontaire de confort d'atelier et d'organisation, non une mesure physique ou une simulation d'humidité. Le coût de construction ne se rembourse donc pas magiquement ; l'utilité dépend du choix et du nombre de lots du joueur. Ce coefficient est une première hypothèse à qualifier auprès des joueurs, pas un équilibre démontré.

## Contrat

- Seul le véritable socket mesuré I/II (±5 mm, ±0,002 rad et assise réelle, validations existantes) donne droit à la réduction ; un toit ou auvent simplement voisin n'y suffit pas.
- La décision est faite une seule fois juste avant le paiement réussi, même pour l'appoint du casier. Nouveau champ interne `batch.covered?: true`. La scierie conserve sa vitesse pendant le lot, même si l'auvent est démonté ; les anciens lots sans ce champ gardent 45/22,5 s, même si l'on installe un auvent en cours de débit. Le prochain lot vérifie de nouveau l'alignement, jamais le précédent.
- Capacité `construction-canopy-sawing.v1` uniquement tant qu'un lot couvert persiste, même après démontage de l'auvent ; elle disparaît après collecte du dernier lot marqué. Le lecteur v6 et v7–9 refuse champ de type incorrect, champ sans jeton, jeton sans champ, doublon, ordre incorrect, espèce non scierie ou durée étrangère. Aucun recalcul/migration des anciens carnets.
- L'appli exige le vrai actif de l'auvent avant de démarrer un lot couvert ; garde de proximité historique et vérification au moment de la commande, avant paiement. Aucun changement de la simulation lors d'une panne visuelle. Dehors le fonctionnement reste normal.
- Le Camp annonce 40,5 ou 20,25 s et −10 % avant démarrage ; pendant le lot, état verrouillé explicite. Aucune nouvelle recette, aucun changement de timer météo, mission, nav, thermique ni logique de rendement. Le modèle/animation lit toujours la progression réelle.

## Vérifications effectuées

8 premiers RED fonctionnels (45 au lieu de 40,5, absence du jeton), puis RED séparé transport au moment de la commande. **822/822 CPU** et TypeScript GREEN après correction. Nouveaux tests : orientations 0/45°, I/II, vraie boucle de temps natif au quart de seconde et limite avant maturité, sortie unique, quantité/sac/casier identiques, amélioration/démantèlement de la scierie en cours refusés, collecte pleine sans perte, ancien lot déjà couvert sans marqueur, pose d'auvent après démarrage extérieur sans accélération rétroactive, retrait pendant lot, remboursement ordinaire de l'auvent et prochaine production extérieure 45 s sans exploit. Les tests historiques missions/cale/tablier et absence de chaleur sous auvent passent dans la suite complète.

Lecteur exact précédent : extraction du commit a4cf1ba6 dans un dossier de recette, script reproductible :

```sh
mkdir -p /tmp/j4-a4cf-old-reader
git archive a4cf1ba6c272766f76f5da8514f9d4f15a584669 src package.json | tar -xf - -C /tmp/j4-a4cf-old-reader
node --experimental-strip-types scripts/qa/auvent-debit-reader.mjs /tmp/j4-a4cf-old-reader
```

Résultat réel :
- ancien vrai lot aligné de l'ancien lecteur → nouveau lecteur octets identiques, 45 s ;
- nouveau lot v6 avec ou sans auvent : ancien lecteur classifie futur et refuse ; nouveau réexporte identique ;
- après collecte du lot marqué : ancien lecteur relit les octets à nouveau ;
- v7/8/9 : ancien lecteur classifie futur et refuse, nouveau réexporte identique, anciens carnets fixture eux-mêmes inchangés. Aucun carnet utilisateur publié.

## Recette navigateur encore à exécuter

7 cas Playwright découverts sans lancement : 2 poses tactiles avec vrai geste et alignement dans les deux ordres, défaut de construction/transport/retry, garde de débit si modèle absent et reprise sans paiement, 2 vrais chronométrages II couvert et extérieur (aucun faux clock, aucun setter après entrée ; noter séparément temps simulation et temps réel mesuré). Les preuves natives ne remplacent pas ces tests visuels ou la validation des libellés à l'écran. Chrome réservé à une autre tâche ; aucun résultat navigateur revendiqué.
