# Technique et sauvegardes

- `terrain.ts` détermine les hauteurs, le littoral et les ressources depuis une graine versionnée. La logique de jeu s’exécute à pas fixe, en coordonnées du monde, sans calculer d’avance de temps quand la page est cachée. Le moteur de rendu visualise l’état via Three.js et ne le modifie pas.
- Le rendu interpole le déplacement entre les deux derniers pas de simulation, pour le personnage, son ombre, le canot et le point suivi par la caméra. Les collisions, le temps et la sauvegarde restent à pas fixe. Le rendu recale sans interpolation un changement de rive, un embarquement ou une reprise.
- Les données d'un emplacement enregistrent la graine et sa version, l'état du joueur et du combat, les matériaux, les constructions, le choix de la voile, la cargaison et les ressources prélevées. Le relief et les décors peuvent être régénérés. Le JSON est contrôlé à l'import et à la reprise ; l'export n'est pas un format garanti entre différentes versions du générateur.
- Trois emplacements, avec une sauvegarde précédente si l'enregistrement principal est abîmé. Aucun temps ne s'écoule entre deux sessions. L'effacement des données navigateur efface ces emplacements : exporter avant de changer de navigateur ou d'origine. Copier vers un emplacement libre ne supprime pas l'original.
- Déploiement envisagé via GitHub Pages et chemins relatifs Vite. Exécuter installation, tests et compilation avant de publier, puis jouer sur l'URL effectivement servie. Aucun droit sur un autre dépôt n'est nécessaire.
- Le bac à câble avance au pas fixe sur le vrai stock de la réserve. Le format v3 apparaît à la mise en service : état freiné ou mobile, position, charge en trajet et charge en réception sont contrôlés, avec conservation du stock. Les formats précédents restent lisibles. Recharger ne lance ni ne termine une descente.
- L’archipel compte deux îles à ce stade. Les budgets visuels documentés restent des cibles ; l’émulation Chromium ne mesure pas un vrai smartphone.


## Empreintes physiques du refuge et des palissades

- Les empreintes vivent dans le plan de jeu X/Z, en mètres, sans dépendance au chargement d’un GLB. `solides.ts` accepte des polygones convexes ordonnés ; `frame` convertit les coordonnées par le pivot et l’angle. Les acteurs balaient un disque (naufragé 0,29 m, Fend-Sel 0,31 m) et glissent sur la tangente locale ; un coup ou un regard utilise le segment sans ce rayon.
- Le mur suit le pivot du modèle (longueur de 2,77 m, Z local −0,195 à +0,265 m), y compris ses traverses. Dans `world.ts`, l’angle du mur est le négatif de la rotation Y Three.js, déjà utilisé par le rendu.
- Le refuge utilise quatre formes approchées mesurées sur le maillage bas `RefugeBody` (dos et piliers gauche/droit), en conservant la même empreinte si seuls les rochers de secours sont affichés. L’estampage privilégie les volumes porteurs : la dalle haute `RefugeOverhang`, le gravier bas et les petites saillies irrégulières ne bloquent pas. L’entrée par +Z reste ouverte ; les rayons de chaleur ne changent pas.
- Un acteur restauré à l’intérieur peut ressortir, une position déjà au contact peut s’écarter ; personne n’est téléporté et le format du carnet ne change pas. Les nœuds de ressources, les variantes du décor et les autres meubles ne se déduisent pas automatiquement du rendu : chaque nouveau solide doit fournir sa propre empreinte et vérifier les passages conservés.

Les vestiges ajoutent trois petits volumes séparés, sans fermer l’arche ni couvrir les dalles basses. L’établi et la scierie partagent les mêmes empreintes en rendu Blender et en secours, orientées selon la pose. Cette règle ignore les cimes, cultures, foyers et autres petits décors ; aucun nouveau calcul mesh ou sauvegarde n’est nécessaire.
