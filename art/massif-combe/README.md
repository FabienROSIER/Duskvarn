# Combe alpine — vrai lot Blender prospectif

**Laboratoire, aucun runtime ni publication.** Planche originale `planche-combe.svg` créée avant la modélisation, commit distant ca518224c0568d6d54154475615cf499d9d5b650 sur `dot/da-massif-combe`, base moteur frein f8b235c7e6745bfb39f8778f6af77775892613ac. Modélisation après validation noyau combe 3/3 ciblés et typecheck par intégrateur moteur, empreintes et états figés. La validation globale et l'intégration UX restent des opérations séparées.

## Audit et intention

Rivage possède un pin maritime Blender (trunk/crown/stump, `art/rivage`) et des récoltes Blender UV (logs/rocks/reeds, `art/ressources-rivage`). Ce ne sont pas des arbres de combe ni des gisements enneigés; le relief et rochers géologiques du Massif existant restent terrain et obstacles natifs, non récoltables. Aucun halo, faucille ni coup de peinture artificiel ne transforme un décor en ressource. Le pin exploitable est haut, tronc apparent naturel clair, branches déjetées, cime de pin vert/neige contrastée. Le rampant permanent est **nettement bas**, silhouette sombre compacte, tronc couvert et sans marque de coupe. Le gisement est distinct par ses plans de roche gris-bleu et ses cassures naturelles. La fibre en touffe a des tiges ocre et épis lin, contrastant avec neige. Pas de promesse de quantité par silhouette/hauteur : stocks, rendement et outil restent natifs.

## Sources et enveloppes

`CombeAlpine.blend`, Blender 4.3.2 éditable, atlas texture emballé. `peindre.py` produit le PNG source et JPEG web 512×512 peint, sans image externe. `CombeAlpine.glb` 166624 octets, SHA256 **72b4e9848fe4017c8b8e29308d1da20a9e44cf04478780e034f7b851dc762610**, 6 nœuds, pivots identité, un matériau et un JPEG, 1898 triangles exportés. Budget scène : 2 pins + pin rampant + pierre + fibre au max **2340 tris / 5 objets** (pin partagé/instances) ; pas de skin/animation ni matériau émissif. Souches et cailloux épuisés remplacent les objets actifs, pas additionnés.

| Nœud glTF | Tris | Contrat d'enveloppe (m, +Y haut, XZ horizontal) |
|---|---:|---|
| PinAlpin | 672 | H3.20, cime radius1.535 (≤1.65), base racines R.595 (collider natif .64), sous-sol jusqu'à -.2221 |
| PinRampant | 420 | H1.30, cime R.720, racines R.573 (collider .64 permanent), base -.235 |
| SoucheAlpine | 98 | Y−.142…+.099, R.509, collision nulle après récolte |
| GisementAlpin | 180 | Y−.16…+1.10, R1.077 (collider natif1.15), blocs joints |
| GisementEpuise | 132 | Y−.075…+.096, R.674, collision nulle |
| FibreAlpine | 396 | H.447, R.270, sous-sol -.0584, jamais solide ; épuisement disparition |

Les empreintes 3D suivent les volumes de collision native sans prétendre une sphère/cercle exact par triangle; les houppiers dépassent les racines hautes, volontairement non solides. Sous-sols rabattus et racines apparentes, pas de décalage d'altitude ou terrain fictif lorsque les objets sont montés dans le jeu.

## Contrat natif proposé à l'intégrateur

`combeGeometry(f)`/ `combeNodes(s)` réels du moteur: centre legacy local(-48,49), bifurqué(-50,51) ; seed42 monde(122,−236),233(126,−236),317(124,−234). Offsets: pin1(-3,0) capacité6, pin2(+3,0) capacité5; gisement(-2,+3) pierre5, fibre(+2,+3) capacité3, déco(0,−3) sans nœud récoltable. Pour chaque objet `position=(p.x,baseSite.height(p),p.z)` exactement ; yaw déterministe décoratif éventuel (deux pins peuvent avoir 0 et .8 rad, pas de changement de collision circulaire), pas scale dynamique arbitraire. Le décor est toujours `PinRampant`, aucun Agir/action/stock; axe sol +Y, pas de collider du GLB. Les deux pins ont le même modèle actif; tant que left>0 la silhouette est intacte, aucun désaccord collider partiel. Quand left==0 pin → SoucheAlpine ; pierre → GisementEpuise ; fibre invisible. La repousse des objets actifs est uniquement après état natif (1800/2700/900s, distance joueurs/ouvrages), jamais timer visuel ou clic. Monter uniquement si la combe est réellement activée dans la session native. Ne pas créer de mesh pour un nœud non actif. Pour les gisements épuisés et souches, volumes bas non solides ne doivent pas être annoncés comme ressources exploitables. Ne pas afficher de forme procédurale finale sous panne ; statut réel et stratégie de réessai, pas vrai/faux noeud confondus. Partager l'atlas et une géométrie par nœud Blender, conserver ou libérer proprement selon la vie de scène.

## Preuves

`verifier.py` vérifie pivots, UV, enveloppes radiales et hauteurs, racines vs collider .64, états épuisés≤.1 et coût mobile. `sites.mjs` échantillonne les terrains natifs 42,317,233 du checkpoint f8b235c et les offsets confirmés; pas de terrain modifié. `studio.py` réimporte le vrai GLB; rendu galerie des six variantes et terrain réel échantillonné des graines42/317, pas de vrai runtime, pas de preuve téléphone. Exécuter `python peindre.py`, `blender -b -t 2 --python-exit-code 1 --python construire.py`, `node --experimental-strip-types sites.mjs`, `python verifier.py`, `blender -b -t 2 --python-exit-code 1 --python studio.py`.

Futur QA : vraies récoltes et épuisements/reprises à 42 et317, décor Agir gris, lisibilité active vs épuisée sous neige/320×480/844×390, retour/repousse après activité native, volumes en contact réel sur pentes, chargement tardif et absence sans fallback, pas de claim téléphone physique.
