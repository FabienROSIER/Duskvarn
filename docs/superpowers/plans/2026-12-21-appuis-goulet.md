# Marche sur le versant du Goulet : décision et correction

**Objectif :** à la même position et dans le même sens, un petit pas ne transforme pas le basalte en chemin. Le joueur peut reculer, se déplacer latéralement et choisir l’épaule de la crête.

**Constat.** La réserve de basalte est desservie par une rampe à l’est distincte des deux versants. La crête facultative reste atteignable par l’épaule. Graine 42 au point relevé : le pas normal de 7,83 cm demande 17,99 cm de hausse pour un seuil de 17,70 cm ; à demi-manche, l’allocation fixe laisse passer. Aucun solide ne coupe ces pas. La simulation publique est à 60 Hz ; ce n’est pas une fluctuation de fréquence d’affichage.

**Architecture.** Classer la pente dans le sens du mouvement, sur une courte longueur fixe égale au pas de marche nominal. Garder la hauteur réelle du point d’arrivée, les ressources et les empreintes des ouvrages dans leurs contrôles existants. Pas de changement de relief, de graine, de vitesse, de sauvegarde ou de CSS.

- [x] RED : même position, plein axe / demi-manche / pas subdivisé ; recul, côté et épaule comme témoins praticables.
- [x] GREEN : classifier sur la sonde fixe. Ne pas remplacer le seuil par .60 × pas ou par le gradient de toute la face : ces deux variantes cassaient les accès joués à la crête.
- [x] Sauvegarde, marche et voies existantes : tests moteur et navigateur. En comparaison en mémoire, 86 graines × 9 routes/modes sans perte : rampe pleine, demi, sprint léger et sprint plein, aller/retour de la crête plein et demi, portage. La Patelle réellement approchée et esquivée sur 233 conserve son parcours. Un carnet arrêté plus haut conserve descente en diagonale et sorties latérales.

### Résultat de vérification (candidat local, non publié)

- Sur la 0.1.100 intacte, le test moteur échoue pour le demi-manche. Sur la correction, il passe aussi à 120 ticks/s de test, sans transformer la diagonale en faux plat. `npm test` : 361/361. `npm run build` : TypeScript et Vite validés.
- Comparaison dans Chromium 320 × 480 tactile et 1100 × 620 clavier. Depuis le même point à 3,62 m, le plein nord reste bloqué. Le demi-manche montait de 3,62 à 7,64 m ; il reste maintenant au même endroit. En reculant, on rejoint le plateau à 1,51 m. La diagonale atteint 8,37 m contre 8,40 m avant la correction et déclenche toujours le vrai avertissement de la Patelle.
- Trois parcours Chromium existants passent : vraie approche sans découvrir la réserve, souffle annoncé et confirmé, esquive puis étude du vestige. Les collisions ne sont pas retirées. Aucun test sur un téléphone physique.
- La correction modifie la classification en pente, pas l’indication visuelle du passage. Une épaule plus lisible, sans flèche forcée ni caméra déplacée, reste une décision artistique séparée.
