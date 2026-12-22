# Massif : lisibilité locale après E/F

But : permettre une correction libre de direction face à un vrai blocage et lire la position sans modifier la simulation. Base fbc59a42, LAB105 uniquement, pas de publication. Les vrais modèles, seeds, appuis, collisions, carnets et stats sont conservés.

1. Test RED `tests/massif-lisibilite.test.ts` : marche sur vrai site, obstruction prolongée, vitesse/direction, pause/relâchement/rotation/glisse et mort réinitialisent. Module pur `src/massif-lisibilite.ts` état transitoire, pas de réinterrogation collision : observe pré/post vrai pas. Raccord dans `src/main.ts` uniquement sur LAB105 à pied, hint « Passage bloqué · change de direction » sans action jaune ni raison spécifique. GREEN ciblé.
2. Test RED partition exact atlas GLB original + rayon et rétablissement opacity. Si les tuiles feuilles/bois ne sont pas univoques, ne pas partitionner. Rendu par groupes d'indices d'origine, attributs et texture inchangés, arbre/branches solides opaques, voile cime si et seulement si rayon caméra→corps atteint cime avant acteur. Pas de nouveau modèle ni assets procéduraux. GREEN et tests voisins.
3. Test RED placement des vrais symboles carte en coordonnées écran, distincts quand proches, trait d'ancrage vrai, aucune épingle solution, anciens LAB101–104 inchangés. Carte SVG seulement. GREEN. 
4. Full native/build; captures E2E 320×480 et844×390 quand slot parent explicitement disponible. Analyse visuelle et doc. Sceller sur branche labo, pas merge prod.

Risques : mouvement interrupteur trop bref, orientation sans translation, mort/teleport, faux blocage pente, transparence modifiant tronc ou autre arbre, carte hors-écran ou repère de quai confondu avec personnage. Tests négatifs obligatoires.
