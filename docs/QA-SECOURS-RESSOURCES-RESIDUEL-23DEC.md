# Optimisation transfert Rivage résiduel, laboratoire

Parent a131d9ab (arbre 39c306b). Le GLB complet d'origine reste intact dans le dépôt et source officielle. `bake-rivage-resources.py` crée un GLB réseau résiduel en retirant uniquement les onze objets dont les accessors exacts sont déjà embarqués dans le module synchrone. Les 22 autres nœuds, positions/quaternions/scales, positions/normales/couleurs/index sont comparés via GLTFLoader : RED réseau duplique encore, GREEN 22/22 maillages exacts, zéro des onze présents. Aucun changement du module synchrone, aucune création de géométrie, aucun mesh/atlas modifié. Le loader cible `rivage-restant-<hash>.glb`, compatible avec glob historique `rivage-*.glb` ; les autres GLB ne changent pas. Les mêmes objets attendent/échouent comme avant, les onze ressources demeurent visibles même si les deux transports sont bloqués. Aucun changement monde, stock/carnet ou gameplay.

Mesures cloud (octets des fichiers, gzip -c par fichier, **pas** mesure HTTP GitHub, ni RAM/GPU mobile) :

| Fichier | parent bcfb8361 brut / gzip | premier lot a131d9ab brut / gzip | résiduel brut / gzip |
|---|---:|---:|---:|
| index JS | 1 016 295 / 294 748 | 1 284 668 / 412 974 | 1 284 668 / 412 973 |
| GLB Rivage réseau | 1 183 520 / 328 167 | identique | 972 008 / 225 182 |
| **Total deux fichiers** | 2 199 815 / 622 915 | 2 468 188 / 741 141 | 2 256 676 / 638 155 |

Bilan -211 512 octets GLB, total +56 861 brut/+15 240 gzip vs base, et -102 986 gzip vs première tranche. La charge JS initiale reste +118 225 gzip ; compilation Vite avertit déjà gros chunk. La source GLB non référencée n'est plus dupliquée dans dist ; les 11 données JS restent chargées synchrones avec leurs buffers typés, le temps de parsing, débit et mémoire RAM/GPU téléphone ne sont pas prouvés. Ne pas modifier le découpage/CI sans qualification distincte. Prévoir recette mobile avec débit lent ou transport bloqué et captures réelles, en particulier lisibilité cimes, récolte et retry du GLB enrichi.

630/630 natifs, typecheck/build verts, inventaire 482/166 inchangé vs premier lot. E2E double refus déjà préparé, aucun Chromium exécuté, aucune publication.
