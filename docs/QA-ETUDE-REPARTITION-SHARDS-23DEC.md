# Étude de répartition des recettes navigateur — laboratoire, lecture seule

Date : 23 décembre 2026. Analyse indépendante, **aucun changement de workflow, aucune recette lancée**. À étudier uniquement après publication vérifiée de .123. Le gate actuel reste obligatoire.

## Mesures authentiques

La [PR117, run 51292332675](https://github.com/FabienROSIER/Duskvarn/actions/runs/51292332675) et la [production .113 #217, run 51300251888](https://github.com/FabienROSIER/Duskvarn/actions/runs/51300251888) exécutent le même inventaire de 495 scénarios, 172 fichiers, mêmes groupes et 1 worker par shard. Logs list Playwright (chaque ✓ de premier et unique essai, durée du cas, somme par fichier) : 495/495 deux fois, aucun flaky, échec ou skip.

| Run | Shard | Job | Cas | Fichiers | Somme des durées des cas (s) | Durée Playwright affichée |
|---|---:|---:|---:|---:|---:|---:|
| PR117 | 1 | 158447125051 | 171 | 61 | 1350,142 | 22,6 min |
| PR117 | 2 | 158447125021 | 162 | 52 | 1736,700 | 29,1 min |
| PR117 | 3 | 158447125050 | 162 | 59 | 2027,443 | 33,8 min |
| Prod #217 | 1 | 158474088977 | 171 | 61 | 2284,557 | 38,2 min |
| Prod #217 | 2 | 158474089058 | 162 | 52 | 1042,854 | 17,5 min |
| Prod #217 | 3 | 158474088986 | 162 | 59 | 3430,618 | 57,3 min |

L'écart 2293/1048/3441 secondes de production est réel, témoigné par le rapport de gate (arrondis/amorçage Playwright). Les sommes ci-dessus omettent startup et petits interstices. Les coûts par shard varient d'un run à l'autre malgré la même couverture, ratios prod/PR ~1,69 / 0,60 / 1,69. Causes exactes non mesurées : variance runner/charge CPU WebGL SwiftShader et contextes possibles, pas une preuve de surcharge précise ou d'inventaire incomplet. Shard 3 comprend notamment tour-maritime (240 s prod), ui-pictos (222), stele-refuge (189,4), voile-refuge-parcours (171,7). Les pilotes ciblés n'exécutent qu'une sélection (p. ex. 73), donc leurs temps muraux ne se comparent pas directement à ceux d'une recette 495 complète.

## Pourquoi le découpage natif ne connaît pas le coût

La commande CI réelle est `npm run e2e -- --workers=1 --shard=i/3 --forbid-only --reporter=list,json,blob`. La config n'active pas fullyParallel, conserve un worker CI et ses retries. Inspection lecture seule de Playwright installé, `node_modules/playwright/lib/runner/index.js:2582`, fonction filterForShard : poids par défaut égaux, tailles comptées en tests actifs par groupe, bornes d'intervalle calculées par nombre, groupe affecté selon position de début et non durée. Même fichier indivisible par défaut. Les 171/162/162 sont donc équilibrés en quantité approximative, non en coût.

## Simulation sur les mesures, PAS une mesure de nouveau run

LPT déterministe (longest processing time first). Un poids de fichier = moyenne de la somme des durées des cas PR et prod, stockée en millisecondes (utiliser la somme des deux mesures comme poids entier pour éviter arrondis). Trier poids décroissant puis nom de fichier ASCII croissant; choisir lane au cumul minimal puis identifiant croissant. L'affectation simulée ci-dessous ne prend pas en compte le runner futur ni les nouveaux fichiers .123.

| Lane simulée | Cas | Fichiers | Charge moyenne prédite (s) | Revalorisation mesures PR (s) | Revalorisation mesures prod (s) |
|---|---:|---:|---:|---:|---:|
| 1 | 166 | 58 | 1978,956 | 1689,125 | 2268,787 |
| 2 | 168 | 57 | 1978,521 | 1755,017 | 2202,024 |
| 3 | 161 | 57 | 1978,681 | 1670,143 | 2287,218 |

Max des durées observées de cas sous affectation simulée : 2287 s contre 3431 prod (~33 % inférieur), 1755 contre 2027 PR (~13 % inférieur). Ce sont **revalorisations hypothétiques** des mêmes mesures sous un autre groupement, non un gain wall-clock mesuré, et les runner peuvent changer; aucune garantie de temps. La moyenne des deux runs évite de sur-ajuster à un seul runner. Annexe : poids exacts dérivés des 990 lignes ✓ authentiques, par fichier, durée en ms.

## Plan à étudier après .123 publiquement vérifiée, sans réduire les exigences

1. Sur branche laboratoire indépendante, enregistrer source des poids/commit/runs et tableau de coûts, versionner le manifeste de partition; jamais d'appel réseau dans le calcul CI ni de poids mutable. À chaque build, prendre l'inventaire Playwright réel `--list --forbid-only` scellé : groupes par fichier complet, règles déterministes. Fichier nouveau ou fortement modifié : estimation documentée prudente (p. ex. nombre de cas × percentile 75 durée historique par cas), jamais poids zéro. Fichier retiré : absent de l'inventaire, pas maintien artificiel. Fichier inconnu, ambigu, hors tests, poids invalide, duplication → échec (ou voie historique complète explicitement conservée, jamais un sous-ensemble).
2. Produire exactement trois listes disjointes, non vides, portant tous les IDs du même inventaire courants. Tests unitaires : déterminisme quelles que soient les permutations d'entrée/ties, fichiers entiers et chemins littéraux, nouveaux et supprimés, absent/doublon/ID inconnu/poids invalide, nombre lanes, conservation metadata et titre. Vérifier chaque liste avec Playwright `--list --forbid-only` et comparer l'union des inventaires au global, pas seulement les comptes. Argumentation shell sûre : tableaux d'arguments et fichiers explicitement ancrés/échappés (Playwright CLI accepte des motifs regex); pas de glob ni concaténation non échappée. S'il existe des groupes dépendants/serial, garder le fichier entier et le contexte natif. Pas de tri arbitraire de tests internes.
3. Intégrer le manifeste au sceau unique build et le vérifier dans chaque shard après restauration de l'archive hashée; 1 worker, 3 lanes, options/retry/forbid-only existants, même build et même contexte natif. Rapports JSON + blobs, gate existant : job annulé/échec/skip/flaky ou ID manquant/dupliqué/inconnu/metadata modifié, absence de preuve, hash dist différent → NO GO. Fusion des trois blobs vérifiée à égalité exacte avec l'inventaire global et les rapports de shards. Ne pas assouplir les contrôles d'archive, code, provenance, native/CI, stale main, prepare/deploy ni créer quatrième lane payante.
4. Contrôle CPU et tests unitaires, puis **vraie recette complète** sur branche indépendante comparée au découpage historique, même inventaire et version. Mesurer durée par job/temps mur, distribution, retries, failures, ressources et variance de runner; faute de bénéfice ou moindre preuve, conserver découpage actuel. La configuration de partition elle-même relève de la politique CI : première PR et production full gate, jamais promotion courte sur changement de politique. Ne pas utiliser cette étude pour modifier ou accélérer rétroactivement .123.

## Promotion d'artefact déjà existante : intacte et fail-closed

Le job promotion est réellement présent sur main .113 `62bbfaff66c7ad6939853b342275c73653631b29` et candidat .123 `e22d91adaa710b9bacaa6d76cce2b8fc37748d52` ; diff de .github/workflows/validate.yml et scripts/ci vide entre les deux. Prod #217 job 158473226682 a refusé explicitement : `Promotion refused: PromotionRejected CI policy/tests/dependencies changed`, puis build/shards/verify/prepare/deploy normaux. Code promote.py policy_snapshot/map compare base, head, target (et checkout synthétique) : tests, scripts, workflow, dépendances/lock et autres éléments de politique doivent correspondre; contenu src/art/docs autorisé sous preuve stricte. Le test e2e du checkout promu et l'inventaire indépendant, preuve gate/identité source et transfert d'artefact, tentative1, main exact et stale guard sont nécessaires. Sur .123 les tests et natifs changent donc promotion refus attendue : voie complète. Un futur changement de partition change nécessairement la politique; full gate PR et production pour cette première mise en place. Ne jamais retirer la comparaison des tests ni déclarer promotion réussie parce que le job a conclu success avec reuse=false.

## Annexe : données de poids exactes, simulation LPT uniquement

```csv
fichier,cas,PR117_ms,production217_ms,lane_simulee
action-ready-android.spec.ts,4,8400,14400,1
actions-contextuelles.spec.ts,1,3500,5800,3
aiguilles-mobile.spec.ts,2,31000,52800,1
appuis-palissade.spec.ts,2,27800,52600,3
arpenteur-ui.spec.ts,6,63100,105500,3
atelier-niveau2.spec.ts,2,27400,38700,1
audit-halo.spec.ts,1,4900,8000,1
audit-waterline.spec.ts,1,1400,2100,1
aulnaie-blender-browser.spec.ts,2,5800,8700,2
aulnaie-mobile.spec.ts,3,12800,20200,3
bac-cable-browser.spec.ts,3,51100,84400,2
basalte-choix.spec.ts,2,13000,20300,2
butee-cote.spec.ts,2,8200,12600,2
cable-amont.spec.ts,2,15500,25000,2
cable-depart-charge.spec.ts,2,36000,60600,2
cable-guidance.spec.ts,2,25200,30600,3
cable-passif-rive.spec.ts,2,18100,30100,1
cable-play.spec.ts,1,18600,33600,3
cable-vide.spec.ts,8,81100,142600,1
caillebotis.spec.ts,2,18200,31500,3
caisse-quai-browser.spec.ts,4,49700,89500,3
calcaire-browser.spec.ts,4,10100,15800,2
cale-construction.spec.ts,1,6800,11600,2
cale-contrepoids.spec.ts,1,13600,23800,3
camera-batir.spec.ts,2,63800,120100,1
camera-glisse.spec.ts,4,32300,59200,3
camp-par-rive.spec.ts,3,17100,29800,3
canot-browser.spec.ts,4,38400,66800,3
canot-proue.spec.ts,3,31400,46900,2
cap-aube.spec.ts,1,6300,11200,3
cap-camp-libre.spec.ts,3,23900,42200,3
cap-goulet.spec.ts,3,14500,24600,1
cap-hache.spec.ts,3,15300,26400,3
cap-lot-mur.spec.ts,2,24000,41200,2
cap-nuit.spec.ts,3,31100,55100,3
cap-refuge-naturel.spec.ts,1,32500,60000,2
cape-doublee.spec.ts,4,38700,62200,2
carnet-archipel.spec.ts,3,20700,33100,1
carnet-futur.spec.ts,6,12325,19215,1
carnet-mer-ui.spec.ts,1,3800,6200,1
carnets-accueil.spec.ts,2,7300,11500,3
carnets-historiques.spec.ts,1,1500,2000,1
carnets-import-accueil.spec.ts,3,14200,24300,3
carnets-onglets.spec.ts,3,26000,45500,2
carrelet-premiere-prise.spec.ts,5,15200,25100,2
carrelet-tactile.spec.ts,3,18300,30700,2
carte-atelier-rivage.spec.ts,3,34700,62800,3
carte-cable-compacte.spec.ts,8,29300,51000,3
carte-goulet.spec.ts,3,22500,37700,1
carte-passes.spec.ts,1,13300,22300,3
carte-relais-defilement.spec.ts,1,22100,36900,1
casier-browser.spec.ts,1,17500,30900,2
casier-pose-browser.spec.ts,1,9100,15900,2
casier-reprise.spec.ts,1,13300,22200,1
choix-refuge.spec.ts,2,19400,33500,1
cible-ramassage.spec.ts,4,14000,23100,2
cite-anneau-local.spec.ts,2,20100,31900,1
cite-assets-browser.spec.ts,5,9900,15300,1
cite-finale.spec.ts,6,46400,76600,2
cloches-cap.spec.ts,3,18200,27800,2
cloches-entree-native.spec.ts,7,20417,32542,2
cloches-mobile.spec.ts,1,32800,19200,2
cloches-rive-visible.spec.ts,4,16500,10900,3
cloches-roche-mobile.spec.ts,1,4700,2900,2
combat-audio-browser.spec.ts,4,26000,17500,3
comparateur-court.spec.ts,8,51600,32700,1
construction-aide.spec.ts,3,88100,48500,1
construction-bac.spec.ts,1,17000,10200,1
construction-blender-browser.spec.ts,9,56200,35700,1
construction-tactile-glisse.spec.ts,2,25200,14500,3
contrepoids-reprise.spec.ts,1,23600,14800,1
demontage-browser.spec.ts,1,18000,10700,3
etabli-browser.spec.ts,2,45900,26000,3
fabrication-entree-fermer.spec.ts,3,15400,9200,3
feedback-lecture.spec.ts,2,11500,6900,1
fend-sel-browser.spec.ts,2,14100,10200,3
fend-sel-cadence-mobile.spec.ts,6,9700,6372,1
fend-sel-cap.spec.ts,1,8400,4900,3
four-hint.spec.ts,2,4900,3600,3
fours-atlas-piste.spec.ts,5,9800,6900,3
fours-ui.spec.ts,6,232600,140500,2
foyer-allumage.spec.ts,4,26800,17200,2
foyer-avant-hache.spec.ts,1,8500,5200,1
foyer-browser.spec.ts,3,75200,41700,3
goulet-gestes-browser.spec.ts,5,66500,41200,2
goulet-libre.spec.ts,3,57800,33100,1
goulet-ouvrages-captures.spec.ts,7,37000,24700,3
goulet-ouvrages-mobile.spec.ts,4,39500,26200,1
guidage.spec.ts,1,5200,3300,1
halle-blender-browser.spec.ts,4,11600,8100,3
halle-notice-local.spec.ts,3,22400,14700,1
heros-browser.spec.ts,7,46100,27582,2
horloge-premiere-nuit.spec.ts,4,29800,18300,2
impact-combat.spec.ts,5,27300,20800,1
indice-defile.spec.ts,5,52400,30600,2
joystick.spec.ts,2,49900,31900,2
lisiere-blender-browser.spec.ts,5,56900,31900,3
lisiere-mobile.spec.ts,1,5500,3600,1
meteo-depart.spec.ts,1,21600,14600,1
mix.spec.ts,1,24500,13400,3
mouillage-cap.spec.ts,4,22400,13500,3
mur-browser.spec.ts,2,64600,32700,1
mur-renfort.spec.ts,1,13400,7400,1
optique-amers-browser.spec.ts,2,7300,4700,3
ouverture.spec.ts,3,9900,6000,2
palissade-contact-browser.spec.ts,2,10400,7300,1
parevent-libre.spec.ts,1,17200,9400,3
passe-reprise-visible.spec.ts,3,55400,30600,2
passe-retour-inventaire.spec.ts,2,24500,14300,2
patelle-crete.spec.ts,2,37100,21200,2
patelle-tactile-angles.spec.ts,2,11000,6800,2
pic-carrier.spec.ts,4,24200,14400,1
pic-planche-aide.spec.ts,4,62800,34300,3
plan-etabli.spec.ts,5,62300,116200,2
play.spec.ts,6,81800,140900,1
poissons-veillemer-browser.spec.ts,2,4500,6500,2
ponton-browser.spec.ts,2,17800,32400,3
porte.spec.ts,3,14600,23700,2
portee-canot.spec.ts,5,33400,57800,2
potager-browser.spec.ts,2,39400,68100,1
premier-poisson.spec.ts,5,17000,25900,1
premiere-nuit-libre.spec.ts,4,35300,57300,3
production-lot-a-portee.spec.ts,2,41400,74600,1
production-retrait.spec.ts,2,23700,39400,3
quai-cloches-visual.spec.ts,3,9000,12400,1
quai-paysage.spec.ts,2,8300,11900,2
quai-rivage-browser.spec.ts,2,49000,90200,2
recette-casier.spec.ts,5,46000,81200,1
recif-direct.spec.ts,4,41100,69700,2
recolte-clavier.spec.ts,4,26200,49600,1
recolte-souffle.spec.ts,2,2643,4018,3
refuge-browser.spec.ts,2,24800,44900,1
relais-carnet-bac.spec.ts,4,45800,77300,3
relais-carnet.spec.ts,1,14000,22600,2
repli-browser.spec.ts,1,4400,6700,2
repli-cale-passes.spec.ts,4,17500,27200,1
repli-rivage.spec.ts,1,12600,18900,1
repousse-tactile.spec.ts,1,4500,5800,3
reprise-mort.spec.ts,2,35700,58600,1
reserve-basalte.spec.ts,3,46500,82900,1
ressources-rivage-browser.spec.ts,6,73100,117600,2
retour-accueil.spec.ts,3,17200,31600,3
retour-camp-libre.spec.ts,2,20100,33800,2
reveil-camp.spec.ts,2,16200,27900,1
rivage-browser.spec.ts,2,7900,13300,3
scierie-browser.spec.ts,2,47500,85500,3
scierie-casier.spec.ts,1,9300,14700,2
scierie-retour-quai.spec.ts,5,54600,90400,2
soins-contexte.spec.ts,3,11900,18100,2
solides-browser.spec.ts,2,26700,45600,3
solides-usage-browser.spec.ts,1,32000,57800,2
stations-browser.spec.ts,2,29600,52500,1
stele-matin.spec.ts,1,9600,15600,1
stele-refuge.spec.ts,3,118900,189400,3
titre-bac-cale.spec.ts,4,10400,17000,2
toile-cap-froid.spec.ts,3,35200,57500,1
toit-browser.spec.ts,4,65800,123500,3
toit-porteur.spec.ts,4,28600,48400,1
tour-maritime.spec.ts,2,143900,240000,1
treuil-browser.spec.ts,3,55300,100900,1
ui-pictos.spec.ts,2,141700,222000,3
veille-cale-souris.spec.ts,2,18500,30900,1
veille-pluie-browser.spec.ts,3,24100,36700,2
veille-rivage.spec.ts,1,2700,4300,2
veille.spec.ts,2,18400,28900,3
vestiges-browser.spec.ts,2,24200,41600,2
voie-du-goulet.spec.ts,2,29900,53800,3
voile-clavier.spec.ts,3,20800,38600,3
voile-foyer.spec.ts,3,12900,21200,2
voile-refuge-parcours.spec.ts,3,107200,171700,2
voile-refuge.spec.ts,1,3200,6100,2
voyage.spec.ts,4,50800,87000,3
```
