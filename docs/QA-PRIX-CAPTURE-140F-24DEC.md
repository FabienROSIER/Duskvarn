# Qualification locale cloud du correctif harnais prix .127

Source cfe5ab639074b4434c22175d69dc79f113561ca5 ; correctif 140f875f9b5ed419fe295d972ac49759c77c02e9 arbre ad249e63348fe61aa5942d26dfaa9235f395a6e6 ; seul tests/ui-prix-recette.spec.ts modifié. Pas une autorisation de publier.

## RED réel et diagnostic limité

Run GitHub 51543780237 shard3 job 159299451956, 190 passés, 1 échec paysage844×390, deux tentatives. Logs CI : Test timeout 100000 ms sur page.screenshot ligne 83, fonts loaded, après vérification réelle de la transaction corde, prix recalculé et scroll. Les quatre captures précédentes et les treize cartes ont été vérifiées ; ultime PNG non assuré. Artefact 17754193256, SHA256 f83c7ef2114964e7e283c8450dc4a4ce8985a591f63f3332efbf26f4c7a0ca86. Les traces CI n'ont pas pu être téléchargées (CLI GitHub sans identité, API ZIP 401, connecteur ne renvoie pas le binaire). Pas de prétention sur les timings individuels CI.

Baseline cfe5 réellement jouée sur cloud libre avec trace on, **2/2** : 320×480 41,2 s, 844×390 1,1 min. Les cinq PNG de chaque test existent. La panne CI ne se reproduit pas dans ce régime.

Contrainte isolée taskset -c 0-2 (trois CPU, pas de trafic artificiel, non équivalente à GitHub mais plus sévère que le cloud libre) :
- Réserve finale seule : 320 1,2 min passe, 844 bute encore à 100s au scroll du prix meal, avant capture finale. Trace test : 17 Scroll into view cumulent 37,067s, 13 Evaluate 19,093s, query count 13 7,003s, 12 viewport 10,596s, 5 tap 12,862s, 4 captures 6,286s. Ce n'est pas un défaut du prix ni du moteur.
- Défilement DOM instant au bord nearest : deux vrais RED au ratio 1, portrait lame 0,996394 et paysage axe2 0,977431 (bord fractionnaire), conservés dans les logs locaux. Ne pas affaiblir ce ratio.
- Défilement instant centré : 2/2, toutes validations identiques, voir ci-dessous.

## Correction et résultat

Combiner count exact de la price wrapper et défilement DOM instant centré en un appel evaluateAll, pas de simulation de clic ni modification du carnet. Garder toBeInViewport({ratio:1}), tous rectangles, icônes, textes, égalités ressources/stock, failures=[], 7 vrais taps et cinq captures par cas. Le test reste limité à 100s jusqu'après la dernière vérification et le dernier scroll ; seulement dernière capture reçoit réserve bornée 25s et timeout explicite25s. Ni retry ni timeout global modifié.

Commande réelle (trace on, un worker, zéro retry) :

    FONTCONFIG_PATH=/etc/fonts LD_LIBRARY_PATH=/tmp CHROMIUM_PATH=/tmp/chromium DUSK_TEST_PORT=49287 taskset -c 0-2 npm exec -- playwright test tests/ui-prix-recette.spec.ts --workers=1 --retries=0 --trace=on

| Taille | Durée | Début dernière capture selon trace | Durée capture | Prix stricts | Taps |
|---|---:|---:|---:|---:|---:|
| 320×480 |55,7s|52,957s|0,792s|14|7|
| 844×390 |1,4 min|82,687s|1,296s|14|7|

2/2, 2,4 min, 10 PNG (5 par taille), 0 retry. Captures corde-apres originales, vérifiées visuellement : stock corde 2, fibre 2. [Journal](proofs/prix-capture-140f-24dec/green-3cpu.log). Sur trace finale 844, 36 Evaluate 36,979s, 14 viewport 11,318s, 7 taps 18,238s ; plus aucun Scroll into view ni Query count isolé, cinq captures 6,485s.

794/794 tests natifs, 60/60 gardes CI, typecheck/build OK. Inventaire 555 identités (fichier+titre) sur 183 fichiers identiques à ab4 et aucun test supprimé/ajouté. 79 fichiers dist, manifeste SHA256 avant et après identique : 24bd32b98593d7863b470b830e102d0ef99e11d4ea449c8b3a06390aeb94e5f4. Pas de nouvelle qualification CI complète revendiquée.

## SHA-256
466348332f2177492b5ec749a67f87d1189db8811c11020ca4dd59620a24dec2  docs/proofs/prix-capture-140f-24dec/corde-apres-320.png
268bb353feb59ea8078a22802c0d9f247a3f7595a9d84b2228b188da8a1f5e0b  docs/proofs/prix-capture-140f-24dec/corde-apres-844.png
ff30aa1b7eca9550cbf1db741007c59e177a56c230426d7b8a3095a669a20079  docs/proofs/prix-capture-140f-24dec/green-3cpu.log
