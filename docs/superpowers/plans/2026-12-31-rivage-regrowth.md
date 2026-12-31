# Correction .149 — cohérence du HUD de repousse

- Base produit .148 b2a5ff3b, arbre 6ec9a7d7. Branche séparée, ne modifie ni PR145 en cours ni main.
- RED : deux vrais paiements natifs de foyers (graines 42/233) à proximité de pins vivants ; avant récolte, blockedBy vaut null malgré le blocage effectif. Conserver les anciens tests d'échéance réelle.
- Correction limitée à `resourceCycleFor` : partager le prédicat de l'ouvrage réel, ne pas annoncer un compteur sans avertissement ; l'action et son rendement restent identiques. Démonter avant délai et constater retour de l'attente, puis repousse réelle.
- Navigateur : conserver les 4 parcours historiques (dont potager prioritaire, message corrigé car son blocage est prouvé nativement), ajouter deux parcours mobile 320/844 : pin vivant bloqué puis deux véritables récoltes, HUD avant échéance, aucun changement de rendement/stock/ouvrage ; cibles 44 px et texte entier visible.
- Recette ciblée puis cumulative sur base publiée, nouvelle autorisation requise avant production. Aucun changement de code de la mécanique de repousse, du format ou des assets.
