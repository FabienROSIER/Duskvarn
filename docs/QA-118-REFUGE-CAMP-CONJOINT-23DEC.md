# Diagnostic de la reprise simultanée du refuge et du camp — 23 décembre 2026

Périmètre : LAB indépendant, parent exact `84776f6149821de32e76598f8a30fd0b6205001f`, arbre `deba943f8761c7da6e075662051496583c094ccd`, PR 118 intacte. Aucune publication ni fusion.

## RED authentique

CI source exacte, job 158478280453, run 51301537793, shard 1 : deux échecs et leurs retries. Camp home timeout 50 s sur locator.tap, tandis que shoal et camp vide passent ; Carte proche, hit-test réel faux à #map-open ligne 74 (pas une erreur de récolte).

[Log GitHub](https://github.com/FabienROSIER/Duskvarn/actions/runs/51301537793/job/158478280453). Artifact 17652281423 (55 162 839 octets, non matérialisé localement ; pas exploité).

Reproduction locale cloud, build parent exact et binaire Chromium cloud, 1 worker, 0 retry, diagnostic temporaire des bounding rects / éléments réellement hit / visibilité / dataset avant les mêmes taps natifs :

- `craft` rectangle 150,403.8125 79×68.1875, visibility **hidden**, hits [('BUTTON', 'mute'), ('DIV', ''), ('DIV', ''), ('SECTION', 'pause-panel'), ('CANVAS', 'scene')], statuts {'refugeRoche': 'chargement', 'casier': 'chargement', 'potager': 'attente', 'foyer': 'rivage', 'hero': 'blender'}.
- `map-open` rectangle 223,274 88×44, visibility **hidden**, hits [('DIV', ''), ('DIV', ''), ('SECTION', 'pause-panel'), ('CANVAS', 'scene'), ('BODY', '')], statuts {'refugeRoche': 'blender', 'casier': 'attente', 'potager': 'blender', 'foyer': 'blender', 'hero': 'blender'}.

- Camp home : timeout 50,0 s. Carte proche : échec du même hit-test 4,8 s, après que les trois vrais modèles ont fini de charger.
- Test déterministe additionnel : routes GLB réelles casier/refuge retardées, deux états `chargement` attestés ; expected Pause hidden, received visible (12,2 s).
- Distance native de la fixture Carte proche au refuge : 1,1251854868 m ; feu et jardin dans les 6 m. Camp home : joueur au refuge, casier à 2 m.
- Ce n’est ni une régression des pictos, ni un overflow, ni une erreur de la carte. Le voile Pause masque littéralement les commandes, puis reste ouvert quand les modèles arrivent.

Cause : `guardLisiere` accepte les ateliers transitoires seulement sans `creatureBlocked`, puis le refuge sain seulement sans `constructionBarrier`. Leur conjonction active involontairement Pause persistante.

## Correctif

Uniquement la condition de la garde refuge saine : autoriser une construction en chargement déjà tolérée par la politique atelier (`!boisBlocked()&&!failed`), au lieu de demander l'absence totale de barrière construction. Les autres conditions de sûreté (vraie indisponibilité, bois/mur/porte, canot, contrepoids porté, Pause requise) restent identiques. Aucune ouverture automatique du menu ni dissimulation de vraie panne, aucun changement du moteur, stockage, danger, collision, assets, distances, temps, gestes, seuils, CSS.

Deux tests historiques synchronisent les vrais GLB et exigent Pause masquée avant les mêmes gestes ; aucun force, aucun changement d'assertion existante. Trois nouveaux cas contrôlent chargement sain (reprise automatique), choix volontaire (maintenir Pause), panne du casier pendant l'autre GLB sain (vraie Pause, retry et reprise explicite). Deux ordres de montage.

## Empreintes locales de preuve RED

- SHA256 log brut : `178150f27e5b8eee2d39077f93b85cd6f747570073dfc462fd28e1013b5f9f17`
- `camp-par-rive-Camp-sur-hom-0d21a-trompeuse-vers-l’autre-rive/trace.zip`: `9a49252ffddc1bd5f25ddee38aff61accf93443d34222c37892e31a72ccdf657`
- `carte-atelier-rivage-près--afad6-crée-pas-de-deuxième-repère/trace.zip`: `d7e7eae1eaf3995c7c608435cc2d1e129b56956defb6fb682a1c6b54292e174b`
- `refuge-casier-conjoint-rep-262ed-avancer-le-carnet-invisible/trace.zip`: `b45464ea54d081bb1149bf5e776b2a67a174374ab041ad21b145d4fafd1f680e`

Les traces locales ne sont pas téléversées dans cette branche ; les observations et empreintes sont consignées.


## GREEN sur le correctif

- Build et typecheck : succès. Tests natifs : 700 / 700.
- Playwright cloud réel : **9 / 9** (2,0 min), 1 worker, zéro retry.
- ✓  1 tests/camp-par-rive.spec.ts:5:47 › Camp sur home : pas de distance trompeuse vers l’autre rive (15.7s)
- ✓  2 tests/camp-par-rive.spec.ts:5:47 › Camp sur shoal : pas de distance trompeuse vers l’autre rive (10.0s)
- ✓  3 tests/camp-par-rive.spec.ts:43:1 › un camp vide au Goulet indique où retrouver le casier du Rivage (7.8s)
- ✓  4 tests/carte-atelier-rivage.spec.ts:27:3 › le second atelier est retrouvable sur la carte jusqu’aux vraies récoltes, 320×480 (19.0s)
- ✓  5 tests/carte-atelier-rivage.spec.ts:27:3 › le second atelier est retrouvable sur la carte jusqu’aux vraies récoltes, 844×390 (22.6s)
- ✓  6 tests/carte-atelier-rivage.spec.ts:71:1 › près du premier foyer, le potager ne crée pas de deuxième repère (6.2s)
- ✓  7 tests/refuge-casier-conjoint.spec.ts:5:58 › reprise conjointe refuge et casier : sain sans avancer le carnet invisible (10.7s)
- ✓  8 tests/refuge-casier-conjoint.spec.ts:5:58 › reprise conjointe refuge et casier : volontaire sans avancer le carnet invisible (11.9s)
- ✓  9 tests/refuge-casier-conjoint.spec.ts:5:58 › reprise conjointe refuge et casier : panne sans avancer le carnet invisible (11.1s)

- SHA256 du log GREEN brut : `0dd19d346cbf136e9d73b73296384f2ff7d8f52ee08b72c1998d3552b4d3434d`.
- Inventaire canonique `pilot.inventory`, compare au checkout parent exact : 531 historiques (identités/title/fichier conservés), six changements de lignes dans les deux specs modifiées ; +3 identités nouvelles, soit 534 / 176 fichiers. SHA256 canonique compact UTF-8 : `ddd597fe0413a3299045cdb6f72e3e4b34cb674f9b909c9f67b6f730bc6e22f3`.
- Build dist : 74 fichiers, manifeste canonique compact UTF-8 : `1fa76bfb17390c11486bb136099db3ae22d12442f8ac313fd750d0e027b194c3`.
- Les scénarios conjoint sain, volontaire et panne contrôlent les vraies requêtes GLB, deux ordres de montage, bytes primaires/backup inchangés pendant gel, aucune marche/temps pendant gel, puis retrait de 1 bois uniquement et horloge réellement avancée après les deux modèles.
- Toujours un candidat LAB ; aucun prétendu résultat de CI intégral ni de version publiée. Une nouvelle convergence et gate intégrale exactes restent requises.

Le log RED archivé est le texte de la sortie locale, hors lignes HIT-DIAG volumineuses et avec espaces terminaux retirés. Le dump intégral et son empreinte restent dans la preuve locale.
