# Potager du naufragé

Ce lot comprend les éléments éditables du bac et des deux cultures déjà jouables. Il ne contient pas la scierie ni de nouveaux systèmes. Les silhouettes suivent la planche interne ; le gabarit et les états suivent les usages de `src/render.ts` et les recettes de `src/world.ts`. Les pigments ont été créés localement, sans pixels de référence ni ressource tierce.

Le même atlas JPEG de 768 × 384 px est inclus dans le Blender et le GLB. Les quatre nœuds ont une transformation identité, un matériau partagé et une primitive par mesh. Les pièces peuvent être travaillées par groupes de sommets dans Blender.

- `Bed` : à l’origine du bâtiment, permanent. Le bac fait environ 2,18 × 1,54 m, coins compris, et ses piquets culminent à 0,56 m.
- `GrowFlax` : uniquement pour la recette `lin` ; tiges fines et fleurs mauves.
- `GrowBerries` : uniquement pour `fruit` ; feuilles larges et lobées, visibles avant que les baies mûrissent.
- `RipeBerries` : couche complémentaire, pour `fruit` et `remaining === 0` seulement.

Les deux maillages de pousse s’enracinent en Y local glTF autour de zéro : leur hauteur de pose est +0,31 m dans le runtime. Les échelles Y suivent 0,12 à 1 selon le batch. La couche mûre se place à +0,31 m, échelle Y 1. Le bac ne change jamais d’échelle. Le GLB réunit des variantes que le jeu instancie séparément ; les afficher simultanément au même niveau est incorrect.

## Régénération et contrôle

Depuis une copie du dossier, avec Blender 4.3.2, Python, Pillow et NumPy :

```sh
mkdir -p cache preuves
export TMPDIR="$PWD/cache" BLENDER_USER_CONFIG="$PWD/cache/blender-config"
python3 peindre.py
blender -b -t 3 --python-exit-code 1 -P exporter.py
python3 verifier.py
blender -b Potager.blend -t 4 --python-exit-code 1 -P studio.py
```

`preuves/contrat.json` contient le SHA-256, l’enveloppe, les octets et les triangles exportés. Les états validés en structure sont le bac vide (640 tris), le lin (1 196 tris), la pousse de baies (1 306 tris) et le plant mature (1 486 tris). Les rendus montrent le fichier Blender réouvert et mis en position selon le contrat, pas une capture en jeu.

Le fichier livré au navigateur est `../../src/assets/potager.glb` (205 644 octets, SHA-256 `1bd9e9a9f1b07ef17a62d9365f0dda8d053aeb10f21945137d04d6548d69a6cd`). La planche interne n’est pas incluse.
