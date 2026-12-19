# Le Fend-Sel

Source éditable Blender 4.3.2, 25 os et atlas incorporés. Modèle réalisé après une planche interne composée d’après des scènes réelles de Duskvarn. La planche ne fournit pas les pixels de l’atlas.

Le jeu charge `src/assets/fend-sel.glb` (3 464 triangles, 227 528 octets, un matériau). X positif à gauche anatomique, +Y en haut, +Z devant. Échelle en mètres, origine au sol. En pose fermée : environ 3,03 m en largeur, 1,72 m en hauteur, 2,62 m en profondeur.

- `Anchor → Body, Leg_FL/FR/BL/BR`
- `Body → Plate_Center/L/R, Arm_L/R` ; `Arm → Claw → Jaw, Tip`
- `Leg → Shin → Sole`. Le jeu pose les paires diagonales sur le terrain en fonction du déplacement réel. Sur les ruptures de pente, les cibles restent limitées à la portée des pattes. Le corps se tasse à la fin de l’alerte et amortit la sortie d’une vraie charge, sans déplacer l’origine. En mouvement réduit on garde les poses utiles, sans foulée ni tassement ajouté. Les deux chevrons restent pilotés par la phase de simulation ; ils n’appartiennent pas au modèle.

Pour reconstruire avec Blender 4.3.2, Python, Pillow et NumPy :

```sh
mkdir -p build-cache preuves
export TMPDIR="$PWD/build-cache" TMP="$PWD/build-cache" TEMP="$PWD/build-cache"
export XDG_CACHE_HOME="$PWD/build-cache" XDG_CONFIG_HOME="$PWD/build-cache"
python peindre_atlas.py
blender -b --factory-startup --python-exit-code 20 --python exporter.py -- --full
python verifier.py --full
```
