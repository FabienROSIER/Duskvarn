# QA J5 UI — exact 913ba0d : porte verte, PC strict viewport rouge

Base `913ba0dda9deeb17aae9e574bc29c1c7b74fd729`, arbre `4e2418ba951d3db85adcd120d88ff110d77b7da0`. Parent preuve RED `9e2c75df011e098d5dcc77768af9a4c878099b46`, jeu source identique à f93 (`git diff f93b297 913ba0d -- src` == zéro). Checkout cloud indépendant, build Vite/typecheck verts, Chromium cloud 158.0.8127.0/SwiftShader, Playwright 1.66.1, 1 worker 0 retry, `--forbid-only`, processus deux ports 49310,49311. Initialisation fixture synthétique par gestes natifs puis chargement initial, aucune mutation d'état ni horloge virtuelle après. Arrêt premier RED et Chrome rendu. Aucun déploiement.

| Cas | Résultat |
|---|---|
| Portrait 320×480 | Vert sur f93, code produit et ce test inchangés sur 913 ; **non réexécuté sur 913** |
| Porte paysage corrigée délai 120s | **PASS** 30,534 s test/32,222 s runner |
| PC 1280×720 clavier | **RED** 44,328 s : `toBeInViewport({ratio:1})` reçoit 0.99609375 |
| Plein, mur, casier porté/retry, ancien craft | **NON EXÉCUTÉS** |

La porte a cette fois réussi **intégralement** le vrai parcours : fermé refuse et carnet inchangé, vrai geste d'ouverture persisté, nouvel aperçu, confirmation vraie, stock planche=1. Aucun setter et aucun retry. Le RED initial de budget 50s est résolu dans ce scénario, sans changer le jeu ni les assertions. Capture de l'étape de refus (PNG original) :

![Porte refus réel, run corrigé](proofs/j5-913-24dec/porte-appoint-refus.png)

## RED PC : vraie mesure de lisière du scrollport, pas une erreur de transaction démontrée

Le clavier ouvre l'appoint, choisit les deux sélections explicites, tailles de **tous** les contrôles ≥44px verificées. Entrée sur Préparer l'aperçu, coût exact, Confirmer activé/focus et octets de carnet inchangés réussis. Le test échoue ensuite **avant annulation ou confirmation** : `scrollIntoViewIfNeeded()` retourne OK mais `toBeInViewport({ratio:1})` de Confirmer observe 0.99609375 (99,609375%) sur 12 pollings durant huit secondes. L’assertion suivante Annuler n'est donc pas exécutée. Ne pas certifier PC complet.

Image authentique dernière frame du screencast trace : viewport enregistré 1280×720, fichier JPEG **800×450 natif de Playwright** (l’outil réduit la frame), extrait du zip sans retouche. CTA quasiment entièrement visibles, la rangée touche le footer, bord inférieur à la lisière du scrollport. Le petit clip est cohérent avec la mesure, ne pas l'ignorer en abaissant ratio. La taille du rectangle et ratio proviennent du test, pas des pixels de cette capture réduite.

![Dernière frame de trace PC, arrêt rouge strict](proofs/j5-913-24dec/dusk-j5-913-pc-last-screencast.jpeg)

Trace locale privée SHA256 `0f758c8583be5815f9290aba4266d786e91f86265ef8a5fb2158e8dbf437885f` ; extrait des seules actions/scrollTop dans `desktop-trace-scroll.txt`. Chronologie exacte :

- avant Entrée sur Préparer l'aperçu : scrollTop `#recipes` 362 ; après focus automatique du Confirm, scrollTop 391. Les snapshots précédant le helper, puis le snapshot d'erreur après l'assertion restent **391**. Le helper de scroll n'a pas centré le bouton : il estime suffisamment exposé, malgré l'intersection stricte inférieure à 1.
- `Scroll into view` test trace t=35490.907→37080.115 ms OK ; `Expect toBeInViewport` t=37080.861→45361.613 ms RED ; pas d'échéance globale cette fois.
- Source CSS : `#recipes {flex:1; min-height:0; overflow:auto; padding:5px 22px}`, dernier article planche `padding:11px 0`, section appoint `padding:8px; border:1px`; la rangée est suivie de padding, donc la fin logique du contenu est au-dessous du bord CTA. Rien dans ce CSS n'impose un clip permanent en centrant par scroll, et les deux boutons sont dans la même rangée `grid-template-columns:repeat(2,minmax(44px,1fr))`. La capture montre la position initiale insuffisante après focus automatique, pas une impossibilité UX de scroll.

## Correction de harnais proposée (non exécutée)

Dans le parcours **PC seulement**, utiliser la vraie commande navigateur DOM `scrollIntoView({block:'center',inline:'nearest',behavior:'instant'})`, comme le scénario prix existant .127. C'est un scroll visuel du vrai scrollport, **pas un setter de jeu ni modification CSS**. Garder exactement ratio1 Confirm ET Cancel, 44px, focus, clavier, taps, stock et toutes autres assertions. Portrait garde son ancien helper inchangé. Si le vrai scroll centré échoue encore ratio1, arrêter et faire corriger le vrai UX/CSS par l'agent UI; ne pas masquer ou diminuer seuil. L'assertion PC reste importante. Porte déjà éprouvée après correction budget, quatre autres à exécuter. Ne pas relancer sans allocation exclusive.

Preuves logs/JSON/build originaux, PNG porte et frame JPEG trace authentique, snapshot erreur/chronologie sans raw save, empreintes SHA256 dans `proofs/j5-913-24dec/`. Aucune trace.zip public.
