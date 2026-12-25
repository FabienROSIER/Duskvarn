# Cale oubliée / deux services de fin — audit LAB .133, 25 décembre

Base exacte source 26154a32f6e284ff0dfb0a2a23dc3b867f6c7cef, arbre bcd9ea363dd05e28b4974601388480c251771272. Lecture et sondes de moteur local en mémoire, pas de code jeu/assets/sauvegarde/release/Chrome. Mesures de simulation, **pas temps humain ni preuve de rétention**.

## 1. Cale oubliée : récupération des faits, pas une reconstruction

Le [rapport historique](LONGEVITE-22-12.md) parle de deux indices de relief et d'un replat constructible, 583 tests moteur, 10 Chromium, 40 carnets protégés, mais deux essais indépendants qui n'ont pas mené l'enquête à terme et un camp classique dominant. Ce sont des faits historiques, non des résultats frais. Le code/positions/indices originaux n'ont pas été retrouvés. Le rapport de reconstruction [044c8ccd](https://github.com/FabienROSIER/Duskvarn/tree/044c8ccdd3fb77cdb8f2907eb0638ae3bfff2cfa) indique la perte des anciens laboratoires.

Recherche fraîche GitHub : 0 commit « Cale oubliée », « Cale oubliee », « forgotten cove », « replat constructible » ; 0 branch « oubli », « forgotten », « creek », « replat », « longev ». Branches contenant « cale » : deux lots bac/cale .128 de QA, pas le prototype. Les cinq commits de recherche « cale » documentent exclusivement jeu historique : eeabee94 (vue construction), 32f02ffe (pierres du bac), 6f72f6d2 (.77 casier→cale), 36ce4221 (.104 appuis de toile), a757e529 (.101 voie Goulet). Les branches recovery « cove » ne contiennent que des noms recovery connus ; aucun oubli. Cela ne prouve pas l'inexistence de tout objet Git inaccessible. Les vrais tests actuels `cale-contrepoids`, `cale-construction`, `repli-cale` sont **la cale historique**, pas une Cale oubliée. Ne pas republier ou fabriquer de nouveaux indices à l'aveugle.

## 2. Vrai point de départ après la fin de la Cité

Relecture des deux vrais carnets `fours-apres-cite-42.v7.json` / `233` : au Rivage, pas d'excursion, 100PV, joueur sous abri, un bâtiment, aucun nouveau contexte de grande finale. Graine42 montre « De retour · le Goulet noir reste accessible », carte Terrasses de Duskvarn. Graine233 « Camp abrité · feu allumé », carte Ponton de Duskvarn. Les deux cartes relaient Rivage abrité, Goulet sans abri/stock et 4 basaltes, aucun nouvel objectif imposé. La Cité est donc bien une conclusion locale reconnaissable, non la fin globale et non un verrou. La [ligne rouge Dernière Halte](LIGNE-ROUGE-DERNIERE-HALTE.md) exige un vrai service matériel entre deux rives, pas un atlas de collection, une obligation de visite ni un bonus artificiel.

## 3. Témoin spatial, service de grande portée et navigation

Vrais parcours indépendants 42/233 via `auxOuvrages(seed,'halle')` : première aube, départ canot, marche quai→Aiguilles→halle. Deux copies en mémoire du **même** point de départ par graine, vrais essais/fixation du caisson sur chacun des deux appuis. Côte/map/objectifs reflètent chaque choix, aucun matériau consommé par la fixation, structures existantes préservées, source intacte. Site jardin à x=37,z=±13.4 : sol 1.25m terrasses vs 0m ponton.

| Graine | Terrasses : vrai établi puis cape, à l'intérieur | Camp ordinaire sur le vieux chemin : même vrai établi/cape | Écart de coût et service |
|---|---|---|---|
|42|local (37,13.4), 100PV/0 décès|local (−2,.85807), 100PV/0 décès|exact 5 bois/2 pierre/8 fibre sur chacun, même cape|
|233|local (37,−13.4), 100PV/0 décès|local (−2,.72576), 100PV/0 décès|idem|

Financement de fixture **égal, explicite**, vrai pas de marche jusqu'à chaque site, pose payée et deux cordes puis cape native réellement fabriquées, reprise byte-exact. Aucune prétention que le joueur avait récolté ces budgets pendant ce trajet. Camp témoin ordinaire viable (pas preuve qu'il soit le meilleur possible) : il suffit déjà à rendre le même service de fabrication. **Les terrasses ont une valeur spatiale et créative réelle**, pas une capacité de fabrication unique. Un futur lancement de travée autonome reste non prouvé : il faudrait un véritable nouvel usage sur l'eau avec appuis, passe libre, modèle Blender et réception sans action répétée, pas seulement refaire un établi sur une surface spectaculaire.

Autre mesure, même ancien quai du Goulet (retour réellement marché depuis la fin ponton), marche jusqu'à halle contre navigation réelle du canot par nord et accostage au nouveau ponton suivie de marche jusqu'à halle.

| Graine | Marche depuis ancien quai | Canot + ponton + marche | PV / décès |
|---|---:|---:|---|
|42|14.433 s|45.720 s|100/0 sur chacun|
|233|14.733 s|39.480 s|100/0 sur chacun|

Canot réellement amarré au ponton de la Cité dans la sauvegarde exacte (`auPonton:true`). C'est une vraie ouverture navale et un choix d'arrimage, mais **pas un raccourci depuis ce quai**. D'autres origines pourraient rendre l'usage intéressant ; ces temps mesurent des itinéraires guidés donnés, pas optimum nautique ni choix humain. Ne pas retirer le chemin à pied pour créer une obligation.

## 4. Service de récupération d'une pièce entière, témoin déjà existant

Deux vrais parcours post-Cité : 42 terrasses, 233 ponton, marche retour ancien quai puis vrai contrepoids local porté et même base pour A/B. Finance de fixture égale (2 fibres disponibles pour une corde), aucun déplacement forcé. A = portage direct à bras via abri vers levier, installation, filet ; B = corde réellement assemblée, câble monté, contrepoids sanglé, marche séparée vers réception en parallèle, prise du bloc, installation et filet. Tous gestes natifs, deux vrais poissons (un par branche), aucun stock inventé, reprise canonique, 100PV/0 décès.

| Graine | À bras : installation / poisson | Câble : installation / poisson | Transport autonome / marche en parallèle / attente restante |
|---|---:|---:|---:|
|42|12.433 s / 16.633 s|10.533 s / 14.733 s|7.633 / 6.900 / .733 s|
|233|12.600 s / 16.800 s|10.650 s / 14.850 s|7.783 / 7.033 / .750 s|

Câble procure ici 1.90 / 1.95 s de temps simulé en moins jusqu'au poisson contre **1 corde réellement consommée** (=2 fibres), tâche physique simultanée. C'est déjà un choix autonome et utile, non un nouvel intérêt garanti du retour à l'aveugle. Même résultat poisson, portage gratuit reste défendable.

Sonde physique supplémentaire depuis mêmes vrais post-Cité : le contrepoids porté marche jusqu'à la cale, contrôle natif `counterweightCanEmbark` faux; l'action réellement proposée est « Poser ». Act dépose le bloc, puis Rembarquer est réellement possible ; bloc unique demeure au sol au Goulet, sac inchangé, sur 42/233. C'est une vraie limite existante (pas restriction nouvellement inventée), mais le seul usage réel de cette pièce reste le carrelet local, déjà accessible par bras ou câble. Aucun poste de l'autre rive ne lui donne un autre service; transporter des ressources ordinaires par sac et canot est déjà permis. Inventer une obligation de ferry pour cette pièce ou réduire le sac créerait artificiellement le besoin.

## Verdict / reprise

**NO GO aujourd'hui : Cale oubliée, atelier flottant / poste de récupération inter-rives et lancement de grande travée comme nouvelle finale.** Il existe des choix spatiaux/créatifs ou techniques actuels, mais aucun des deux services proposés n'a encore un besoin irréductible et un résultat physique distinct face à camp existant + canot et câble/bras. Pas de nouvelle ressource exclusive, collectible, quête de déplacement ni masque de progression.

Le chantier potentiel demeure : définir d'abord un usage réel d'une pièce entière à l'autre rive et mesurer le meilleur témoin ; définir un appui/portée qui ouvre réellement une activité ou un accès autrement impossible sans bloquer la passe. Si cela n'ajoute qu'une fabrication identique, arrêter. Si un besoin irréductible apparaît, alors panneau prospectif → Blender → autorité native/codec → petite preuve vraie réception, avant toute activation. Aucune proposition de développement de ces objets tant que ces conditions ne sont pas remplies. Correction informationnelle éventuelle (carte/objectif postgame) seulement après confusion observée, pas de quête forcée.

## Reproductibilité

Les deux sondes effectivement exécutées à la base .133 :
```sh
node --experimental-strip-types docs/proofs/postgame-cite-camp-ponton-audit-25dec.mjs
node --experimental-strip-types docs/proofs/postgame-contrepoids-audit-25dec.mjs
```
[Camp/ponton](proofs/postgame-cite-camp-ponton-audit-25dec.mjs) et [contrepoids](proofs/postgame-contrepoids-audit-25dec.mjs) : versions relogées dans docs/proofs des scripts exécutés depuis CWD racine (imports relatifs adaptés uniquement). Exit0, toutes assertions vraies, CPU2, aucun fichier de jeu modifié.

**Rejeu des scripts relogés confirmé exit0**, mêmes résultats numériques. Journal [camp/ponton](proofs/postgame-cite-camp-ponton-audit-25dec.jsonl) SHA256 `0e5e97afd55db76ee67c88779948d3dc84c3ccf00f17f843c45005002156ea24` ; [contrepoids](proofs/postgame-contrepoids-audit-25dec.jsonl) SHA256 `12bbe65e72d624069378badc9ab0c2c2ba40326ce395ab019d3bb3363f666c3c`. Scripts SHA256 `1b2320ce34023e7f92fc10fa766562cfb12d23be3c5aa7b3b97362a1ef481631` et `433090624c0a6898cb1a4e218fc0046796cb8f35922b736950800dc628938f29`.
