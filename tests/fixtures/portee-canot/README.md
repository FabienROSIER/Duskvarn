# Lisière du premier quai

Carnets déterministes de test (graine 42), sans données de joueur réel.

- `caisse-prise.json` : récolter et allumer un premier foyer sans hache sous roche, attendre la vraie aube, gagner le treuil à pied. Chromium reprend la partie, choisit la toile du treuil, attend la caisse en temps de jeu, ouvre réellement la caisse. À la sauvegarde, 5 bois/3 pierres/2 fibres, 3,363 m de la cale (portée du canot : 2,8 m), première aube effectivement passée, aucune traversée ni choix de stèle. Un pas vers la cale retrouve Embarquer sans changer la caisse.
- `avant-aube.json` : rejouer la même récolte, le même foyer, trajet et treuil **avant** la première aube (t533,10), puis ouvrir la caisse par son vrai geste. Même lisière et même inventaire, mais pas de canot disponible.
- `roche-hors-portee.json` : depuis `caisse-prise`, vraie marche jusqu'à l'amas `wild-37`, à 2,855 m de la pierre et 7,600 m de la cale. Le test doit garder l'aide à la récolte puis le vrai prélèvement lorsqu'on avance dans la portée de l'amas (2,65 m).

Aucun de ces carnets ne modifie les coordonnées ou l'inventaire à la main. Le cas clavier et le portrait tactile repassent par les vraies entrées de l'application.
