# .125 — revue indépendante et vraie recette Établi I (LAB)

Source exacte GitHub `4209103b9875941ea6cb42fa87b4a4c91019ebf3`, arbre `c86109e9d80cd4ea3c25649f2ada60f86b135ca0` attesté par checkout cloud de même arbre et ls-remote vérifiée. Parent planche originale préalable `6485c97e16fc15bc4b844ea1784cfbe67a7f7b50`, arbre `54d28137bbf6f97a60776eab8e959107b542e87e` ne modifie que DESIGN/SVG ; SHA dessin `ab43c2db20123118921b94e0fc0ce22244673dae618530ab95f2dd7a8421fc47`. Ancien vrai Blender maintenu en archive, aucun crédit rétroactif de planche non retrouvée.

## Revue indépendante des vrais octets

175080 →168088 octets GLB, SHA ancien `4cd91eccd92d57038b339cb6c80e45c6a8db0630aef07740df8317f2d5c8a07b`, nouveau `591b625ffbddbd1634c01c5aa5d55f2fd845bb0226c03a2edf83fc0d803c4f9d`. Parse direct confirme un seul nœud Workbench identité, AABB identique, une géométrie 1620 triangles, UV multiset exact et seulement 14 slots UV réordonnés ; indices **non** identiques à cause de retriangulation des faces sculptées Blender. Les tuples POSITION/NORMAL/UV de 712 triangles de base/plateau et 120 planches sont bit-identiques, indépendamment des indices. Les 760 tuples triangles ordonnés modifiés incluent sculpture outils et normales/retriangulation ; cette mesure export ne signifie pas 760 triangles source nouveaux. La preuve des sources réouvertes confirme 400/880 sommets sculptés max .12113794 m; contrôle BVH préserve contacts voulus. Vrai pack Établi II/Caillebotis historique intact, aucun fichier TS, collision, prix, recette, carnet, UI ou gameplay modifié. Le nouveau mesh appartient à un véritable atlas ; pas de nouvel objet procédural. Les trois contrôles CPU de re-author attestent vérification GLB, montage solide/ghost mêmes pivots et variantes I/II/I provisoire.

Vues studio anciennes et nouvelles de deux orientations examinées : tête maillet plus claire, manche à bague et ligatures, bobine de chanvre plus lisible, vis d'étau mise en valeur ; table et chevilles conservées. Vraies captures en jeu jour 320 examinées : silhouette du plan et gravure claires, vraie table placée, outils perceptibles mais très petits à distance de jeu ; l'avis de pose recouvre partiellement le plateau inférieur selon caméra. Deuxième vue I/II réelle avant/après achat, outils plus visibles dans le studio de près que dans le jeu de loin. Le test réseau est sur bureau, pas de capture spécifique 844 tool-readability : **pas de claim lisibilité exhaustive sur tous angles, 844 ou téléphone physique**, ni mesure FPS.

## Recette locale cloud 4/4

Build privé exact dist 76 fichiers, manifeste avant/après `c252502abdf662f0bb0c69e32876789d8c5364ed4882f773c648ac2926fa8b7b`. 730/730 natifs et 49 CI du build exact, inventaire 538/177, SHA `6b62de422fbac9331ee77e32612bc806a7ac2f980b928c47253ec152ec645cc0`. Un worker, zéro retry, aucun navigateur parallèle, aucun changement des tests ni source, aucune recompilation. **4/4 en 1,2 min** :

- ✓  1 tests/atelier-niveau2.spec.ts:4:1 › acheter le palier II puis spécialiser trois outils depuis le carnet (24.1s)
- ✓  2 tests/atelier-niveau2.spec.ts:24:1 › un Établi II existant reste utilisable avec le vrai I provisoire puis récupère son modèle (9.0s)
- ✓  3 tests/etabli-browser.spec.ts:18:1 › l’aperçu et le vrai établi partagent la silhouette, puis le pic survit à la reprise tactile (14.4s)
- ✓  4 tests/etabli-browser.spec.ts:46:1 › une panne du GLB protège l’établi existant et le pic reste utilisable après réessai (18.2s)

Vraie silhouette de pose, pic fabriqué puis reprise ; vrais coûts de pose visibles déduits (-5 bois,-2 pierre,-2 fibre), achat palier II et trois outils spécialises, stock final planche11/corde14, vrai I provisoire quand pack II refusé puis retry distinct, panne Établi I interdit action et conserve octets avant vrai réessai. Aucun ENOSPC, cache personnel temporaire nettoyé seulement. Log original SHA256 `c2a68c53431b84712d84bce4e43c8d2373586440bedc7a7e515cf035071b582c`.

Captures originales [Établi I 320](proofs/qa125-etabli-independent/atelier-i-comparatif-320.png) SHA `5a7b3f210373e499e408ac25794f27717093f391cfaa419c3134120c8452db75` et [Établi II 320](proofs/qa125-etabli-independent/atelier-ii-comparatif-320.png) SHA `ce3c3fe533b04d2b4145026829ccc08dd84156f703555be99584b856b4d0b6be` ; deux autres captures placement inspectées, SHA de l'aperçu `034636afacf1dff0fbf8391ef4afce9308eff322c347b559f08871cdbb89cafd`, pose `fe3facec5bd2ce09e1bf18a9ce29c23be45ed2e49c6bf7d81e4d1e84c0ca43c0` (non jointes).

LAB uniquement, hors candidat .123 actuel. Aucun déploiement, PR, fusion ni preuve exhaustive de futur cumul.
