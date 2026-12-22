# Construction du joueur — variante Mur II et porte Blender

Planche prospective originale créée puis commitée avant modélisation .109. Le Mur I reste strictement le véritable GLB public existant : source Blender et README attestent une planche privée (octets absents), pas de faux retour en arrière. Variante II réellement dérivée de Mur.blend ; les 1654 triangles orientés d'origine sont conservés sans changement de coordonnées, et UV remappées à leur partie de l'atlas (test exact). Deux nouvelles planches de renfort et ligature chanvre, coût natif 2 planches+1 corde inchangé. Pas de métal ajouté, pas confusion avec les ferrures natives de terrain. Nouvelle porte complète en bois, vrais jambages et battant articulable.

GLB avec trois nœuds identités (WallII, DoorPosts, DoorLeaf), une primitive par modèle, un MeshStandardMaterial/1 JPEG partagé. Atlas 1024×1024, pigments d'origine du Mur I dans zone 768×768, huit nouveaux carreaux peints originaux sur la droite (bois, bout de lame, chanvre). Source Blender 4.3.2 éditable, texture PNG source et JPEG web. Aucun asset tiers ni service payant. 

## Contrat natif d'intégration
- Mur I conserver modèle actuel. Mur II uniquement si flag b.braced, à même id, position et yaw root -b.a. WallII au pivot bâtiment, AABB X±1.385/Y−.220..2.230/Z−.195..+.265 identique source. 1714 triangles (+60 au modèle I). Deux ancrages x−1.266/+1.254,z+.134, entraxe 2.600 ; recalcul ferrures/supports natifs inchangé. Les surfaces collision, protection vent/charge, usure et ressources restent purement moteur. Sur un mur renforcé il ne faut pas afficher le modèle I comme s'il incarnait la variante finale si GLB absent; état lisible/retry, pas de faux volume. 
- Porte : DoorPosts pivot bâtiment 0, AABB X±1.385/Y−.22..1.80/Z−.195..+.265, deux seuls jambages dans les rectangles OPEN_DOOR des montants. Pas de linteau, ni obstacle inventé. 40 triangles. DoorLeaf pivot charnière (hinge position native -1.11,0,+.03 relative root), mesh local X+.012..2.152/Y+.085..1.675/Z−.108..+.078 ; 532 triangles. Le mesh s'ajoute à la charnière sans translation supplémentaire (ancien leaf.position y=.88 et x1.08 **ne pas réappliquer**). Fermé hinge.rotation.y=0 ; ouvert +π/2. Le test vérifie chaque sommet fermé/ouvert dans les vrais rectangles : ouvert X−1.218..−1.032, Z−2.122..+.018, couloir central libre. Racines alignées au sol via hauteur native et yaw root -b.a. Pas de clip autonome ni d'animation de balayage intermédiaire qui donnerait une collision trompeuse; tenir le changement natif 0/90°. Pour une animation temporelle future, d'abord faire évoluer la simulation du balayage (hors périmètre).
- Aperçu porte/renfort avec vraie géométrie Blender si modèle chargé, même validation, même matériau preview natif sans texture; pas de faux cône/cube final. Ne changer ni recettes/coûts/stock ni interactions ni gestion de collision.
- Budget lot 2286 triangles, maximum 1714 tris pour un MurII seul; une draw mur, deux draw porte (post+battant). 279212 octets, texture partagée. Pas de matériau par planche. Test format et UV.

## Reproduire et vérifier
Dans ce dossier:
  python peindre.py
  blender -b ../../mur/Mur.blend -t 2 --python-exit-code 1 -P construire.py
  python verifier.py
  blender -b --factory-startup -t 2 -P studio.py

Le test stdlib compare chaque triangle orienté Mur I et UV avant/après, limites exactes mur et porte, tous sommets jambages et battant dans les collisions fermée/ouverte. Studio réimporte le GLB final et le vrai Mur I historique, compare les deux faces mur I/II et porte ouverte/fermée. Ce sont rendus studio, pas captures jeu/smartphone. Le jeu reste inchangé sur main ; l'intégration et tests tactiles devront vérifier visée, porte, blocage réel et reprise de carnet, montée de niveau sur id existant, chargement/absence de modèle et retry, coût et évolution des ressources.

Caillebotis (huit lattes Clay) et distinction visuelle Etabli II restent hors scope de cette tranche.
