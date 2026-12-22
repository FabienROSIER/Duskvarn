# Cité — quatre objets de gameplay, modèle original post-planche

Planche-cite.svg a été enregistrée et commitée avant génération. Source Blender éditable, atlas pigment original 512×256 PNG + JPEG embarqué. Pas de service payant ni asset tiers. Le GLB réunit quatre nœuds originaires sans transformation ; une primitive par nœud, une matière et une image partagées.

Contrat renderer (coordonnées glTF +Y haut / +Z avant) :
- CiteCaisson pivot historique centré (flotte, ponton, terrasses selon siteCite). AABB X ±3.885, Y −.42…+.415, Z ±1.21. Niveau des planches .35, donc 1.275 quand fixé au ponton y=.925. Même rotation y=π/2 pour terrasses. Ne pas ajouter gouvernail, garde-corps ni escalier.
- CiteAnneauAppui pivot au centre de l'ancien anneau (site.appuis.ponton.x,2.175,9.52×sign). Socle inclus, ne pas conserver l'ancienne boîte du socle. AABB X±.53 Y−.86…+.53 Z±.205. Vrai anneau creux ; pas de remplissage.
- CiteMuretAppui pivot au niveau du pied (42,1.31,9.52×sign), dimensions originales ±.52 / Y0… .895 / Z±.23. Supprimer les anciennes quatre boîtes du muret lors de l'intégration, garder appui natif.
- CiteTreuilAppui pivot pied (34,1.25,9.31×sign), ±.43 Y0… .79 Z±.345. Tambour/enclenchement peint et manivelle visible, aucune animation ni action supplémentaire. Remplace deux blocs historiques seulement.

`python peindre.py` → `blender -b --factory-startup -t 2 -P construire.py` → `python verifier.py` → `blender -b --factory-startup -t 2 -P studio.py`. Le script de vérification contrôle pivots sans transforms, empreintes réelles, UV, primitives, nombre de triangles, atlas embarqué, ouverture non bouchée et hauteur du caisson. Le studio importe le vrai GLB et place les modèles côte à côte, non dans le jeu. Les images ne constituent pas une preuve mobile. Voir verification.log.

Pas d'intégration ni changement du moteur dans cette branche artistique. Prochaine étape sur branche distincte : charger/valider source unique et partager matériaux, cacher ancien runtime lorsque GLB disponible ; une absence ou erreur doit montrer un message et ne pas afficher de faux modèle de secours final. Garder les autres maillages Cité encore procéduraux explicitement listés. Tests vrais états et captures jeu avant toute éventuelle publication.
