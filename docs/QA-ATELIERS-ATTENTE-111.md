# .111 — synchronisation des parcours historiques avec la garde des ateliers

**Candidat non publié.** PR113, run GitHub [#51186603712](https://github.com/FabienROSIER/Duskvarn/actions/runs/51186603712), tête `5ae3091d07317f4b1faf2d67dd51d9aecf9406f7`, arbre `4d81c64a8698076cee1b61146850b268359d3eed`. Build vert mais trois lots navigateur rouges : six tests en échec, chacun deux fois. Pas de fusion ni publication sur cette preuve.

## Diagnostic

- Lot 1 job 158095408033 : trois modes Cape doublée attendent `[data-recipe="corde"]`, qui n'existe pas si le toucher brut de Fabrication a été envoyé pendant le chargement de l'établi à proximité. Reproduction Chromium locale sur arbre exact : Cape chargée 50,3 s, même attente à la ligne 24 (appel ligne 51).
- Lot 2 job 158095408087 : porte neuve attend `#build` (désactivé), renfort neuf même garde d'un établi voisin ; les tests gèlent volontairement l'horloge des frames. Le transport des modèles reste asynchrone réel. L'état du bouton ne se rafraîchit pas pendant que l'horloge reste gelée.
- Lot 3 job 158095408135 : F est envoyé au tout début de reprise, avant disponibilité de l'établi/casier ; l'atelier n'est pas ouvert, aucun bouton Établi focalisable.

Trace source : `atelierAssetBarrier` sélectionne seulement les établis/casiers proches de la rive courante ; `blocked()` refuse l'ouverture du folio tant que le modèle attendu manque, `hud()` désactive les commandes et se rafraîchit toutes les 130 ms. `benchAsset` et `casierAsset` publient `blender` seulement après chargement/validation réussis et `bindAtelier` monte la vraie part Blender à chaque frame. Les parcours pilotent la vraie entrée tactile/clavier et attendent maintenant cet état explicite ; les scénarios à horloge gelée avancent 160 ms après disponibilité pour le rendu et rafraîchissement HUD. Le cas clavier vérifie en plus que le folio est réellement ouvert avant Tab. Aucun délai arbitraire de réseau ni retry supplémentaire, aucune assertion métier retirée, aucune source de jeu ou GLB modifiée. Les scénarios historiques de refus des GLB construction continuent à refuser la porte/renfort (on attend uniquement l'établi voisin valide), à comparer coûts/états, puis à vérifier la vraie reprise.

Qualification locale et recette intégrale GitHub requises ; la promotion courte ne s'applique pas à un changement de recette. Ne pas fusionner avant GO de la recette entière.

## Vérification ciblée de la correction

Chromium local SwiftShader, même build du jeu, 1 worker, port isolé, `--retries=0`, six scénarios historiques sélectionnés par titre : **6/6 en 1 min 24 s**. Cape chargée 23,8 s, refusée 20,0 s, tardive 15,0 s ; porte neuve 5,5 s ; renfort neuf 4,5 s ; clavier casier 15,4 s. Le test Cape rouge reproduit avant correction n'avait pas été relancé jusqu'à terminaison des 3 autres scénarios locaux : les six preuves rouges exhaustives viennent du vrai run GitHub. Pas de téléphone réel ni de nouvelle preuve de publication.

Qualification fraîche après correction : npm test **625/625**, zéro échec/annulation/skip, build/typecheck vert (**67 fichiers dist**), garde-fous CI **49/49** (27 pilot +22 promote). Inventaire complet `--list --forbid-only --reporter=json` : 478 parcours, titres et hiérarchies inchangés, pas de test supprimé ni ajouté. Seuls trois fichiers de tests et documentation sont modifiés ; source, actifs et politique CI identiques au candidat PR113.
