# Premier asset Blender : le naufragé

**Objectif.** Remplacer l’apparence procédurale du naufragé par un modèle Blender texturé, sans modifier la simulation. Les nouveaux modèles 3D visuels dédiés au jeu seront produits dans Blender ; l’instanciation, la disposition déterministe et la génération du relief restent des fonctions du moteur. Aucun lien réseau vers un logiciel sur le PC du joueur.

## 1. Production et contrat

**Planche avant tout nouveau modèle.** Partir de captures du jeu en situation réelle. Générer une planche de référence interne (face, profil, dos, silhouette à l’angle du jeu et deux ou trois matières), puis vérifier les proportions, les pièces, les asymétries, l’échelle et la continuité avec la charte. Seulement après, produire le mesh et les textures dans Blender. La planche guide les décisions ; elle n’est ni projetée sur le modèle ni publiée comme résultat de jeu.

- Conserver la cape safran asymétrique comme silhouette ; le manteau pétrole, un sac de toile, des bottes marines et de vraies coutures et usures lisibles complètent la tenue.
- Produire le fichier source Blender, les sources de texture UV et un GLB compact, avec provenance, échelle et instructions d’export. Ne pas lier de ressource distante ni réclamer de clé d’un service de génération.
- Contrôler 2,35 m environ, +Y haut, +Z avant, origine entre les semelles. Un seul corps déformable, au plus deux matériaux et 5 000 triangles ; cible 400 Ko transférés pour l’ensemble modèle/textures. Atlas chromatique original 512–1 024. Inclure au moins les marqueurs de semelles et de prise de la hache.
- Dans le dépôt, garder le modèle économique à charger et les sources éditables, pas les caches ni les rendus intermédiaires.

## 2. Chargement et gestes dans le rendu

- Vérifier le contrat glTF avant l’intégration ; disposer d’un test automatisé qui refuse axes, textures ou squelette invalides plutôt que de laisser un personnage invisible.
- Dans le module de présentation du joueur, charger une fois un GLB local au build, relativement à sa base (incluant GitHub Pages et hors racine). En cas d’échec, garder l’ancien rendu comme secours, sans bloquer la première partie.
- Conserver la position et l’orientation interpolées, la vitesse issue du mouvement mesuré, les appuis alternés et le comportement de la caméra, du jeu, de la hache, du canot et des sauvegardes. Les articulations chargées suivent ces signaux ; pas de mouvement racine.
- Ne pas remplacer le rendu au milieu d’un déplacement par surprise : préférer chargement au titre sinon adoption lorsque le joueur est à l’arrêt. Tester le chemin par défaut et le secours.
- Documenter le circuit Blender source → textures → export relatif → aperçu en jeu pour les prochains assets.

## 3. Validation et publication

- Audit réel sur 320×568 et 844×390 dans Chromium : jour, feu et nuit ; comparer les captures à la référence et mesurer la visibilité de la tête, du sac, des mains et des pieds.
- Jouer marche, arrêt, virage, récolte, frappe, embarquement et pause ; vérifier mouvement réduit, reprise et chargement retardé ou indisponible. Reprendre le protocole 120 Hz contrôlé pour détecter les bonds, sans revendiquer des FPS sur téléphone non testé.
- Ne changer la branche publique qu’après intégration et revue visuelle. Conserver la version actuelle tant que le nouveau modèle n’est pas terminé et validé sur les octets vraiment servis.
