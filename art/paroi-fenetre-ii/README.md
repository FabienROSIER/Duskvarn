# Mur à fenêtre II — laboratoire artistique, volets coulissants

Planche originale V2 approuvée : `9495224c9ed483fbd25aa9d4d45f56dae24ed6a3`, `planche-volets-ii-prospective-v2.svg`. **Art prospectif uniquement, hors .131.** Aucun changement de catalogue, coût, collision native, carnet, rayons de combat, protection ou mission. Coupe-vent réversible visé pour une étude native séparée : ni étanchéité, ni blindage promis.

## Source et livraison

- `MurFenetreII.blend` : 204354 octets, SHA-256 `29a0d2f89ee28d475a2315c179a34cc2a7e19684762715c413b17358a82040e6`.
- `MurFenetreII.glb` : 197032 octets, SHA-256 `03af1baf85afb4ab2de7dd95213224f94428aa1c9884b5af94baa7babda31f9d`.
- Trois véritables objets mesh indépendants : `WindowWallII_Frame` (1352 triangles, 67 groupes éditables), `WindowWallII_ShutterLeft` et `WindowWallII_ShutterRight` (108 triangles et 9 groupes chacun). Total **1568 triangles**. Atlas bois Mur 768×768 projet, UV éditables, texture opaque intégrée/packée. Aucune découpe alpha, aucun objet caché dans la baie, aucune déformation de mesh, pas de runtime génératif.
- Source et GLB sauvegardés en **position ouverte** : nœuds d'identité, axes et origines communs pour le placement historique, aucune mise à l'échelle. Position fermée dans le même repère : X gauche +0,550 m, droite −0,550 m; X est l'axe de glissement, Y haut en jeu et Z vers l'avant. Blender convertit coordonnées en (X,−Z,Y). Les deux courses sont indépendantes; ni animation moteur ni état gameplay fourni.

## Cotes et géométrie réelle

Emprise exacte conservée X[-1,385,+1,385], Y[-0,220,+2,230], Z[-0,195,+0,265] m; deux soles historiques à X−1,266/+1,254, Y−0,220, Z+0,134. Baie ouverte X[-0,500,+0,500], Y[0,860,1,760], toute profondeur réellement vide. Cadre, rails, chevilles de fixation, quatre planches jointives par volet, deux barrettes et poignée physique distinctes.

Volets Y[0,850,1,770], largeur .580, corps épaisseur .035, centres Z+.155 et +.215; ouverts X[-1.100,-.520] et [.520,1.100]; fermés X[-.550,.030] et [-.030,.550]. Recouvrement central .060 m; recouvrement latéral .050 m; intervalle de corps .025 m. Récepteurs réellement mesurés à Z+.130/+ .190, jeu .0075 m. Les rails hors intervalle vertical mobile ne traversent pas l'ouverture.

## Vérification cloud Blender 4.3.2

Exécutions bornées CPUs5–6 / 2 threads. `construire.py` crée le fichier éditable et son export direct. `verifier.py` rouvre réellement la source, inspecte les triangles/UV/identité, puis réimporte le GLB et applique à nouveau les mêmes tests, avec des BVH construits sur chaque maillage réel. Pour **chacune** des deux représentations :
- 303696 couples de boîtes de triangles balayées disjointes (test conservateur continu sur toute course, y compris déplacement indépendant des deux feuilles, pas uniquement des positions échantillonnées);
- 25916 rayons traversants dans le vrai vide ouvert, 38304 rayons opaques fermés, normaux et ±15°, ±30°, ±45°, ±54,55°, depuis les deux côtés, grille de baie et échantillons densifiés au centre/jambages;
- zéro aire de triangle projetée dans la baie ouverte intérieure (tolérance bord 10 µm) et contrôle des deux pieds exacts;
- mesures explicites des plans/recouvrements/intervalles et des deux récepteurs par rayon sur le cadre seul, GLB opaque, UV/atlas et nœuds réels.

`studio.py` réimporte le GLB et déplace réellement les deux objets selon les cotes, rend front/oblique/dos dans les deux états au niveau du sol. Photographies studio **pas des captures en jeu**. Aucun rendu ne transforme l'asset ou ne modifie le fichier source. Cycles 32 échantillons, 2 threads, sans débruitage (build Blender sans OpenImageDenoise).

Ces preuves valident la géométrie opaque pour ces directions de rayons et cette cinématique artistique, pas un bénéfice natif de chaleur/vent ni de combat. Toute intégration devra disposer de son propre contrat d'état, de rendu et de sauvegarde.
