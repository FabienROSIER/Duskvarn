# Pierre de chauffe — LAB106 prospectif uniquement

## Provenance et DA

Base moteur LAB105 bf4377cc arbre f8954b25 ; branche documentaire 5748f224. Planche SVG originale inspectée, scellée seule au commit e8e74d2b23cb16857fb32c74af6b2cce0a0165e1 avant toute modélisation. SHA256 4be36e9d73bba38931b9581134ee4ab478c0bc72197edceb0168a35aa6130063. Modèle éditable sous Blender 4.3.2 (192310 octets, atlas emballé). Lentille ferrugineuse mate 45 triangles au contact de la face réelle de GisementAlpin, galet 54 triangles (14 × 9 × 6 cm). GLB 74680 octets, SHA256 8d003c8297e7aeb41e7af9e01d477dd41992b8580c701f1af0b45dec39bf3e18 ; atlas 256px original SHA256 994eb4b9ccfcfa5eb97b6e1356579055a60b0c611a76a27e8b1014cc480a97f2. Aucun matériau émissif, aucune primitive runtime, collision native Ø2,30m inchangée. Véritable GLB réimporté dans Blender, deux rendus studio inspectés (gisement = vrai CombeAlpine.glb). Le chargeur autonome montre la lentille uniquement en présence du GisementAlpin réellement monté au pivot natif et état source actif ; absence, chargement tardif et retry par instance testés CPU. Il n'est appelé ni par renderer ni par app ; aucun téléphone ni Chrome.

Contrôle rig : GLB Naufragé et galet réels, enveloppe centrée dans Grip_R au repos, marge conservatrice 5mm, 53 triangles dont les sommets ont dominance Hand_R, zéro autre triangle skinné intersecté. Ce n'est **pas** une validation de pose animée. Pas de montage sur marche, pic, cape ou traîneau : le galet reste propriétaire inventaire, pas de seconde copie visible. Toute animation de prise/présentation future devra passer toutes les poses et collisions (y compris cape et outil) avant intégration.

## Noyau

Capacité explicite LAB106, enveloppe contenant exactement l'ancien LAB105 natif et requérant massif-pierre-chauffe.lab1. Activation technique seulement à pied au quai sûr d'un Massif avec Combe active, aucun lien public. Ancien lecteur rejette v106. Ancien état sans capability garde ses octets et le tick (14 fixtures canoniques historiques comparées, 10 pas de .25s au quai par profil identiques à l'ancienne source). Aucun changement de récolte ordinaire, de collision ou météo.

Extraction explicite au **pic**, par portée/récolte natives du même nœud Combe. En transaction réelle 3 pierres sortent du gisement, 2 entrent dans sac et une devient le galet (pas de matériau supplémentaire). Unique, réutilisable ; pas de repousse du galet possédé même si le nœud se régénère. Épuisement ordinaire avant extraction rend lentille indisponible jusqu'à repousse native. Aucun prix ni capacité additionnelle. Mort native conserve galet froid comme outils, pertes ordinaires inchangées ; jamais de réapparition de lentille. Arrêt de charge au départ, déplacement, montage traîneau, feu éteint/démonté, changement de région. Save strict, aucune migration silencieuse.

Charge choisie auprès d'un foyer réellement actif (exposition native à moins de 5,4m, protection pluie native). Détourne au plus 6 unités/s sur les 14 unités/s d'apport thermique **déjà existant**. À température corporelle 50, après une seconde : corps +8, galet +6, ensemble +14 comme témoin natif seul. Cap18, charge initiale en ~3s à apport plein, aucun second compteur/step. Hors feu fuite .015/s sec, .03/s pluie au temps natif, puis ne compense que taux natif négatif, au plus .9/s et énergie disponible. Jamais de chaleur positive issue de la pierre ; cape et veste, taux météo/exposition, nutrition et mort ne changent pas. Hors Massif actif : fuite seulement, aucune compensation. Refuge sans foyer n'est pas une source de charge. Toute future UI doit distinguer taux météo natif de présentation et bilan thermique obtenu.

## Gate utilité (pas longévité démontrée)

preuve-thermique-pierre.mjs et JSONL : contrôle **avant prototype**, 22 trajets LAB105. Quatre allers-retours sommet ouest/camp par profil, cape payée, sec/pluie, avec traîneau porté ou contrefactuel sans poids (suppression traîneau sur clone, pas geste joueur). Tous 100PV. Pluie minimum sans traîneau 56,61 (42), 54,03 (317), avec traîneau 33,24/29,30. Boucle transversale pluie sans traîneau 92,18/108,10s, 100PV. Oracle positif 18/24/36 suppose zéro fuite et charge idéale, ni preuve implémentation ni proposition d'augmenter cap.

**Tests réels après prototype**, tests/massif-pierre.test.ts. Les deux graines arrivent par procédure native (cueillette/pic/cape payés, navigation, accostage, Combe réelle), accèdent à l'affleurement et plantent foyer/toit en payant. Pas de waypoint artificiel produit. Trois clones de départ même état, 3s charge ou repos témoin, corps 100. Phase pluie obtenue en avance de temps native au foyer pour stress test, pas obligation gameplay. Boucle ouest→est→camp sur contrôles natifs 60 Hz; variante refuge détourne vers le vrai refuge est. Distances excluent téléportation mort.

| Graine | Galet 18 (vrai) | Témoin galet froid | Refuge sans charge |
|---|---|---|---|
| 42 | 433,35m / 141,85s ; min 17,728 ; 100PV | même trajet/temps ; 45,05PV, min .448 | 466,50m / 170,45s ; 100PV |
| 317 | 508,05m / 166,30s ; min 2,469 ; 53,34PV | mort à 489,97m /160,40s avant arrivée | 528,16m / 195,22s ; 100PV |

Gain de survie sur route longue transportant volontairement le traîneau, mais marche simple sans traîneau ou refuge meilleurs pour sécurité ; le 317 chaud reste dangereux et libre d'éviter boucle. Aucun intérêt à booster tous les usages, ni imposer traîneau, heure, extraction ou chrono. Toujours à réévaluer joueurs neutres et routes v11 natives. Parcours intentionnels, non découvertes neutres. **GO prototype technique borné uniquement**, NO-GO intégration publique / longévité tant qu'aucune préférence volontaire observée ; tests Chrome et composite v11 séparés.

## Reproduction

- Deux tests nouveaux d'abord RED par module absent, puis GREEN ciblés. Scénario mort a révélé obstacle Combe, corrigé via accès natif latéral, non changement collision.
- node --experimental-strip-types --test tests/massif-pierre.test.ts tests/massif-pierre-visual.test.ts
- npm run typecheck
- art/massif-pierre-chauffe : python peindre.py puis blender -b -t 2 --python-exit-code 1 --python construire.py et blender -b -t 2 --python-exit-code 1 --python studio.py.

Aucune app, version, publication, PR, écran ou ressource PC personnelle modifiés.

## Vérification finale CPU

Suite native entière, deux workers, zéro navigateur : 773/773, 0 échec. Typecheck OK. Extrait du log exact :

    SHA256 du log natif complet : 780895ca0a16052f02f491ce0bd32b0898fccdae9c61da48c8ee0618b57e738f
    ✔ LAB veine vraie sur gisement Blender actif 42 (257.617348ms)
    ✔ LAB veine vraie sur gisement Blender actif 317 (48.826509ms)
    ✔ aucun proxy sans asset et retry par instance distincte (30.094548ms)
    {"grip":[-0.5579996952042798,1.0349997982047099,0.13699988429106064],"hand":53,"other":0,"clearanceMargin":0.005,"pose":"rest only; no carried model mounted"}
    ✔ Galet réel au repère Grip_R : enveloppe statique ne rencontre que la main (41.531896ms)
    ✔ vrai GLB tardif libéré sans montage après délai (62.004843ms)
    {"seed":42,"warm":{"failed":false,"min":17.7279999999965,"minHp":100,"distance":433.3517500000207,"seconds":141.849999999871,"endHp":100,"endTemp":42.69466666666327,"died":0},"cold":{"failed":false,"min":0.4479999999966551,"minHp":44.559999999999775,"distance":433.3517500000207,"seconds":141.849999999871,"endHp":45.04999999999968,"endTemp":25.414666666663333,"died":0},"refuge":{"failed":false,"min":44.27199999999789,"minHp":100,"distance":466.49849999993154,"seconds":170.44999999984498,"endHp":100,"endTemp":69.23866666666466,"died":0}}
    {"seed":317,"warm":{"failed":false,"min":2.469333333328305,"minHp":52.866666666666475,"distance":508.04650000002687,"seconds":166.29999999984875,"endHp":53.33666666666638,"endTemp":24.869333333328314,"died":0},"cold":{"failed":true,"min":0,"minHp":0.03999999999960355,"distance":489.9710833333632,"seconds":160.39999999985412,"endHp":85,"endTemp":62,"died":1},"refuge":{"failed":false,"min":36.15333333332961,"minHp":100,"distance":528.1585833333594,"seconds":195.21666666648912,"endHp":100,"endTemp":67.355999999998,"died":0}}
    ✔ LAB pierre: actual mining and charge 42 (1318.617178ms)
    ✔ LAB pierre: actual mining and charge 317 (693.234998ms)
    ✔ LAB pierre: utile en circuit pluie sans imposer ni traîneau ni refuge 42 (3036.755168ms)
    ✔ LAB pierre: utile en circuit pluie sans imposer ni traîneau ni refuge 317 (3658.246181ms)
    ✔ LAB pierre: bilan thermique, démontage, mort, aucune recharge cachée (405.195699ms)
    ℹ tests 773
    ℹ suites 0
    ℹ pass 773
    ℹ fail 0
    ℹ cancelled 0
    ℹ skipped 0
    ℹ todo 0
    ℹ duration_ms 131579.973049
