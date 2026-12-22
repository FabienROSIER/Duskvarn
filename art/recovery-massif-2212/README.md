# Récupération des actifs Massif — 22/12/2026

Le redémarrage du cloud a perdu les fichiers de laboratoire historiques. Les deux actifs ont été reconstruits à partir des spécifications et des scripts conservés, avec Blender 4.3.2. **Les deux GLB sont octet pour octet identiques aux SHA-256 historiques**, confirmés par contrôle indépendant ; les .blend éditables sont des fichiers nouvellement créés, pas les anciens octets restaurés. Branche de sauvegarde autonome, pas de publication, activation de gameplay ni modification de la stable.

| Fichier | Octets | SHA-256 |
|---|---:|---|
| traineau/Traineau.glb | 133260 | 1cc84151088252a6c1701dfdbc48ed6d37075ae6521a6829de08d634474428fc |
| traineau/Traineau.blend | 121260 | 85084dde5bb03700becd64b337776f022c056c6ab2a68d0ace5fb925b8527f61 |
| abri-alpin/AbriAlpin.glb | 120824 | 914451fe5cb271959fb70c1c29c5173e9ec42056ba49937683c610225e3a5190 |
| abri-alpin/AbriAlpin.blend | 167262 | b434245f9ae79a62665847dd57c5ebe477f04390bde6dead3ab49af86602599e |
| abri-alpin/foyer-islands.json | — | 6f0816dee6b735363f82c50f7ebf1491c92fb0c9c97bb6942cf7e201a1f86052 |

Traîneau : 1 mesh/1 primitive, 1798 triangles, 3358 sommets UV, atlas original 512×256 JPG embarqué. glTF +Y haut +Z avant, pivot centre sol. AABB X ±.360166, Y0… .3565, Z−.53108…+.545334. Contacts lab x±.32/z±.45. 124 triangles ocre proue au-delà de Z=.2485. Pas d'animation ni collider exportés. La pose du héros doit être dédiée à la luge : ancien banc ponctuel avait choisi os pelvis (0,.49,−.18) et marqueurs semelles (±.136,.360,.035), segments sans limite et semelles sur platelage .352 ; bras/vêtements/freinage/chocs/lisibilité mobile en jeu restent à vérifier. Les métadonnées .blend décrivent l'ancienne proposition de calage, pas une pose validée animée.

Abri : réemploi de la toile et UV natifs avec projection thermique rectangulaire exacte. Trois nœuds sans transform implicite, `MassifRoofCloth`252 + `MassifRoofFrame`1120 + `MassifRoofPostUnit`60 triangles; 1612 tris avec quatre instances, 2 matières, deux images natives identiques. Top au centre XZ et niveau sous-face monde (y local0) ; aucune paroi, toutes géométries hautes Y≥0. Quatre douilles (X±1.70, Z±1.24). PostUnit à l'origine au sol, y0…1, rayon<.11, cloner aux quatre points natifs et scale Y par hauteur sous-face−terrain. Ne jamais afficher le patron central. Cloth seule voilable. Rayon graphique du foyer .107 .80985792m, scale base .59 => .477816m ≤ collider .48; la table exacte de 13 îlots du vrai accessor (1194 sommets) permet calage local des pierres sans changement horizontal. Aucun feu/thermique/interaction fictif.

Reconstruction depuis ce dossier dans le repo (Blender local cloud) :
```sh
cd traineau
python atlas.py
blender -b --factory-startup -t 2 --python-exit-code 1 -P construire.py
cd ../abri-alpin
blender -b --factory-startup -t 2 --python-exit-code 1 -P construire.py
cd ..
python verifier.py
```
`verification.log` atteste les SHA et les limites glTF, projection 825/825 points incluant les coins, atlas et textures exactes, 13 îlots foyer natif. Aucun test de jeu ou Chromium dans ce lot.
