# Addendum J6 · Pose active : scène libre avant confirmation

Complément demandé après revue de [design e79871d0](https://github.com/FabienROSIER/Duskvarn/tree/e79871d0b5630f207c946e4a44cc671542c56e08). Catalogue et Camp peuvent occuper davantage de place s'ils sont fermables; **pas le mode visée**. Les six planches de base restent valides pour catalogue/devis détaillé/Camp, cette proposition les supplante pour la pose active. Aucun runtime, CSS, State, prix, modèle ou activation de J6.

## Références réelles, pas de capture J6

Photos authentiques de l'ancienne QA .130 (source locale déjà produite par ses propres recettes), copiées sans retouche et empreintes conservées :
- [J3 portrait 320×480](reference-130-j3-320x480.png), source dossier duskvarn-130-cumul-24dec/.130-cumul-browser-results/construction-j3-ui-J3-actu-5ac07--reload-and-removal-320×480/j3-ghost-real.png, SHA256 da78e5e0fde0c92ea1e79a20942bb02690e576021262e947e5e2442a92a7cfba.
- [J2 paysage 844×390](reference-130-j2-844x390.png), source dossier duskvarn-130-cumul-24dec/.130-cumul-browser-results/construction-j2-browser-J2-51c87-p-ascent-and-reload-844×390/j2-ghost.png, SHA256 476ae34c3e095142f23d0cd10d44f5b6d1ca635513654135190e6ab6294f13ab.

Les planches SVG **intègrent la photo source exacte comme calque inchangé**, à gauche référence, à droite superposition de contrôles vectoriels prospectifs. Les vrais héros et ghost **J2/J3 historiques** au centre sont les seuls visibles dans ces captures: aucune simulation d'un ghost J6 ni de ce qui était masqué par l'ancien panneau. La bande hachurée de comparaison est l'ancien panneau occlus **à rendre à la scène lors du futur vrai rendu**, pas un panneau à faire afficher ni une texture de remplacement. Elle ne recouvre aucune scène historiquement visible. Aucun ajout de géométrie dans les images, aucun navigateur lancé. Le coût affiché est l'exemple P1a v1 synthétique plat G=2 D18 bois/4 pierre/2 planches/1 corde, **pas déduit du sac visible dans la capture historique**.

- [07 portrait SVG](07-pose-active-portrait.svg) · [PNG](07-pose-active-portrait.png) : référence, visée compacte, détail repliable.
- [08 paysage SVG](08-pose-active-paysage.svg) · [PNG](08-pose-active-paysage.png) : référence et visée compacte, contrôle caméra existant.

## Cible portrait 320×480 : conserver scène réelle / joystick

Coordonnées **de proposition dessinée uniquement**, non mesurées sur le futur J6. Seule observation historique: ancien panneau J3 visible x94–312 y245–472 (environ 218×227), joystick x8–92 y388–472, HUD/Pause haut préservés et vrai héros/ghost visibles dans la scène au-dessus.

| Zone proposée | Rectangle px / contrat |
|---|---|
| Panneau actif compact | x96–312, y316–472, 216×156 px ; environ 71px de hauteur ancienne à rendre à la scène, jamais une texture/maquette sous le panneau. Région caméra et vraie scène restent interactives hors panneau. |
| En-tête | membre + mode (Dalle D · Fixe), nouvelle ref/ID, action Détails x236–308 y320–364 (72×44), état aria-expanded et aria-controls; icône sélectionnée existante dans mise en œuvre. |
| Devis | Ligne Sac puis Atelier, hors scroll, requis/disponible et manque natif, non ambigu avant action. Si montants débordent, wrap lisible + agrandir le petit scroll intermédiaire, ne jamais tronquer coût obligatoire ni rétrécir le texte/CTA. Le mode actif et la facture native restent affichés. |
| Commandes de pose | Fermer x100–166, Pivoter x170–236, Poser ici x240–308, y423–467 (66–68×44). Annulation explicite, pas de clic à travers panneau. Poser ici réellement désactivé et pointillés/raison si devis invalide, pas de masque tap transparent. |
| Joystick/mouvement | Zone historique gauche x8–92 réservée ; ne pas empiéter avec un footer 320px pleine largeur. Pivoter = rotation **plan**, pas caméra ; garder rotation/orbite/touch native de scène et HUD Pause existants. Input détail ne détourne pas mouvement/caméra hors de sa propre zone. |

**Détails** repliables ouverts à la demande: panneau x96–312 y246–472, scroll borné x100–308 y296–368; aucune commande posée sur le héros/ghost central. Coûts et CTA restent hors scroll (y382/397 puis statut y412); Réduire 72×44. Le petit scroll contient mode nouveau *Fixe* et *Pied de volée* deux cibles 98×44, aide courte **« Fixe : centre sec » / « Pied : seuil B sec (sans réserve) »**, puis périmètre L et Changer de plan si applicable (défilement). Son ouverture n'impose pas un plan fantôme; fermeture restaure focus Détails. La référence payée ne permet plus de changer mode/G/pose. Sélection ou mutation de mode annule le ticket/devis précédent, calcule vrai G puis vrai devis avant toute confirmation. Sur un mobile à font/zoom plus grand, la liste est la seule zone extensible/scrollable, retour compact immédiatement accessible; si le coût obligatoire ne tient pas, ne pas proposer Poser, ouvrir détail lisible **puis rétablir visée avec coût complet**, jamais payer depuis un écran masqué.

## Cible paysage 844×390

Ancien panneau J2 observé x566–835 y137–381, joystick/caméra en bas à gauche et héros/ghost J2 réels centre. Proposition panneau x566–835 y218–381, 269×163; zone ancienne y137–218 à rendre à scène. Détails 78×44, Fermer/Pivoter/Poser 83–84×44 en bas y331–375, sac/atelier visibles hors scroll. Joystick, deux flèches caméra historiques et Pause non recouverts. Réutiliser le pocket dynamique measureBuilder, --builder-pocket-top, --builder-measured-height pour notices/HUD réels ; si autre contenu mesure plus haut, laisser scroll detail plutôt que couvrir acteurs ou cibles. Aucune promesse de FPS, visibilité fantôme J6 ou hit-test réel sur cette proposition.

## Porte d'intégration (à faire ensuite)

Garder les contrôles .132 (#build-compact-bar, options scroll, #rotate, #place, #cancel-build, measureBuilder, joystick et input camera existants), et état détaillé séparé du catalogue complet (catalogue « Changer de plan » reste explicitement fermable, pas la pose en cours). Réutiliser l'autorité native pour facture/stock/pose, vrais assets montés exact owner/pose/variant avant paid CAS. Sur 320×480 et 844×390 réels (PC aussi), mesures relatives de DOM **sans fixture de rects** : rects disjoints joystick/panneau/CTA/Pause/caméra, boutons ≥44, cinq hitpoints par bouton, textes/coûts complets, ouverture/fermeture scroll sans invalidation silencieuse, vrai ghost J6 + héros non masqués à plusieurs poses/caméras, mouvement joystick et pivot/opérations actifs, refus sans paiement si modèle/quote absent, annuler avant placement. Notice longue doit entrer dans son espace mesuré sans recouvrir ghost/héros/CTA, et focus clavier/touch explicite. Les bandes hachurées disparaissent entièrement dans l'application finale. Capture réelle et contrôle hit-tests requis : aucune de ces prétentions n'est déclarée prouvée par les planches.

Reproduction : python3 planches-active.py puis Inkscape export PNG, CPU cloud seulement; [empreintes](SHA256SUMS).
