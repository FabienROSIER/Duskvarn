# Haches plus lisibles à la caméra normale — lot prospectif séparé

Base art/dev future `414e4109f1f2ed6a258739100ba2869849040ac6`. Aucun changement .127, .128, main, code de jeu, moteur, rig, recettes, gameplay ou collision native.

## Audit joueur réel, pas un studio

Le QA indépendant [5cf6e23b70baa6fbca76f9167b66fb395606bf4e](https://github.com/FabienROSIER/Duskvarn/tree/5cf6e23b70baa6fbca76f9167b66fb395606bf4e/docs/preuves/qa-construction-independante-127-24dec) a réellement testé le candidat **ab4afac4534d4607b5eb271489e7220c21d93963** (.127). Les images PNG 40-gap-exit, 41-zoom-base, 62-axe2-clear-default, 63-axe2-normal-plus et 64-axe2-clear-portrait ont été lues intégralement, sans ordinateur personnel. Environ 40 pixels de haut pour le héros en paysage : la hache I/II précédemment dessinée a de réelles différences géométriques, mais le témoin II se lit mal à ce cadrage, petit fer bleu; base et II n'étaient pas dans des conditions A/B égales (angle du héros et météo/lumière différents). Aucune observation indépendante de I, Pic ou Veste par achat dans cette QA.

## Etude native préalable à la nouvelle DA

`native-poses.mjs` exécute **le vrai makeBlenderHero .127 sur le vrai GLB Naufrage** et ses vrais assets, y compris changements de niveau, sans navigateur. Seul le décodage bitmap est stubbé comme dans les tests Node natifs du dépôt. Les 107 échantillons de pose contiennent les matrices natives Grip_R/outil et les sommets skinnés réels (repos, marche, chop/slash et mouvement réduit). Le JSON intermédiaire lourd se régénère localement dans le cloud ; il n'est ni un mesh runtime, ni une sauvegarde utilisateur. Le calcul BVH teste seulement les têtes (le manche est intentionnellement dans la main). [Gabarit ancien](audit-ancien-clearance.log), [gabarit asymétrique](direction.log) : anciennes têtes 0 intersection ; expansion I +15% radial/+20% épaisseur 0 sur ces échantillons ; II +10/+15% symétrique **2 poses de marche avec intersections**, rejeté. II côté radial positif +10%, épaisseur +8%, côté corps inchangé : 0 sur ancien gabarit. Ce sont des explorations géométriques de marge, pas la fabrication d'un modèle ni une preuve de toutes poses.

[Planche prospective originale](planche-prospective.svg) scellée seule **06d1303cf612c9b8f3d833ed611e8f160b8eab68**, avant toute nouvelle modélisation. Elle dessine les trois silhouettes et exemples illustratifs 40px, le contraste volontaire sable/chalk contre jade/ivoire et la limite d'agrandissement. Aucun métal/émission/halo ni changement de grip. Commit source pigments **1a8f7c43f2fe4b00bf4e45e1351f8960ee246eb8** et première source Blender **3efc9a0c958d09bf8fb0eaf29c26a21cd1120397**. Les nouveaux vrais modèles ont ensuite été fabriqués et testés.

## Assets finaux

- Nouveau pack séparé `src/assets/heros-lisibilite.glb`, non chargé actuellement. SHA256 `4290d103d8a65c65ec45aa2715087a2899487dac7b84e2ef320f1c4c47de9e07`, **191344 octets (ancien 193248)**. Base `hache.glb` demeure bit-identique, son contrat ne change pas.
- `HerosLisibilite.blend` SHA256 `8e6be31a385ae6253e5771bf9a647e247791933c928f36cb451c242aeb593bfe`, source séparée et éditable, un atlas original empaqueté. `heros-lisibilite-pigments.png` SHA256 `effbad4b4c8b4982bb4db8eed8d704dd5fcb91cab5e997f3a88cfd6f4ab73596`. Ancienne image 512×128 reprise sans changer un pixel dans la moitié basse du nouvel atlas 512×256 ; UV remappées. Partie haute : vrais aplats/facettes, veinules et marques dessinées. Grain fin invisible à 40px retiré pour budget mobile.
- Deux **nouveaux maillages sculptés** de silex (pas une recoloration de la tête précédente). I : barbe asymétrique chaude et large biseau crème ; II : profil double jade froid avec deux extrémités ivoire. Côté proche du corps non agrandi en II. Poignées, manches, collets et talon issus de l'ancienne vraie source, positions et faces rigoureusement identiques, seuls UV remappés. Pic/Veste géométrie d'origine conservée, positions/UV normalisées des triangles correspondants égales à erreur UV `5.96e−8`, ancien atlas pixel-identique. Nouvelle matière partagée unique, 4 vrais meshes à transformation identité.
- AABB nouvelles à intégrer dans le prochain validateur (l'actuel ne doit PAS être assoupli à l'aveugle ; fichier distinct non intégré) :

| Mesh | triangles | bornes X/Y/Z min → max |
| --- | ---: | --- |
| Hache1 | 278 | (−.086,−.439,−.0896) → (.2342,.468,.2872) |
| Hache2 | 324 | (−.2048,−.439,−.2504) → (.2318,.486,.292) |
| Pic (inchangé) | 232 | (−.3255,−.18,−.154908) → (.4185,.605,.188724) |
| Veste (inchangée) | 1008 | (−.519,1.336067,−.24435) → (.519,1.885039,.361789) |

## Mesures vérifiées et preuve circonscrite

`verifier-clearance.py` réimporte les vraies nouvelles têtes .blend ; BVH triangle/tête-corps sur 107 poses skinnées .127 : **I 0/107, II 0/107 intersections**. [Clearance log](clearance.log), [GLB](verification-glb.log), [poignées](poignees.log).

`projection-natif.py` : 15 poses natives ×8 angles =120 vues par niveau/version, projection 844×390 / pitch .785 rad / verticale 17.388m (fit réel paysage .127), rayons 2×2 sous-échantillons/pixel et corps réel comme occultant. Surface de tête géométrique visible, pas métrique de perception :

| Niveau | Moyenne ancienne px² | Nouvelle | Médiane ancienne→nouvelle | Vues à ≤2px² ancienne→nouvelle |
| --- | ---: | ---: | --- | --- |
| I | 22.81 | 28.78 (+26.2%) | 23→28.25 | 6→3 |
| II | 33.83 | 38.84 (+14.8%) | 32.375→36.625 | 3→2 |

[Journal](projection.log).

`studio-natif.py` utilise les véritables poses natives de repos, même géométrie du corps, UV normalisées et matériau du GLB Naufrage, même transform Grip_R, la vraie hache base puis anciennes et nouvelles I/II. Les 5 colonnes sont **Base intacte / I ancien / I nouveau / II ancien / II nouveau**, angles 0°/90°/180°. [Normal jour](comparatif-normal-jour.png), [normal crépuscule](comparatif-normal-crepuscule.png), [recadrages à 1:1](comparatif-recadrages-x1.png), [recadrages ×3 pour inspection seulement](comparatif-recadrages-x3.png), pas de retouche couleur ; éclairage studio Blender, pas les shaders natifs du jeu. Les véritables pigments et silhouettes nouveaux se distinguent mieux dans les vues contrôlées, surtout le blond I et les deux biseaux pâles du II. Les silhouettes restent forcément petites et parfois occultées selon orientation ; **aucun claim de lisibilité instantanée universelle ou preuve jeu mobile**. À qualifier en vrai jeu avec acquisition au moteur base/I/II, éclairage identique, mêmes modes et gestes, sans zoom d'étude artificiel.

[Comparatif cape base/II au même 40px](comparatif-capes-normal-jour.png), source `studio-capes.py` : vraie surcapée .127 effectivement montée par code natif, avec Veste à droite. Différence modeste de yoke/ourlet à distance ; QA n'a pas testé cet achat en jeu, donc pas de nouvelle sculpture dans ce lot et pas de prétention d'aboutissement. Pic/Veste antérieurs intacts.

## Reproduire dans le cloud

Dossier `art/heros-lisibilite` : `python peindre.py`, `blender -b -t 2 -P construire.py`, `python verifier-glb.py`, `blender -b -t 2 -P verifier-poignees.py`. Pour les tests natifs, préparer une copie exacte du candidat .127 ab4af... avec ses dépendances existantes sur environnement cloud et lancer depuis ce dossier `node --experimental-strip-types native-poses.mjs /chemin/cloud/candidat-127`. Cela produit `native-poses.json` local (~31 MB, pas committé; ne contient que géométrie publique et poses synthétiques). Puis `blender -b -t 2 -P verifier-clearance.py`, `blender -b -t 2 -P projection-natif.py`, `blender -b -t 2 -P studio-natif.py`, `blender -b -t 2 -P studio-capes.py`, `python planche-comparative.py`. Aucune exécution sur PC personnel.
