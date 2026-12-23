# Halle, toits noyés et jardins de la Cité — art Blender prospectif

**Branche artistique sans runtime ni production.** Planche originale `planche-halle.svg` commitée AVANT Blender sur `dot/da-public-halle` **e758a68e1af118a697fc155fa939ad7e5374fa99**. Base .109 durable ba24d753c20a7ab84649ff0fce8499e9deca2991 ; audit du candidat .111 local 32feeec (fichiers `src/cite-scene.ts`, `src/cite.ts`, `src/shoal.ts` SHA256 octet à octet identiques sur les deux bases). Caisson, anneau, muret actif, treuil et lanterne déjà authentiques Blender : **pas remodélisés ni modifiés**. Le relief et les plateformes natives Cité restent terrain moteur.

## Audit précis et trois familles

1. Halle : huit boîtes runtime passives. Deux piliers, linteau, cap, fragments autour de la halle. L'ancien pied A à (32.15,7.15) bas1.20 flottait réellement de 0.085…0.949 m au-dessus du terrain natif (mesuré). D'autres fragments bas1.22/1.195/1.185 flottaient partiellement. **Prolonger les fondations jusqu'au point minimum natif −.04**, dans les XZ historiques, garder dessus, passage, appuis et décor passif, pas de nouveau collider. Portique lisible (calcaire usé, contraste sobre contre bronze actif), ouverture existante. Les anciens piliers n'ont pas de collider propre, ne pas introduire de faux chemin imposé ou signaux d'interaction.
2. Toits : quatre occurrences de géométrie runtime toiture + cheminée. Vrai toit ardoise/cheminée Blender aux anciennes dimensions, décor de ville noyée, aucune interaction.
3. Jardin drainé : ancien gros cube décoratif de terrasse (8.65×7.2×1.25) et bordures, doublant la géométrie du relief. Retirer le cube visuel, **terrain natif inchangé**. Inlay de sol nu à bordure affleurante exactement dans la zone constructible `JARDINS` [33.8,40.25,12.25,15.2], aucune plante, station ou collider apparent, pas de faux plancher.

## Géométrie vérifiée

`HalleCite.blend`, Blender 4.3.2 éditable, atlas emballé. `textures/halle-pigments.png` source peinte, JPEG 512×512 web original, sans image externe. `HalleCite.glb` 160436 octets, SHA256 **9dc64cd9cb713fea45596c7b11b0cce9fbd74478d567f870b47c644eed374f4d**. 4 nœuds, 4 primitives, un matériau partagé, un JPEG, aucune animation. **1800 triangles exportés**, max1472 noyé (4 toits instanciés + Halle 2 meshes) ou1652 drainé ; pas additionner jardin et toits quand état exclusif.

| Nœud | triangles | Contrat export Three.js +Y haut, pivots identité |
|---|---:|---|
| HallePortique | 320 | AABB (−.425,.21,−1.435)…(.425,3.32,1.445) ; pivot scène local (32.15,0,8.28×sign), miroir Z |
| HalleFragments | 560 | AABB (.075,.256,−3.145)…(11.03,2.015,9.35), même pivot et miroir |
| CiteToitNoye | 148 | AABB (−.9,−.55,−.67)…(.9,.975,.67), origine ancienne exacte |
| CiteJardinInlay | 772 | AABB (−3.225,.004,−1.475)…(3.225,.028,1.475) ; pivot (37.025,1.25,13.725×sign), miroir Z |

`contacts.mjs`: 17×17 points sous 6 anciennes empreintes pour 512 graines, variation inter-graines = 0 (sign appliqué), vraie hauteur terrain min/max ci-dessous ; jardin 17×17 sur 512 graines à **Y1.25** partout quand terrasses. Pivots, empreintes XZ et maxima des boîtes d'origine stricts, la seule extension verticale vers bas est l'assise réelle. `verifier.py` vérifie chaque vertex dans l'union des empreintes/hauteurs convenues, base sous le terrain min et aucun socle jardin hors zone.

| Element | terrain min…max | ancien bas | nouveau bas | dessus conservé |
|---|---|---:|---:|---:|
| pilier A | .250552…1.114961 | 1.20 | .210 | 3.00 |
| pilier B | 1.161704…1.25 | 1.20 | 1.121 | 3.00 |
| fragment Est | 1.25…1.25 | 1.25 | 1.210 | 1.55 |
| seuil Ouest | .296655…1.212136 | 1.22 | .256 | 1.40 |
| fragment Nord | .772197…1.227738 | 1.195 | .732 | 1.525 |
| pilastre Nord | .883517…1.237736 | 1.185 | .843 | 2.015 |

Linteau bas2.82, haut3.26, cap jusqu'à3.32; piliers anciens z espace central ouvert 1.66m, pas de faux ajout de mur/cloison. Pierre côté pente volontairement partiellement enterrée ; aucune extension de collision.

## Future greffe, sans régression de la Cité

Le groupe Cité existe au repère local de la shoal. Placer les deux Halle au pivot commun (32.15,0,8.28×sign) avec `scale.z=sign` (miroir visuel, Three gère la face), aucune interaction. Toits : **mêmes quatre transformations que cite-scene.ts**, 3 instances aux (34.8,−.25,14.2×sign), (36.3,−.25,15.77×sign), (38.8,−.25,15.66×sign), yaw π/4 pour tous; quatrième au (45.45,.25,−6.4) **non miroir**, yaw .53, scale(1.46,.63,1.17). Ne pas déplacer lumière/canot/chemin ou les appuis réels. Jardin : visible uniquement quand `s.cite?.ouvrage==='terrasses'` (état fixe), retirer les anciens lots jardin y compris leur faux socle ; placer vrai inlay à Y1.25, XZ exact, le terrain natif seul est marchable/constructible. Y +.004…+.028 élimine le chevauchement de plan avec terrain sans effet physique. Aucun gisement, plante, arbre ou mobilier fictif. Aucun fallback procédural **final** si GLB absent/invalide, statut/réessai honnête ; géométrie et atlas partagés, libération propre.

### Défaut visuel historique trouvé : cheminée qui traverse le caisson flottant

Le studio du vrai GLB montre le **toit #0** (x34.8,z14.2×sign,y−.25) émerger à travers l'ancien caisson flottant au pivot (37.7,.05,13.55×sign). Ancienne cheminée BoxGeometry .28×.65×.3 centrée (.54,.65,0) et yaw π/4, donc sommet monde .725m au-dessus du plateau du caisson (.05+.415=.465m). Le centre XZ de cheminée (35.182,13.818 seed pair / −14.582 seed impair) est bien dans empreinte du caisson ±3.885 X/±1.21 Z. Ce petit bloc peut être perçu comme un phare sans utilité (hypothèse, pas certitude du signalement). `chevauchements.mjs` mesure les vertices du **nouveau GLB même ancienne enveloppe** réellement au-dessus du caisson et à l'intérieur XZ : flottant #0 = 68 sommets (42/118) ou51 (317), autres toits =0 ; essais ponton/terrasses et fixes ponton/terrasses =0 pour tous. Pour l'intégration : masque **visuel uniquement** de l'instance passive #0 si caisson Blender réellement monté, état flottant `!fixed&&!etape` et recouvrement réel (seuil). Retour/essais : ne masquer aucun toit passif hors recouvrement, terrasses fixes cachent tous comme natif. Aucun déplacement de toits, appuis ou stock ni changement Cité/mécanique/collision. Ne pas traiter une vraie lanterne comme ce toit. `halle-42-noye.jpg` montre le défaut à transformation exacte ; `halle-42-noye-masque.jpg` montre le **résultat proposé en studio**, pas une preuve de correction runtime. Futur RED→GREEN 42/118/317, états flottant/essai/ponton/terrasses après reprise, vérification que les 3 autres toits restent présents et aucun signal d'interaction perdu. Comparer captures identiques 320/844.

## Preuves et reproductibilité

`contacts.json/log` résumé 512 graines ; `terrain.json.gz` échantillons exacts des surfaces 42 et317, y compris les deux états. `studio.py` réimporte le vrai GLB de ce lot et le vrai GLB `../cite/CiteOuvrage.glb` antérieur, rend ouvert/noyé/terrasses sur terrain natif ; galerie du portique sur **morceau de terrain natif 42** translaté seulement pour présentation, toit et inlay isolés sur plan témoin. Les images studio ne sont ni rendu shader eau du jeu ni preuve de toucher/mobile physique. Vérifier `python peindre.py`, `node --experimental-strip-types contacts.mjs`, `blender -b -t 2 --python-exit-code 1 --python construire.py`, `python verifier.py`, `node chevauchements.mjs`, `blender -b -t 2 --python-exit-code 1 --python studio.py`.

Futur QA : vraies voies corniche/toits, tablier et halle, choix et reprise natives, ancien carnet, jardin réellement constructible seulement sur zone native, pieds réels (42/317/118), HUD et entrée 320/844, aucun faux collider, aucune annonce de publication depuis cette branche. 
