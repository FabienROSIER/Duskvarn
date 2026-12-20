# La Patelle de veille · prototype artistique

Gastéropode du Goulet, sans lien de modèle avec le Fend-Sel : coque unique
ardoise-violette, côtes perle et pied vert salin, plus deux petites marques
nacrées asymétriques à l’avant. Aucun effet lumineux ni arme distincte.
Le modèle repose dans le vrai sens du dessin d’intention interne relu
avant Blender (PNG SHA-256 `43e60bef436a107f792aa9b140eb77cac5c94478e241286dc14df21e7f5c50fc`).
La planche n’est pas distribuée ni projetée sur la texture.

## Contrat glTF

Unité mètre, +Z avant, +Y haut, pied à Y=0, échelle neutre 1.
`PatelleRoot → Base, Coque, Levre` ; pivots en espace du personnage :

| Objet | Pivot (X,Y,Z) en mètres | Triangles |
| --- | --- | ---: |
| PatelleRoot | (0,0,0), vide | — |
| Base | (0,0,0), pied continu | 196 |
| Coque | (0 ; 0,27 ; −0,97), charnière arrière | 316 |
| Levre | (0 ; 0,21 ; +0,45), lèvre + deux marques | 228 |

Gabarit en calme (largeur × profondeur × hauteur) : **2,210 × 2,850 × 1,099 m**.
La pose de menace est purement illustrative : Coque en rotation X **−0,49 rad**
(angle négatif en glTF qui relève +Z), Levre X −0,20 rad puis +0,045 m Y.
L'avant de la coque monte en moyenne de 0,980 m sur les sommets avant étudiés ;
la hauteur totale est alors **1,479 m**, +0,380 m par rapport au calme.
En récupération illustrative, Coque Y ×0,72 et −0,038 m en Y ; Levre Y ×0,65
et −0,021 m. Hauteur **0,829 m**, silhouette plus basse que le calme.
Ces poses ne sont pas un animset ou un timing de jeu.

Le sol du seuil nord est convexe. Au vrai relief des graines 42/233/317, en
échelle **0,85**, semelle cachée compacte et inclinaison visuelle donnent sur
les 21 points de contact des écarts au plan ajusté respectifs
−6,5/+5,9 cm ; −6,8/+6,1 cm ; −6,9/+6,2 cm. Le plan proposé est incliné
de 3,1 à 4,7° selon graine et environ 6 cm sous le pivot terrain central.
À l’échelle 1, vérifier le contact de nouveau (±9,6 cm au pire relevé).
La normale et le tassement sont des paramètres de présentation à valider en
jeu, pas une forme de collision ni une autorisation à obstruer le détour.

## Sources et dérivation

740 triangles ; trois primitives ; un matériau opaque (rugosité 0,84,
non émissif) et un JPEG sRGB 512 × 256 partagé. GLB `src/assets/patelle-de-veille.glb` **59 544 octets**,
SHA-256 `bf7b5641acc72207cd0b18f5b388aaf6ee6071bfc1f9c93eeeb1a4a6019b74b3`.
Source native 114 596 octets, SHA-256
`0c9aac4f88304640484e51b81c37c53ee4641ef559c790f0c2e8a9b2fb17177a`.

Depuis ce dossier, avec Pillow, Blender 4.3.2 et Node :

```sh
python3 peindre.py
blender -b -t 2 --python-exit-code 1 -P exporter.py
node --experimental-strip-types verifier-modele.mjs
mkdir -p /tmp/patelle-studio
node --experimental-strip-types sol-studio.mjs > /tmp/patelle-studio/relief-233.json
blender -b PatelleDeVeille.blend -t 3 --python-exit-code 1 -P studio.py -- /tmp/patelle-studio
```

Le studio rouvre le vrai .blend ; les deux vues scénographiques et le
prélèvement du seuil 233 sont des preuves Blender, **pas des captures de
jeu**. Rien ne modifie le moteur, le joueur, le Fend-Sel ou les sauvegardes.
