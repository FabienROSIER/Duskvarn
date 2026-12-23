# Massif M3 DA — FrontSide, preuve réelle et libération Chrome

Candidat `8c71f8f3cef5bc0d1d8a0792a821a0bb8fd6e487`: 819/819 CPU, typecheck 0. Une seule itération de la matière temporaire après le RED artistique sur `ea79de7cda25241abed06c15f0ed3606d8df874f`. Les deux recettes app sont **4/4 exactes chacune**, 817 blobs indépendants attestés avant et après chaque cas, quatre angles 0/90/180/270 par seed 42/317 en portrait 320×480 et paysage 844×390. Carnets préparés byte-identiques entre parent baseline, terrain opaque, voile DoubleSide et FrontSide (tous quatre). Aucun setter de pose, aucun changement météo, action de reprise par carte /, caméra par boutons, sauvegarde normale et relecture, même couvert, même pose, zéro décès et stock/camp inchangés. Réduction de mouvement constante (pluie native et éclairage validés, particules désactivées par préférence). Aucun FPS. Chrome libéré après cette série, pas d'autre essai.

## Critère visuel

En paysage 844×390, le naufragé retrouve un torse et ses jambes identifiables aux angles 90/180/270, y compris nuit humide 317, en conservant le mur visible (pierres translucides au seul endroit où la paroi se trouve devant lui, autres murs opaques). Ouverture 0° reste opaque/lisible. Ne pas confondre ce gain avec une lumière nouvelle. La capture portrait montre encore la partie supérieure de l'avatar à travers le mur, mais **un autre obstacle UI demeure** (ci-dessous).

Mesure indicative objective du masque chaud du héros baseline dans le rectangle central 844×390 x395:449,y130:224 (critères couleur documentés sur `matrix.json`, pas segmentation sémantique ni FPS):

| Seed | Angle | masque baseline | opaque | voile DoubleSide | FrontSide |
|---|---:|---:|---:|---:|---:|
|317|0°|339|339|339|339|
|317|90°|257|90|92|166|
|317|180°|298|36|42|152|
|317|270°|291|109|111|178|
|42|0°|411|409|409|409|
|42|90°|315|75|86|178|
|42|180°|297|52|56|165|
|42|270°|326|76|93|232|

Les pixels chauds et la moyenne rouge remontent sur chaque angle occultant. L'image montre le corps, et le mur demeure perceptible; la couleur de nuit reste volontairement sombre. Le 0° inchangé entre candidats prouve que les vrais murs non-intervenants ne sont pas voilés. Les tests CPU vérifient le matériau opaque exact et le rayon effectif (y compris stables deux frames), la vraie collision et géométrie ne changent pas.

## Résidu UI portrait : proposition future seulement

Sur la vue 320×480 le toast crème « Copie Massif reprise. Originaux séparés. » occupe environ x8–217/y231–271, devant le torse/bas du personnage et en partie le refuge; le hint est immédiatement dessous. Ce comportement est déjà présent au baseline. L'écran portrait ne peut donc pas être qualifié de parfait par cette DA. Cause CSS indépendante du voile: `index.html` `.messages > #notice[role=status]` et `#hint` empilés en bas; `src/hud.css` @media max-width589/min-height451 fixe `.messages` à `bottom: calc(var(--edge-bottom) + 153px)` et `right: calc(var(--edge-right) + 95px)`, donc le notice remonte dans le centre joueur. `feedbackDuration` dans `src/feedback-window.ts` garantit **9–18 s** pour lecture confortable; maintenir la durée prescrite par Fabien.

Proposition future strictement responsive, non codée ici : pour `.massif-excursion` portrait uniquement, placer le seul `#notice` dans une zone de lecture réservée sous le HUD haut (HUD base ~135 px sur 320×480, notice largeur utile ~304, hauteur 1–2 lignes), en dehors de la zone centrale du personnage et des boutons d'action/caméra; laisser `#hint` et vrais contrôles dans leur zone basse. Pour textes longs, préserver texte complet et `role=status` / aria-live/atomic, disposer une zone de hauteur mesurée ou accès lisible sans masquer le centre, sans raccourcir la lecture, ni réduire la cible tactile ou ajouter une autre notification. Vérifier chevauchements à 320×480, 360×640, 844×390, cas de texte long, alerte critique, pause, retour jeu et construction; pas de changement de minuterie ni contenu, aucun blocage du joystick et des actions. Ce lot ne retouche pas cette UI.

## Preuves

`docs/proofs/m3-da-refuge-front/`: deux journaux exacts, `matrix.json` données pixellaires, manifest des 32 PNG originaux et 8 paires exactes compressées, quatre planches comparatives et six PNG originaux représentatifs (dont DoubleSide rejeté et résidu portrait). Les autres PNG originaux sont conservés localement. Conserve le verdict du terrain 42 trop uniforme sans preuve d'attraction; aucune retouche supplémentaire ni modèle. Candidat LAB uniquement, aucune publication ou promotion automatique.
