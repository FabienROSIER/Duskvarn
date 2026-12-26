# .137 LAB — déplacer une scierie payée I/II au Rivage

**Non publié.** Parent .136 fusionné d90e6b912385ee26c57351cc506a02b9874d6132, arbre 5724909ea687a4528340495713943e7e5b1557a0. Production .136 en cours de vérification à la rédaction.

## Périmètre natif, garde de modèles et ancien lecteur
Déplacement/pivot gratuit d'une scierie I/II déjà payée et libre au sol du Rivage, à portée de 3,5 m, sans lot en cours ou mûr, hors auvent, joueur hors emprise. Conservation du même ID, niveau et stock, aucune nouvelle capacité. Confirmation seulement si l'autorité native a émis le plan exact sur ce monde/ouvrage et accepté la vraie pose/empreinte/approche ; nouveau contexte, pose, plan obsolète ou copié, terrain occupé, modèle absent ou incompatible entraînent refus sans mutation. L'ancien ouvrage reste en place jusqu'à confirmation. La vraie scierie Blender I/II et les deux callbacks de dessin de l'aperçu sont exigés avant confirmation ; un ancien rendu ou modèle monté d'une autre version ne suffit pas. Le déplacement d'établi antérieur et les missions restent inchangés.

La tranche ne permet pas de déplacer une scierie du Goulet, sous auvent, sur appuis hors sol ou avec un lot. Les coûts et la cadence du débit après déplacement restent natifs ; un lot lancé doit mûrir puis être récupéré avant de déplacer de nouveau. L'ancien lecteur .136 v6 reconnaît les carnets avant/après déplacement I/II, sans changement du codec et avec durées 45/22,5 s. Le résultat du test ancien lecteur est à nouveau byte-identique, SHA256 e589b50dc4ab3118e3c24c617c0ed6768e42bda3b2ca5aae4ebbe3837be33aa5.

## Travail restauré et qualification fraîche
- Étape A native : arbre ac13b5cf11a904511c11aae3f45d02adad996ae1, monde et vrai test de déplacement payant exact.
- Étape B interface/rendu : arbre e9e758ab67259361c827dd197fd7ff4a3d2f2e7c, preuve source exacte restaurée.
- Guidage tactile 844 : arbre 00eec25d4471186e961915236fbbd4eebbde80d8, seule correction de test depuis B, SHA256 27853263aa6cdf775c508f1cc29b2fa2b99fa944691fc664a0bf93475d14248d. Deux scénarios I320/II844, aucun test historique modifié.
 
La reprise exacte a passé 1229/1229 natifs (17 nouveaux), 65/65 CI de contrat, TypeScript et build frais ; 90 fichiers de sortie. Manifeste build SHA256 c9c6373ad14b275f81231f18f62a74deef877dc32cd12a65a7e89b011e3a9aa6 identique au manifeste historique. Inventaire 666/214, 664 historiques inchangés et deux nouveaux. Aucune nouvelle capture réelle locale : les anciens résultats navigateur n'ont pas été réutilisés après réinitialisation et le téléchargement officiel du navigateur est refusé. Gate réel intégral sur le cumul .137 exact requis, sans contournement ni modification de seuil. Aucun J6/Massif, publication ou prétention de preuve navigateur fraîche.
