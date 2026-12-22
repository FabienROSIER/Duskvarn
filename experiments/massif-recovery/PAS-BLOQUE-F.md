# Massif labo : le conseil de passage survit au relâchement

Base reprise F : GitHub `3ef8800b`, arbre `e04e2d4a494b8cdff71331da248cfefb185b0180`. L'essai F montre des commandes répétées sans progrès près du camp. Ses images sont prises après relâchement et 250 ms ; elles ne permettent pas de conclure que l'ancien conseil n'apparaissait jamais pendant le geste. Le code confirme qu'un premier pas sans commande annulait immédiatement le conseil. Cela ne prouve ni mauvais collider ni cause précise du blocage de F.

Règle conservée : même direction soutenue pendant 400 ms sans déplacement natif mesurable. Après relâchement, « Passage bloqué · essaie un autre angle » reste affiché 1,9 s de jeu au maximum. Une progression réelle, même très faible, ou un nouveau cap supprime immédiatement le reliquat. Les contrôles se réinitialisent au changement de contexte (pause/carte, action réussie, mer, traîneau, préparation et mort) ; l'angle réellement animé désarme l'observateur. Le texte ne crée aucune action ni aucun état jaune pour Agir. Aucun moteur, collider, géométrie, GLB, prix, carnet ou trace F modifié.

Preuve déterministe : construction réellement payée par la transaction Massif (abri + foyer, prix contrôlé) sur le replat ouest 42. Le montant est praticable avant pose et non après. La marche native atteint le montant puis ne progresse plus ; aucun message au 23e pas immobile, visible au 24e, reste sur 113 pas relâchés, expire au 114e (1,9 s à 60 Hz). Le joueur avance en sens libre et le signal disparaît dès le premier pas. Sur l'ancien observateur, le cas échoue au tout premier pas relâché (16,7 ms). Pas de revendication sur la cause particulière du blocage de F.

La recette navigateur existante arbre/occlusion 320 et 844 vérifie désormais également l'image 250 ms après relâchement et le retour à la marche, avant son contrôle inchangé des repères cartographiques. Chromium à exécuter sur créneau réservé : aucune capture navigateur n'est revendiquée ici.

Qualification locale sans navigateur : 763/763 natifs, dont 8/8 sur la lisibilité ; typecheck et build verts ; deux parcours ciblés listés.
