# Duskvarn

Les îles de la ligne de sel. Une aventure solo de survie et d’exploration en 3D isométrique, [jouable directement dans le navigateur](https://fabienrosier.github.io/Duskvarn/).

## Première nuit

Avant la pluie, tu peux fabriquer une hache de silex ou garder tes premiers matériaux pour un foyer : trois bois et trois pierres suffisent, même sans outil. Sous le surplomb, le feu reste au sec. Sur la côte est, une seule toile peut couvrir le refuge ou actionner le treuil qui remonte une caisse. Écoute les grincements à la tombée de la nuit : le Fend-Sel annonce sa charge en ouvrant sa carapace.

- **Clavier :** ZQSD/WASD ou flèches pour marcher, Maj pour courir, E pour agir, F pour fabriquer la hache, B pour bâtir, R pour pivoter une pièce, espace pour frapper, G pour manger une baie, Échap pour mettre en pause. Hors construction, glisse avec le bouton droit pour tourner autour du personnage. La molette règle le zoom ; les boutons restent disponibles.
- **Tactile :** manche à gauche, actions à droite. Glisse horizontalement sur le décor pour pivoter ; le manche reste indépendant. En construction, utilise les flèches de caméra, touche une case sur l’île puis confirme avec « Poser ici ».
- **Sauvegarde :** locale à ce navigateur. La pause permet de choisir un emplacement, d’enregistrer, d’exporter ou d’importer. Pars d’un fichier exporté pour changer d’appareil.

## Développement

Node.js 24 et npm. `npm ci`, puis `npm run dev`. `npm test` valide la simulation ; `npm run build` construit le site. Pour le parcours Chromium, installe d’abord le navigateur avec `npx playwright install chromium`, puis lance `npm run e2e`.

[Feuille de route](ROADMAP.md) · [Conception](docs/GDD.md) · [Recherche](docs/RECHERCHE.md) · [Charte visuelle](docs/CHARTE-ARTISTIQUE.md) · [Technique et sauvegardes](docs/TECHNIQUE.md)

## Modèles Blender

Les sources éditables, générateurs et instructions sont dans [Le Naufragé](art/naufrage/README.md), [Le Fend-Sel](art/fend-sel/README.md), [La hache](art/hache/README.md), [Les bois et les grèves](art/rivage/README.md), [L’établi](art/etabli/README.md), [Le potager](art/potager/README.md), [La scierie](art/scierie/README.md), [Le ponton du Goulet Noir](art/ponton-goulet/README.md), [Les stations du câble](art/stations-cable/README.md), [Les vestiges du Rivage](art/vestiges/README.md), [Le refuge sous roche](art/refuge-roche/README.md) et [Le quai du Rivage](art/quai-rivage/README.md). Les exports du jeu sont dans `src/assets`.

[Sources Blender des ressources ramassables](art/ressources-rivage/README.md).
