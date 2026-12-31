# A0 · Préparation d'activation publique progressive

**Candidat LAB seulement.** Fabien a validé le plan directeur A0, et les 2316 natifs et 36 parcours LAB sur c84baa sont verts. L'accord de publication .152 est distinct ; aucune activation publique ni fusion n'est impliquée par ce document.

## Objectif utilisateur
L'aventure doit avoir son identité propre et reprendre où elle s'est arrêtée, sans risque pour un ancien carnet. Un joueur qui possède déjà une partie doit pouvoir jouer comme auparavant et essayer explicitement le nouveau gestionnaire. Aucun transfert automatique, aucune promesse de places physiques ordinaires illimitées.

## Solutions comparées
- Nouveau gestionnaire par défaut : plus direct, mais 243 fichiers de tests historiques manipulent les anciennes clés ; la qualification actuelle ne couvre pas tous les mécanismes en mode identifié. Risque de désorienter le joueur existant. Ne pas adopter à ce stade.
- Nouveau gestionnaire explicitement accessible au titre : choix compréhensible, isolation des deux runtimes, maintien des 797 contrats historiques et validation spécifique de l'entrée nouvelle. **Approche retenue pour préparer le candidat en LAB.**
- Simple lien LAB caché : trop difficile à découvrir, ne résout pas la demande.

## Comportement
Le build de production de ce candidat propose le bouton « Aventures indépendantes » sur le titre historique, avec une courte explication : « Tes anciens carnets restent séparés. » Le joueur l'ouvre explicitement, dans une nouvelle navigation réelle, vers `?carnets=independants`. Sur le nouveau titre, le bouton « Jouer les anciens carnets » mène à `?carnets=historiques`. Les parties et copies ne sont jamais rapprochées ou converties à la simple navigation. Le choix n'est pas persisté dans un enregistrement global : le mode est déterminé exclusivement au chargement du document. La racine, les valeurs inconnues et les paramètres multiples ouvrent le mode historique ; les autres paramètres sont conservés. Une fois monté, un vrai document ne change jamais de propriétaire/routine d'écriture sur simple transition UI.

Le mode union LAB antérieur reste activable par l'ancien flag dans son build réservé, avec default actif et exception exacte historique. La décision release est inscrite dans le source versionné, pas dans un paramètre éphémère CI. Les profils/namespaces de sauvegarde existants, les verrous, la vraie qualification du rendu et les permissions de copie restent intacts.

## Réception
- Tests natifs vérité de table mode compile production/union/dev, paramètres exacts, inconnus/répétés, génération URI sans perte des autres paramètres.
- 797 scénarios existants sur la vraie racine de build de production, non altérés ni redirigés pour masquer les défauts ; contrôle du bouton accessible portrait/paysage.
- Rejouer les parcours LAB spécialisés sur la vraie entrée opt-in production ; conserver l'ancien négatif « aucun flag » sur build LAB sans flag avec contrepartie positive racine historique production.
- Nouveaux parcours fresh PC et téléphone, copie et navigation explicites, refus copie devenue périmée par un ancien onglet, sauvegardes séparées et rechargement. Comparer les vrais octets des deux namespaces et les propriétaires. Aucun transfert implicite.
- L'expérience humaine, le comportement sur un téléphone physique et l'intérêt de rejouer restent des critères de playtest ; aucun résultat technique n'est une validation subjective.

Le candidat versionné peut être testé en cloud. Il ne peut être fusionné ou publié qu'après recette et accord spécifique de Fabien.
