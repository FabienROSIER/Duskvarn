# Découvrir le défilé sans obligation — tranche après 0.1.105

## Raison
Deux explorations à l’aveugle de la 0.1.105 candidate (même vrai carnet d’arrivée du Goulet, graine 42, tactile Chromium 320×480) ont enchaîné pêche, retour au feu, soin, fabrication de la hache et caisse du treuil. Le défilé oriental et les nouveaux ouvrages n’ont pas été trouvés. Cela ne démontre ni une impasse terrain ni une durée de vie humaine. L'indice est un gain potentiel de lisibilité, pas une nouvelle quête.

## Mesure et contrat
Base publique c65e1060307badb1724a0c527f65aaa3f201511a. Au moteur, départ réel, première nuit, vraie aube, embarquement et accostage, marche au carrelet cassé ; depuis ce point retour près de la cale puis passage par le bas vers le poste du pont de service sur 42 et 233, sans hache, stèle, pêche ni basalte, à 100 PV. La réserve et le défilé ne sont pas des directions cardinales opposées : la réserve est en hauteur dans le Goulet, le défilé continue plus loin vers l’est. La voie n'est pas nouvelle.

- Le texte existant, au levier cassé et bloc initial, différencie la réserve haute et le défilé bas. Agir reste gris et aucune flèche / découverte n’est ajoutée. Ni déplacement, ni coût, ni prémisse de quête : un joueur peut partir en mer ou parler au lieu de son choix.
- Au Rivage, le volet plié Relais des deux rives de l’Atlas peut noter ce passage dans la seule ligne Goulet si réserve connue/entamée ou carrelet installé. Rien avant découverte ou en mer, aucun nouveau repère, et une lecture ne change pas le carnet. Le texte reste factuel, même après avoir exploré.
- Le bloc posé ailleurs et les gestes de portage/pose/relevage conservent leurs instructions. Le danger et le froid restent prioritaires.

## Recette 22/12
- `node --experimental-strip-types --test tests/indice-defile.test.ts` : RED 6/6 sur absence de l’indice/folio, GREEN 6/6 ; `npm test` 498/498, `npm run build` vert. Tests moteur à travers la vraie aube et les gestes, et carnets v5 véritables après retour de la pêche.
- `npm run e2e -- --workers=1 tests/indice-defile.spec.ts` : 4/4 Chromium tactile émulé, 320×480 et 844×390. Pas de recouvrement d’Agir, pas de marque, carte pliée, byte principal/secours inchangé et accès au canot. Captures relues. Téléphone physique non testé.
- Revue indépendante : 46/46 tests ciblés, bloc déplacé/retour au levier/reprise octet exacte sur 42/233. Danger et froid restent prioritaires au niveau code ; cas froid imposé à 33 dans un carnet d’essai, Chromium 320×480 : message Froid en premier, Agir gris, aucun recouvrement, capture relue (1/1). Ceci est un essai d’interface, pas une expédition naturelle.
- Recette voisine : 28/28 Chromium sur carrières, carrelet, folio, cale, Aiguilles et Cité, exit 0. Cocher la recette technique, pas un gain de durée. Exploration neutre ci-dessous : texte vu mais aucune découverte de Cité.

## Garde-fous pour la suite
Ne pas ajouter d’objectif forcé ou de GPS, ne pas annoncer une destination avant sa découverte. L’état connu ressort des données déjà présentes : pas de nouvelle version du carnet. Mesurer un geste vraiment atteint plutôt que des minutes de marche. Axe distinct : concevoir des activités qui ouvrent de vraies options après la fin et changent la première partie, sans compter la simple relocalisation d’un départ déjà viable.

### Troisième exploration indépendante, 22/12 vers 05 h 21–27
Même carnet d'arrivée de la graine 42, en tactile Chromium 320×480, UI seule, aucun accès aux sources, environ 6 minutes de session, sans audio. L'explorateur a choisi de remonter la réserve, transporter quatre pierres avec le bac, puis découvrir le carrelet. Il a lu exactement « Carrelet cassé · bloc taillé : réserve haute. Défilé bas vers l’est. », transporté le bloc à bras faute de corde, posé, manqué deux relevages, capturé au troisième. Il a voulu retourner au Rivage pour construire un foyer et se soigner. L'idée de scierie a été écartée par manque de bois et de fibres. L'indice était lisible, mais le joueur n'a pas choisi le défilé bas et n'a pas ouvert le volet Relais replié. **Pas de preuve que l'indice à lui seul mène à la Cité**, ni échec de liberté (ses choix répondent à ses besoins). La seconde sortie de ce test n'a pas pu être menée à partir du même carnet : le contexte Chromium a été fermé sans exporter le carnet final. Ne pas substituer une sauvegarde reconstruite.

Friction nouvelle réellement observée : retour par Large, bateau proche du rivage à environ 9 m du mouillage, 0 m/s, orientation avant/arrière difficile à lire, cap vers quai. Une manœuvre de recul/détour et ralentissement ont permis d'accoster, mais température descendue jusqu'à 31 et PV restés à 86. Une autre tranche de diagnostic compare la butée réelle à un trajet guidé direct, sans confondre une erreur de maniement et un cap qui traverserait la côte.
