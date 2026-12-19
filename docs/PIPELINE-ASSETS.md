# Direction artistique : remplacer les maillages procéduraux

Les modèles par défaut de Duskvarn doivent venir de Blender. Le relief par graine, le placement, les variations, les parcours, les effets de météo et les secours en cas d’échec de chargement restent générés par le jeu. Un calcul de terrain n’est pas à convertir en modèle statique.

## État des actifs pour la version 0.1.25

| Lot | Diagnostic dans le code | Suite |
|---|---|---|
| Naufragé, Fend-Sel, hache de silex | Trois GLB séparés, poses et points d’attache du jeu. | Conserver les appuis, les animations, les contrastes et les secours. |
| Rivage, ressources, éléments du treuil, stèle, navigation | Lot Blender partagé à couleurs de sommets ; l’instanciation, la disposition et les routes restent calculées. | Conserver l’effacement des cimes et la lisibilité de l’eau ; contrôler les raccords et le budget sur les deux rives. |
| Toit, mur et foyer | Maillages du lot Rivage ; translucide et signal lumineux réglés en jeu. | Ne pas écraser le jeu des matériaux avec un export statique. |
| Canot des grèves et avirons | Les trois maillages d'origine en Blender ont un atlas UV original ; triangles, normales, banc et pivots ne changent pas. Le canot Rivage sert encore de secours. | [Source et export](../art/canot/README.md) ; conserver l'assise, la position des mains et le mouvement réduit. |
| Établi | L’ancien maillage de `bench` sert de secours. La version normale a un atlas original et un maillage Blender partagé par l’aperçu et le bâtiment. | [Source et export](../art/etabli/README.md) ; conserver l’interaction avec la fabrication et le chargement de secours. |
| Potager et cultures | Bac, lin, feuillage de baies et fruits mûrs dans un GLB à un atlas partagé. Le bac de secours et les semis procéduraux ne servent qu’en cas de chargement manquant. | [Source et export](../art/potager/README.md) ; conserver l’aperçu, les phases de croissance et la visibilité séparée des baies mûres. |
| Scierie | Bâti, lame et planches partagent un atlas dans le GLB. Les anciens volumes de `farmParts` sont des secours. | [Source et export](../art/scierie/README.md) ; conserver le pivot, l’arrêt de la lame à maturité, le mouvement réduit et l’appui du tas. |
| Ponton du Goulet Noir | Bois de pont, longrines et pieux issus de Blender ; un atlas UV original et le placement de navigation inchangé. | [Source et export](../art/ponton-goulet/README.md) ; conserver les six pieux, les deux longrines, les onze positions et le secours. Les stations sont un lot séparé. |
| Stations du câble | Les bâtis haut et bas, le réa, le tambour et la poignée ont un atlas UV commun. Le câble dynamique, le bac et le contenu du bac ne sont pas modifiés. | [Source et export](../art/stations-cable/README.md) ; conserver les attaches et une pose figée pendant le freinage et en mouvement réduit. |
| Vestiges du Rivage | Six gabarits texturés et 42 placements identiques, fusionnés en un seul maillage autour de la stèle inchangée. Chargement en approchant, volumes d’origine en secours. | [Source et export](../art/vestiges/README.md) ; conserver le signe, le gabarit, le relief et la lecture de la stèle. |
| Refuge sous roche | Dalle escamotable et soubassement distincts, mousses peintes dans un atlas Blender original. Le premier site et son rayon protecteur restent au même endroit et les anciens volumes servent de secours. | [Source et export](../art/refuge-roche/README.md) ; ne pas confondre l’abri naturel avec le toit construit ni le rayon du foyer avec celui du joueur. |
| Quai de départ et épave à côté du treuil | 23 lames, 16 fûts et 16 bouts distincts, 16 bordés et quatre membrures ; atlas UV original, mêmes poses et deux maillages agrégés. | [Source et export](../art/quai-rivage/README.md) ; ne pas déplacer les attaches du treuil, la caisse ou le mouillage. Le ponton du Goulet est un autre lot. |
| Ressources ramassables du Rivage | Les bois secs, fibres et pierres ont un atlas UV optionnel. Maillages et poses préservés, trois lots d’instances et réserve haute inchangés. | [Source et export](../art/ressources-rivage/README.md) ; conserver les silhouettes, la lecture de jour/pluie et les secours existants. |
| Objets d’artisanat sans représentation 3D | Certains équipements et composants n’existent aujourd’hui que dans le carnet ou son interface. | Concevoir leur représentation en jeu selon une interaction utile, sans créer de maillage inutilisé. |

## Règle pour chaque actif existant ou futur

1. **Captures réelles, puis planche interne.** Reprendre le jeu dans son cadre réel et choisir la silhouette utile à la caméra isométrique. Vérifier vues, dimensions, attaches, pivots, parties mobiles et façon de reconnaître l’objet de jour comme de nuit. Ne pas commencer la modélisation sur une planche non relue.
2. **Blender et matières originales.** Garder le `.blend` éditable, les sources des textures et une dérivation web légère. Prévoir des maillages séparés pour les seules pièces réellement mobiles. Ne pas projeter une planche de référence sur le modèle.
3. **Intégration.** Respecter gabarits, collisions, sauvegardes, animations et mécanique. Si un objet est constructible, l’aperçu reprend la silhouette de l’objet et les repères valides/refusés du jeu. Chargement tardif et secours silencieux sans bloquer la partie.
4. **Revue en jeu.** Rejouer au clavier et en tactile émulé, cadrage normal et rapproché, jour et nuit. Obtenir une capture de l’action, vérifier le chargement, l’aperçu, une vraie interaction, une sauvegarde et le secours. Compter la géométrie et les appels là où l’objet s’affiche ; réserver toute affirmation sur téléphone à une mesure physique. Ne publier que les lots validés.
