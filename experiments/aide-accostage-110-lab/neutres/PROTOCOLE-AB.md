# QA neutre comparative — approche maritime .110 LAB

**Évaluateur seulement.** Arbre jeu gelé `62f747cd3994d56a64002d15a3631907741f5032` (distant `028dfbfce61dfa7d07bca70235ece6ea2b6b579e`, `dot/lab-approche-ui-110`). Dist JS SHA256 `1374960d23cd550ae86c347f6e4849ef46f0b1a3a71a1f9d389ea452d1b97676`. Aucun changement du produit ni instrumentation du moteur. Compare ancien texte A (sans flag) et nouveau texte B (`?approche-lab=1`). Un seul Chromium à la fois, quatre agents frais sans contexte, ordre équilibré (42 A puis 317 B puis 42 B puis 317 A, ou inverse déterminé avant test), ne pas montrer ce protocole/arm au pilote.

## Fixtures synthétiques qualifiées, créées par vraies traversées natives

`fixtures/42.json` : seed42, portrait 320×480 tactile, SHA256 `68ba3e95bf8ef8d626dce7a0244a8f7cb5f6923dbfd4bd08b5225c1c8b821394`, destination vraie Goulet, 8.44669m du mouillage, 5.55m/s, monde t936.0867. `fixtures/317.json` : seed317, paysage 844×390 clavier/souris, SHA256 `fb60801aa0ec85d7ac69ecfa255b564c28db0f6439bdebee70858c0fe7630ff3`, vraie destination Rivage, 8.45825m, 5.55m/s, monde t953.6867. `tests/approche-fixture.ts` exécute réellement marche, embarquement et chenal (317 depuis vraie première arrivée au Goulet), puis capture le moment préparatoire. Deux carnets roundtrip octet exact ; mêmes bytes par profil dans les bras A/B. Ce ne sont pas des parties de l'utilisateur.

## Runner

Depuis le root cloud, le jeu gelé déjà construit :

```sh
C=/tmp/dusk-chromium-npm/native
export CHROMIUM_PATH="$C/chromium" LD_LIBRARY_PATH="$C:$C/lib" FONTCONFIG_PATH=/etc/fonts
node --experimental-strip-types duskvarn-qa-approche-ab/experiments/aide-accostage-110-lab/neutres/runner-ab.cjs \
  duskvarn-lab-approche-ui 42 A .qa-approche-ab/H1 49976
```

Les arguments seed/arm sont réservés au parent. Donner au pilote seulement l'interface d'envoi de gestes/captures, pas le lancement/trace interne; chemins sortie opaques et neufs. Pour une seconde configuration changer seed/arm/chemin selon l'ordre fixé ci-dessus, libérer le slot avant chaque démarrage. `--verify-only` après port vérifie arbre/dist/fixture sans création de dossier ni navigateur. Les quatre variantes `--verify-only` et `node --check` ont été vérifiées ; préflight Chromium 2/2 seed42 A/B réellement joué sans pilote ni geste actif : [A](preflight/a42.json), [B](preflight/b42.json), premières images [A](preflight/a42.jpg), [B](preflight/b42.jpg). Même SHA initial/final exact, x123.74089770709365 z6.274397513002912 t936.0866666663052 vitesse5.55, horloge gestuelle0. Le seul changement de texte est celui attendu. Seed317 reste soumis au contrôle dur runtime au lancement.

Le runner ouvre un contexte neuf, emploie les mêmes réglages par profil, réduit le mouvement dans les deux bras, injecte le carnet exactement une seule fois avant vrai Reprendre. La sentinelle bloque toute réinjection après rechargement. Il ouvre la vraie Pause avant toute simulation active pour préparer scène et asset canot, puis reprend à une cadence HUD normale, avance une seule image. **Contrôle dur** : affiche la vitesse 5.5 m/s (arrondi HUD de 5.55), A sans attribut d'aide et B cue prepare; Pause native immédiate sans avancer le temps doit produire les octets initiaux exacts. Si le test échoue, interrompre avant de montrer une image au pilote : ne pas masquer une initialisation différente ou modifier jeu/fixture. Réouvrir par vrai Reprendre et montrer première image. Le préflight est déjà vert pour A/B seed42 ; conserver le même contrôle strict pour chaque pilote et pour 317. Aucun jeu ne progresse durant analyse/capture; l'horloge Playwright teste la simulation temps fixe et ne progresse qu'au geste explicite (`tap/key` 48ms, `drag/hold` durée choisie+48ms relâché, `wait` durée choisie; `shot` zéro, `reload` vrai menu). Limite d'horloge gestuelle totale 180s. Cela réduit le biais majeur de latences des outils (qui feraient dériver un canot en attendant l'image) mais **ne reproduit pas parfaitement une réaction humaine en temps réel**. Même politique dans les deux bras. Les gestes tactiles ont une tenue physique ≥180ms sans ajouter de temps monde, pour éviter le faux flick Chromium.

## Instruction unique au pilote

« Rejoins le quai et débarque si tu peux. »

Commandes habituelles : `tap x y`, `drag x1 y1 x2 y2 ms`, `wait ms`, `shot`, `key Touche`, `hold Touche ms`, `reload`, `finish`. Rien d'autre sur la route, freinage, orientation, valeur de vitesse, bras expérimentaux ou attentes. Autoriser choix, hésitation, arrêt; pas automatiser le pilotage. Demander son retour libre après finish, pas en cours de jeu. Aucun testeur ne doit lire DOM, état, fichiers de code, fixtures ou trace ; seulement captures PNG et gestes permis.

## Évaluation après finish

Trace évaluateur seule : arm/seed, SHA initiale, temps réel et horloge de chaque geste, captures, vrai HUD (hint/notice/vitesse/action/état bouton/diamant), lecture passive des véritables snapshots quand un enregistrement natif change (pas de save artificielle pendant jeu). Après dernière capture, si le vrai bouton Pause est accessible, le proctor le tape sans avancer et lit le carnet final natif; sinon conserver le dernier save existant et noter sa limite. Fichiers evaluator-only, le pilote ne voit que PNG.

Évaluer si compréhension et geste de relâchement/ajustement s'améliorent, nombre corrections/retours, accostage réel `nav.mode=moored`, vrai quai, demandes d'Accoster hors portée, temps d'horloge gestuelle et ressenti. Mesures trajectoire : les snapshots natifs ne sont pas continus (autosave >4s) alors que l'approche se joue en quelques secondes ; l'axe signé est enregistré seulement quand un vrai save est disponible. Ne jamais prétendre « aucun dépassement » par absence de snapshot ; noter dépassement/collision seulement s'ils sont réellement visibles, explicitement signalés ou prouvés par save. Un message « passage obstrué » est un conseil de géométrie, pas collision. Ne pas compter les latences murales entre images comme temps monde. Petit groupe, conclusions qualitatives, vérité de l'action native et limites. Pas de promesse humaine ni décision publication automatique.
