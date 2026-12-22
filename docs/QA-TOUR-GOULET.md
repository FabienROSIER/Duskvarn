# Tour du Goulet Noir — correction de l'ancienne limite maritime
Base 428bb435 (candidat .106, indépendante de Dent). Signalement : impossible de faire
le tour de l'île en canot. Reproduction exacte sur .105 c65e1060 et .106 :
42 : moteur arrêté x=156.1901117317, z=-36.6432081473, vitesse=0.
233 : x=154.7137433613, z=-29.5013700618, vitesse=0.
Les deux positions sont dans l'eau, au nord du relief. Le mur invisible
est la limite x du corridor à 156.191 / 154.714, alors que le relief oriental
atteint x=198.75 sur les deux graines (échantillonnage .25 m).

La carte de navigation moteur réelle possède désormais la même extension à l'est
que le ponton achevé de la Cité, x=209, dès le premier départ. Elle n'altère ni le
relief, ni coque, ni courant, ni commandes, ni définition de carte des Cloches, ni
déclenchement manuel des excursions. La carte historique de référence reste
inchangée pour calculer les routes, les anciens quais et reconnaître les poses
hors ancienne limite. L'atlas s'élargit uniquement si nécessaire au marqueur.
La limite du Rivage à l'ouest reste un sujet distinct (ancienne carte coupe aussi
cette île, nécessite audit du rendu et des traversées aux Cloches).

## Sauvegarde
Les anciennes positions sérialisent à l'identique. La nouvelle bande, auparavant
invalide sans ponton Cité, porte le jeton obligatoire coastal-nav.v1 (enveloppe v6
de capacité, reprise transparente dans les enveloppes v7/v8/v9 des Cloches).
Aucun jeton superflu à terre/dans ancienne bande ; pas de nouvelle pose acceptée
sans jeton. L'ancien lecteur .105 et .106 refusent véritablement les exports
v6 et v9 dans la bande ; .106 ne sélectionne ni ne réécrit les deux copies (ordre
principal/secours inverse testé). 38 exports version 1–9 relus et réécrits à
l'identique du lecteur .106. La Cité possède déjà x=209, sans jeton nouveau.
Ne pas supprimer ce jeton en raccordant des évolutions ultérieures de l'enveloppe.

## Vérification
- RED 2/2 : routes réelles arrêtées sur mur invisible, reprises auparavant impossibles.
- GREEN : départ réel, tour nord→est→sud→ouest, reprise exacte en mer à chaque
  waypoint, marqueur atlas dans cadre, retour réel au quai de Goulet sur 42/233.
  Aucun déclenchement excursion. Export v9 avec vraie forge+craie préservées,
  passage sur l'autre rive et vérification qu'une commande pleine vers la côte
  orientale laisse le bateau arrêté sur eau avant le relief.
- npm test : suite moteur complète (554 tests verts). Typecheck/build, aucun Chromium.
- Aucune publication ou modification de la branche stable dans cette tranche.
