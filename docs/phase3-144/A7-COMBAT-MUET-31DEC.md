# A7 · Combat : le jeu reste-t-il compréhensible sans son, de nuit ?

**Arbitrage : conserver les signaux existants.** Examen technique complémentaire, pas une preuve du plaisir ou de la compréhension d'un débutant. Aucun changement de code, d'asset Blender, de dégâts, de comportement ni de butin.

## Périmètre et méthode

Source produit de référence .152 candidat `5b79704aa819f28513fe4872d964e5cccc592e75`, arbre `67caef71ea56db524bbf0490a6ab771178ffdaa7`. Base .148 publique intacte. A7 et le constat S04 du registre portent sur la lisibilité des menaces locales, pas sur l'ajout d'un système de combat ou d'une récompense.

- Les tests existants `tests/a7-combat-muted.spec.ts` couvrent Fend-Sel la nuit sans son sur PC et smartphone portrait, alerte, impact, fuite et esquive. Les tests lisière couvrent la présence diurne et l'impact réel. Patelle tactile anterieure : angle, attaque et restauration, pas ce trajet nocturne.
- Nouveaux diagnostics dans deux branches **diagnostics uniquement** : [5 cas réels](https://github.com/FabienROSIER/Duskvarn/actions/runs/52995819161) sur .152, puis [2 cas Patelle après correction du montage sous horloge contrôlée](https://github.com/FabienROSIER/Duskvarn/actions/runs/52996221862) sur *le même* produit. Aucun test standard modifié.
- Fixtures natives : Fend-Sel vrai foyer payé puis marche et attente jusqu'à la véritable alerte ; Patelle vraie première aube, récolte 7 bois/3 pierres/3 fibres, vrai canot et accostage, toit et feu payés au Goulet, nuit humide et marche jusqu'à l'avertissement. Lisière au Rivage la nuit, déplacement jusqu'à portée de pince, aucune rencontre ajoutée. Pas de setter de pose/heure/sac/PV, pas de spawn artificiel ni de dommage fabriqué.
- Les interactions utilisateur sont des gestes tactiles réels de navigateur; horloge virtuelle contrôlée pour observer les phases, sans setter de jeu. Le checkpoint de lecture utilise une notification de cycle de vie pagehide explicitement synthétique, sans prétendre qu'un joueur la déclenche. Les montages des vrais GLB et les échecs de gardes restent testés.

## Résultats

| Cas | Observation | Décision |
|---|---|---|
| Fend-Sel 844×390 paysage nuit/pluie, son coupé | Indication en viewport « Fend-Sel en attaque » avec flèche et signe d'attaque près du vrai modèle ; charge, vrai impact 100→80 PV, fuite, message de choc et retrait du signal. Stock intact, pas de décès ni récompense artificielle. | Conserver. |
| Patelle 320×480, 42 et 844×390, 233 nuit/pluie, son coupé | Vrai modèle et vestige Blender, message « La Patelle se redresse. Écarte-toi sur le côté ! » puis signal d'action visible et non recouvert. Vrai souffle, impact « Tu es touché », 100→86 PV exactement sans confusion avec le froid, reprise phase récupération et aucun deuxième dégât pendant le bref intervalle contrôlé. Stock intact, aucun décès. | Conserver. Le signal est concret et lisible. |
| Lisière 320×480 et 844×390, vraie nuit à portée de pince | Aucune attaque, aucune apparition : `activeLisiere` nul, alerte/pince zéro, 100 PV maintenus. Le moteur la réserve réellement au jour ; ceci n'est pas une absence de contenu à combler. | Conserver le cycle diurne. |

Premier run : Fend-Sel et deux lisières **3/3 stricts** ; deux Patelle arrêtées au montage du vrai pare-vent (« chargement ») alors que l'horloge de test restait arrêtée, donc échec de mise en place, pas défaut gameplay. Second run : boucles bornées d'avancement de frame sous la garde d'assets, contrôle effectif Blender, **2/2 stricts** ; mêmes assertions d'origine, 0 échec/skip/flaky sur les deux preuves retenues. Pas de changement produit. Ne pas amalgamer les recettes en un seul run 5/5.

### Inspection visuelle

Les captures avant impact et pendant l'impact Patelle ont été examinées en portrait et paysage. Séparation nette entre notification claire, signal de direction/activité, vie et zone de contrôle. Le modèle violet est visible sur la crête et le signal précède l'impact. Fend-Sel paysage est partiellement masqué lors d'un passage derrière un arbre, naturel en 3D ; le signal directionnel reste lisible même muet et le modèle est observable avant la charge. Aucun défaut de présentation suffisamment établi pour justifier une animation ou signal supplémentaire. Lisière absent conformément à la règle diurne. 

Captures et rapports dans les artifacts Actions des deux runs (Patelle v2 pour les captures effectives, Fend et lisière run initial). Tests exacts sur [diagnostic de récupération Patelle](https://github.com/FabienROSIER/Duskvarn/tree/03026c9102da146528b6246bfdf96323e72eb7e3/diagnostics/a7-night), [diagnostic initial](https://github.com/FabienROSIER/Duskvarn/tree/750f5e5215e4aee37baad4523bbe267f0673a6a8/diagnostics/a7-night).

## Réception humaine restante

Vérifier sur téléphone réel si un joueur sans anticipation ni son comprend la direction du danger, sait comment éviter ou contourner une menace, identifie son impact et distingue une phase calme. Le test objectif mesure la présence géométrique des indications et des modèles, l'ordre des phases, les PV et les sauvegardes. Il ne prouve pas l'aisance perceptive de chaque joueur, ni la performance matérielle ni le plaisir. N'ajouter de signal qu'en présence d'un problème effectivement observé.
