# J6 — DA prospective D/L + caps + P28 (LAB, avant Blender)

**Proposition visuelle originale à valider par l'orchestrateur. Aucun modèle, aucun fichier Blender, aucun GLB, aucune modification de moteur ni mise en production.** Base exacte P0c `fd77ae8f7e0519b905e21b759c0bffdfd67ec823`, contrat modulaire (70/70 géométrie pure approuvée). Référence technique originale `9fcf6ad5c715e60176cdd8650f780aa5d62eaa81` ; elle reste intacte. Source des cotes : `construction-mezzanine-autonomous.ts`, `construction-mezzanine-assembly.ts`, `construction-foundation-stack.ts` et constantes `J6/J6Wide` à ce commit. Les rendus sont des dessins vectoriels 2D originaux (et non du jeu, ni Blender). La révision de mise en page `f027b67b4f24de7aa93545001131728b107a404e` est antérieure à toute fabrication.

![DA des pièces closes et du raccord futur](planche-da-01-etats.png)

![Cotes, empreintes, caps et catalogue P28](planche-da-02-dimensions.png)

Sources SVG éditables : [états](planche-da-01-etats.svg), [dimensions](planche-da-02-dimensions.svg). Les aperçus PNG ont été exportés et contrôlés visuellement dans Inkscape cloud, CPU4 uniquement. La silhouette à côté de D est une **échelle 2D indicative** du gabarit analytique hauteur 2,732 m ; pas d'avatar, d'animation, de nouvelle collision ni d'asset produit. Les modules B/H sont une illustration future des volumes connus pour expliquer le raccord, **hors fabrication de ce lot**.

## DA de fabrication proposée

Charpente stylisée Duskvarn : bois de frêne patiné, lattes alignées, rives sombres, montants bois poissé teal, ferrures sobres à l'intérieur des enveloppes, base schiste et joints en chanvre. Cohérence atlas/palette J2/J3 véritable, pas de nouvelle texture procédurale runtime. Cap ambré lisible à la caméra : main courante et montant de même profil que garde-corps fixe, accent de pigment/chanvre discret, sans halo ni ajout hors volume. Éviter une différence de niveau, une fausse trappe ou une porte fictive. Vue de dessus : joints de lattes par contraste de pigment et faces affleurantes, **aucun jour créé** ; pas de déplacement de sommets, scale ou clipping dans le moteur.

Nomenclature proposée pour Blender : deux corps complets `J6_D_Dalle`, `J6_L_Palier` (ce dernier comporte les deux véritables pièces de dalle jointives et leurs garde-corps fixes), et **trois meshes de cap réellement distincts** `J6_D_CapAvant`, `J6_L_CapBas`, `J6_L_CapHaut`. Chaque cap est un objet autonome (même profil nominal, implantation différente) que le futur runtime monte uniquement si le volume natif correspondant existe. Les huit variantes P28 en assets rigides séparés, pas de scale. Proposition de pivot D/L/caps = même référence X/Z `(0,0)`, Y=G, coordonnées locales pré-bakées en mètres (ou équivalent convenu avant fabrication avec le moteur) ; modules P28 centrés X/Z=0, pivot face basse Y0, face haute Y=longueur. Import glTF Y-up sans transforms surprises. G jamais inscrit comme hauteur absolue d'un monde dans le mesh. Aucune règle d'économie, de prix ou de code n'est prescrite par ces noms.

Budget indicatif avant fabrication (non mesuré) : D fixe ≤1100 tris, L fixe ≤1400, cap ≤100 chacun, base/coiffe P28 ≤96 chacune, segment P28 ≤64 chacun ; D+L avec 8 piles maximales de 8 pièces, environ ≤7408 tris. Regrouper le matériau partagé et faire instancier les modules rigides dans le moteur seulement lorsqu'il sera autorisé ; ne pas transformer une simple mesure géométrique en promesse de performance/mobile. D et L isolés sont volontairement plus hauts que le J2 initial ; les silhouettes doivent être comparées en caméra réelle ultérieurement.

## Cotes exactes D / L

Repère X/Z local, Y vertical absolu = G + hauteur ci-dessous ; mètres. D dalle **3,60×3,00**, Y[2,97;3,15], 4 centres P28 X±1,50 Z±1,20. L est **un membre** composé de deux slabs non chevauchants : bas X[-2,57;-0,36] Z[-7,82;-5,42] (2,21×2,40), haut X[-0,36;1,85] Z[-7,82;-5,02] (2,21×2,80), Y[1,32;1,50]. P28 bas X=-2,33 Z=-7,58/-5,66 ; haut X=1,61 Z=-7,58/-5,26. Contiguité exacte X=-.36 sans rail dans le portail transversal Z[-7,72;-5,52] (clair 2,20). Ressaut 0,40 m, rail de notch réel. Cotes de garde-corps extraites de P0c ci-dessous, rien à élargir pour les formes :

| Volume réel | X min,max | Z min,max | Y rel. |
|---|---|---|---|
| deck-left | -1.80,-1.70 | -1.50,1.50 | 3.15–4.11 |
| deck-right | 1.70,1.80 | -1.50,1.50 | 3.15–4.11 |
| deck-front-left | -1.70,-.25 | -1.50,-1.40 | 3.15–4.11 |
| deck-front-right | 1.55,1.70 | -1.50,-1.40 | 3.15–4.11 |
| deck-back | -1.70,1.70 | 1.40,1.50 | 3.15–4.11 |
| **deck-front-cap** | -.25,1.55 | -1.50,-1.40 | 3.15–4.11 |
| landing-left | -2.57,-2.47 | -7.72,-5.42 | 1.50–2.46 |
| landing-right | 1.75,1.85 | -7.72,-5.02 | 1.50–2.46 |
| landing-back | -2.57,1.85 | -7.82,-7.72 | 1.50–2.46 |
| landing-low-front | -.47,-.36 | -5.52,-5.42 | 1.50–2.46 |
| landing-low-outside-front | -2.47,-2.27 | -5.52,-5.42 | 1.50–2.46 |
| landing-high-front | -.36,-.25 | -5.12,-5.02 | 1.50–2.46 |
| landing-high-outside-front | 1.55,1.75 | -5.12,-5.02 | 1.50–2.46 |
| landing-notch-rail | -.36,-.26 | -5.42,-5.12 | 1.50–2.46 |
| **landing-low-cap** | -2.27,-.47 | -5.52,-5.42 | 1.50–2.46 |
| **landing-high-cap** | -.25,1.55 | -5.12,-5.02 | 1.50–2.46 |

Profil garde-corps proposé à l'intérieur de chaque rectangle : montants/wide-rail .10 nominal, haut Y+.87→+.96, lisse médiane .39→.46 ; ajuster les bouts étroits (.11/.15/.20) uniquement vers l'intérieur. Aucun retour ou appendice dans le clair. Contacts verticaux exacts (pas de surfaces de marche coplanaires en chevauchement). Chaque cap 1,80×.10×.96, joint visuel à son voisin fixe ; la fermeture rétablie doit retrouver exactement son AABB, pas une version décalée.

## P28 — huit pièces auteur, 64 assemblages natifs

Volume X/Z ±.14 autour du centre de chaque pile. Face plane de contact Y basse et haute ; base longueur .06, coiffe .04, segments uniques .05/.10/.20/.40/.80/1.60 en ordre décroissant. Catalogue natif 64 longueurs .10 à 3.25 par .05. Les variantes quantifiées sont `P28:base:6`, `P28:segment:5`, `:10`, `:20`, `:40`, `:80`, `:160`, `P28:head:4`. Proposer noms Blender `P28_Base_006`, `P28_Segment_005/010/020/040/080/160`, `P28_Coiffe_004`; associer explicitement les IDs avant intégration, pas 64 meshes ni une hauteur libre. Base `terrain-anchor → joint:P28`, segments `joint:P28 → joint:P28`, coiffe `joint:P28 → bearing:P28`. Métal/chanvre doivent rester dans les 0,28 m; chaque longueur fabriquée telle quelle; ancrage discret .02–.09 uniquement via choix natif de longueur. Pas de faux pied ni semelle plus large. 

Exemple plat synthétique G=3, reproductible ci-dessous : pour D socket rel.2,97, longueur3,05 = .06+1.60+.80+.40+.10+.05+.04, tip rel.-.08. Pour L socket1,32, longueur1,40 = .06+.80+.40+.10+.04, tip rel.-.08. Quatre stacks par membre. La longueur des vraies poses dépend du terrain immuable et du datum ; ne jamais remplacer par cet exemple plat.

## Caps et futurs raccords B/H

8 états structurels légaux P0c, tous autres refusés : ∅ aucun cap ; D cap D ; L caps L-bas/L-haut ; DL les trois ; LB L-haut ; DLB D + L-haut ; DLH L-bas ; DLBH aucun. B acheté ⇒ seulement cap L-bas absent, H acheté valide avec D+L ⇒ **deux caps D/front L/high absents simultanément** ; si démontage autorisé, caps rétablis à l'ancienne position exacte, pas de frame externe/étage ouvert inventé. D/L seuls fermés et autonomes structurellement, **non accessibles depuis le sol** sans véritable liaison ; sous D passage rez certifié, sous L bloqué, périmètre L choisi gauche ou droite au niveau du sol (ni objet ni zone visuelle). Le haut H seul sans B n'est pas une entrée publique. L'ancienne réserve monolithe C ne devient pas une boîte visible : les trajectoires annotées sont uniquement indicatives, aucune géométrie ni réserve pour un membre absent. B/H ne sont **pas** des pièces à livrer ici.

Assises futures B10 / L-bas : frontière Z=-5,42, recouvrement X2,00/Y.10, B10 Y[G+1,40;1,50] et L[G+1,32;1,50]. H11 / D : Z=-1,50, X2,00/Y.10, H11 Y[G+3,05;3,15] et D[G+2,97;3,15]. Interface L-haut/H1 à Z=-5,02 : **portail/dépendance seulement**, H1 dessous G+1,55 > L top G+1,50. Pas de contremarche .05 ajoutée ni appui invisible. 

## Future preuve auteur obligatoire (non exécutée)

Après GO explicite, Blender véritable source .blend, UV/material/pigment source éditables, noms/pivots et AABB exacts, GLB non déformé ; raycasts sur tous joints de lattes, inter-dalles, caps et ouvertures, faces portantes et joints P28 pour chaque longueur, 64 assemblages de catalogue vérifiés sans scale, pas de saillie dans les trajectoires natives. D fermé/L fermé, L ouvert selon un seul port, U futur avec caps absents uniquement quand valide ; absence de mesh de membres non acquis. Rendus studio et captures à caméra isométrique, vraie visibilité des rails/caps, taille corps analytique2,732/rayon.29. Vérifier centre ±.9 clair des futures volées, marge réelle déjà étudiée (silhouette hache II .81805, pas d'IK présumé). Terrain et sauvegardes ne seront prouvés que dans un autre lot. Aucun nouveau modèle ici.

## Extraction de cotes réellement exécutée

`verifier-cotes.mjs` importe uniquement les six TS publics de **fd77ae8** dans un dossier isolé, compose un datum plat synthétique, appelle les primitives natives et produit [verification-cotes.log](verification-cotes.log). Les empreintes, caps, 8 états légaux/8 refusés et deux hauteurs de piles plates ont effectivement été vérifiés, PASS. Ce contrôle est une extraction géométrique de planche, pas un nouveau cycle de tests gameplay/qualification. Reproduire sur checkout exact P0c avec `node --experimental-strip-types art/j6-fondations-mezzanine/da-dl/verifier-cotes.mjs /path/to/exact/src`. Reproduire PNG depuis SVG avec Inkscape, pas de Blender nécessaire. 

| Fichier | SHA256 |
|---|---|
| planche-da-01-etats.svg | 866bc3d234a5149c9763ecc85bf4007cb9bd1d615ccfe5041402f5e513f7edb4 |
| planche-da-02-dimensions.svg | bb0bbbecb6a0d0283ebd308b8de3c55115ecd2e21d30e637ebb10a60907ed03e |
| planche-da-01-etats.png | 08a3e35a48ff130d723a3e499618fbeb43922d2937812b0d8af1613bb09ab784 |
| planche-da-02-dimensions.png | f2b759911f7d0dd278a651567980e8b796f32a6b2745b7134ebc6c5a2772c2ef |
| verifier-cotes.mjs | f627fc6f7c33d4cd1856b08961592dbe91d41634c9f7d6f1e4a1171b09a2c2c5 |
| verification-cotes.log | 4204bb1bd35eee2ebb581fdb90d88fd699bdc2db639ee4498611541286cf5b42 |

Les TS exacts utilisés (lecture seule) : `foundation-stack` 295d769b9d7f77c90b9d6cb522160844f831c6756e4e3c47db9f0e8130ed1388 ; `mezzanine-assembly` 2fa9acd69e9e5ce5f2c2d73950797f6c1b1923e6fc066f7cc63869193f001458 ; `mezzanine-autonomous` 58bf2f1134f6fabe2da1f59d95e43f32c85e1cee5e9583be781a2d8ef5d93ebf ; `mezzanine-terrain` 3412e6cc6a737e8ad985e1ff8f581e67eb0b512fc9567a28bbf74b701c8152c4 ; `mezzanine-u-wide` af109474912d2749432d95f114d1003ab182715654f62068e9ba5f4d929c9a8e ; `mezzanine` 06368cd41cf377e35bc07fd0507b5e51513e12feea237a8aa453e8b98812b347. Aucun de ces fichiers modifié ou copié sur la branche art.
