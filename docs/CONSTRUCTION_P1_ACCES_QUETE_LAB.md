# P1a : dernier accès du casier, voile de quête — lot correctif LAB

Base exacte 451bbc264849539f069c99f38dd28cc4514f252f (LAB futur .128, pas la version publique). Deux défauts réellement reproduits avant correction, pas un durcissement général du modèle de construction.

## Dernier accès

Sur les reliefs réels 42 et 233, un carré payé et un casier porté payé, contenant une unité de bois, peuvent être entourés de quatre murs payés aux centres ±1,3 m. Au départ les quatre poses sont légales, puis le retrait est refusé et le carnet reste lisible, mais stock enfermé. Tests RED indépendants sur 451.

La pose de solides natifs et le déplacement déjà existant partagent désormais la même comparaison avant/après : seulement pour un casier porté proche et seulement si une des approches locales réellement utilisables disparaît en dernier. Une approche préexistante perdue n'interdit pas de bâtir ailleurs. Le calcul de refus ne modifie ni le monde ni l'inventaire, et intervient avant le débit (y compris l'appoint du casier). Les portes conservent leurs deux géométries natives : pour chaque trajet local, chaque porte doit permettre au moins l'un des états fermé/ouvert, panneaux et piliers compris ; on ne traite pas une porte comme du vide ni comme un mur permanent. L'usage réel du casier exige toujours l'état actuel. Cette méthode reste le solveur conservateur des quatre approches locales, pas un solveur de parcours complexes.

Les anciens carnets déjà enfermés restent lisibles octet pour octet. Démonter un mur donne son remboursement natif puis restaure l'accès, aucun déplacement automatique. Si l'on retire une autre paroi, la pose auparavant refusée redevient possible.

## Voile originelle du refuge

Graine 1 : ancien carré à z=refuge+.75, puis véritable action gratuite choisir la voile en toit, activation portante. Sur la base, activation OK mais nouveau carnet illisible ; activer avant de choisir le toit produit aussi ce défaut. La voile gratuite est ajoutée par la mission sans procédure de pose payante et ne représente pas un obstacle horizontal. Elle ne peut donc pas rendre un ouvrage antérieur invalide.

Exception très étroite commune à activation/lecture et pose sur support : choix toit confirmé, toiture exacte du refuge, orientation initiale, non payée, identifiant le plus récent de cet ancrage. Un toit payé ordinaire n'acquiert aucun droit nouveau ; les anciens chevauchements ordinaires restent lisibles en état historique, mais l'activation n'écrit plus un carnet qu'elle ne pourrait relire. La voile peut être déposée sans gain de matériaux. Aucun nouveau coût ni changement de choix de quête.

## Vérification

Tests natifs écrits après reproductions RED : deux graines (refus du quatrième mur, même motif aperçu/confirmation, aucun coût, autre sortie), une porte native ouverte par action pour retrouver le stock, ancien carnet synthétique piégé (mêmes octets, récupération et remboursement), voile réellement choisie dans les deux ordres avec casier payé et relecture, faux toit payé refusé, ancien chevauchement ordinaire sans nouvelle activation. Cité finale et sortie du quai sur deux graines conservées. Aucun carnet utilisateur, aucun déplacement simulé depuis un écran hors fixture.

Deux nouveaux scénarios Playwright préparés PC et 320×480 : trois murs existants réellement payés, prochain mur ferme la dernière approche, motif « Laisse un accès praticable au casier. » identique dans l'aperçu et à la confirmation, contrôle invalide et carnet sans débit ni déplacement. Leur découverte est vérifiée ; pas de résultat navigateur revendiqué avant allocation Chrome. Rejouer également les tests P1a, déplacement, ancrage/compact et parcours de mission sur le futur cumul.
