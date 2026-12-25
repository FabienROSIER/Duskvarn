# 0.1.136 — candidat cumulatif, préparation du 25 décembre 2026

**Statut : non publié.** Parent .134 fusionné, commit 3e45c5b70834ea0d7ba2faf5f76fbfd69c655389, arbre 40ae1ab796c65aa7859f4f0d39fa5a6a06cd7fcc. Qualification .134 fraîche #248 : 647/647 navigateur, 1165/1165 natifs et 65/65 CI. Production .134 #249 (run 51820858932) en cours de vérification au moment de la rédaction. L'étape .135 est restée un laboratoire, jamais une version publiée intermédiaire. La .136 regroupe seulement les lots stables qualifiés ; les laboratoires J6 et Massif restent séparés.

## Contenu exact
- L'aube expulse le Fend-Sel périmé sur le vrai tick mondial, même hors Rivage. Une ancienne créature associée à une nuit explicitement antérieure expire au tick après l'aube établie. Les anciennes sauvegardes sont lisibles octet pour octet avant ce tick. Une créature de la même nuit ou sans marqueur explicite n'est pas arbitrairement datée. La cadence et les marqueurs d'apparition existants sont préservés.
- Les ressources indiquent à portée la cible réellement récoltable, renouvelable ou finie, le rendement natif selon l'outil (sans changement de coût ou gain), le temps de repousse en minutes de jeu ou l'obstacle réel. Une ressource finie épuisée est distincte d'un stock en cours d'exploitation. L'indication est contextuelle après l'aube, à pied et au calme ; missions, danger et actions prioritaires gardent la priorité.
- Relais : afficher uniquement les lots déjà payés des deux rives connues, en cours ou mûrs et durée réelle. Le retrait reste local sous les conditions habituelles de portée et capacité. Aucun transfert à distance ni nouvel objectif.
- Porte : pictogrammes originaux d'état ouvert/fermé et d'action, labels accessibles et état Camp fidèle au vrai modèle/état de porte. Aucun changement de cible, action, coût ou collision.
- Comparatifs facultatifs des vrais modèles Blender Mur I/II, Potager, Scierie, Établi. Quatre photos studio existantes, chargées lors de l'ouverture du comparatif, légende explicite : pas une pose ni preuve de disponibilité. Les dépenses restent celles du bouton d'amélioration natif, et un modèle indisponible doit toujours être rechargé avant achat.
- Navigation : conseils Large/Chenal et destination des repères, véritable liberté de contour; aucune modification de la trajectoire native, du gouvernail, des visites ou de la progression. Le trajet conseillé n'est jamais obligatoire.
 
## Qualification reproductible avant le numéro .136
- Fend-Sel et anciens marqueurs : vrais aller-retours aux graines 42/233, vraie traversée d'aube, cadence suivante, six fixtures synthétiques historiquement produites par l'ancien moteur (aucune sauvegarde personnelle), exactitude des bytes et cas négatifs. 13 nouveaux tests natifs.
- Ressources : 14 nouveaux tests natifs, puis 4 vrais tests mobiles ciblés (320/844, rendement amélioré, stock fini, potager prioritaire, attente et construction bloquante), passage en deux exécutions 3+1 sur le même dist après correction de l'oracle d'un refuge hors rayon de chargement natif. Pas de changement du runtime ni du seuil à cette correction de test.
- Cumul des lots suivants : source prospective 20f2f1e1faf96f81b6424ccc2135effadbb86588, arbre local de qualification avant numéro .136 ; 1211/1211 natifs, 65/65 CI de contrat, TypeScript/build, inventaire 664/213. Quinze scénarios réels ciblés sur le même build, 13 nouveaux plus deux historiques maritimes, en huit exécutions avec worker unique, aucun échec, retry ni skip.
  - Porte 2/2, vrais états ouverts/fermés sur Blender, touch/clavier, Camp, sauvegarde, stock.
  - Relais 2/2, vrai travail lancé/timer et lot mûr, volet Atlas facultatif, 44px et hit, sauvegardes primaire/secours intactes, masque en mer.
  - Mur 3/3, photos/studio/lazy, vraie panne et réessai modèle, achat exact, légendes et texte dans vrai scroll paysage.
  - Potager/Scierie et Établi 4/4, vrais achats séparés après panne puis réessai, quantités/prix/état II et comparatifs lisibles sur 320×480 et 844×390.
  - Navigation 2/2, vraie sortie de l'itinéraire conseillé puis retour au quai, pas de découverte ou déblocage forcé. Deux anciens tours maritimes Goulet42 tactiles et Rivage233 avec reprise et clavier également verts.
  
Les images de référence sont les photos déjà présentes dans le dépôt ; les 49 GLB restent byte-identiques. Les mesures de lisibilité ont été faites sous Chromium émulé sur 320×480 et 844×390, pas sur tous les appareils physiques. Les captures et journaux de qualification d'origine sont conservés séparément, pas intégrés dans le candidat. Ces recettes ciblées ne constituent pas une qualification de 664/664 scénarios navigateur ni une mesure de longévité.

## Conditions de publication
Vérifier la publication indépendante de .134, puis gate intégral de .136, revue et fusion autorisées, recette de production et vérification de son véritable artefact, manifeste HTTP et smokes publics. Aucun de ces derniers jalons n'est annoncé accompli dans ce document.

## Vérification fraîche de la préparation .136 sur le parent fusionné
- 1211/1211 tests natifs, aucun échec, ignoré, annulé ou todo ; 65/65 tests CI de contrat (33 pilot +24 promote +8 planner) ; TypeScript et build frais réussis.
- Inventaire : 664 scénarios, 213 fichiers ; les 647 identités historiques .134 et leurs métadonnées (projet, fichier, titre, ligne/colonne) sont toutes conservées ; 17 ajouts exactement. L'inventaire est strictement identique à celui de l'union locale qui a passé les 15 parcours ciblés.
- Build : 90 fichiers, 89/90 octet pour octet identiques au dist de cette union. Seul le marqueur visible dans index.html passe de v0.1.135 à v0.1.136. Les 49 GLB et quatre JPEG studio sont inchangés, tout comme le code runtime et les tests de l'union. Aucun nouveau test Chromium n'a été exécuté pour ce seul changement de numéro.
 
Le gate intégral sur la version .136 et la vérification de production sont toujours requis. Les preuves de laboratoire non destinées au dépôt restent séparées.
