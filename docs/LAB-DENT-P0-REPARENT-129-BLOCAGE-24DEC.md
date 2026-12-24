# LAB — Dent/Massif : reparent additif P0/P1a, blocage API mesuré

24 décembre 2026. **Arrêt avant modification du moteur actuel.** Chantier construction prioritaire, pas d'activation, pas de migration, pas de P1b, pas de navigateur, aucun module cassé déposé dans le dépôt.

## Sources et périmètre exact

- Candidat ordinaire `ec2c4b1e0ec9603bf5320064380f76510fee16de` sur .129 ; plan [ETUDE-DENT-P1B-REPARENT-129-LAB.md](ETUDE-DENT-P1B-REPARENT-129-LAB.md), commit `b9f6995af7aafcd7e21d839d26dc3cc3e173919b`.
- Source ancienne P0 `51d438eecb212e7c72be8d052b3636759a9e486b`, P1a `e1816b7e9c5d7e6ff6661632dc77c80d176b5642`, objets Git autorisés présents dans l'environnement cloud.
- Extraction indépendante de l'archive du socle .129 `64acf66a7b5ab596c239716fa05064c0ba99205d` (SHA-256 `4fe2852ac01ecc0a9d77f4b96009066f0094b7a1fd9b22cceef67a79fc329795`), mêmes sources runtime que ec2c. Les changements QA/docs ec2c ne sont pas nécessaires au runner ciblé ; ils n'ont pas été réimportés dans cette extraction provisoire. Blobs ordinaires contrôlés : world `cfe8cbda11862d761c872547073395895200d3e9`, cloches-session `a061b284977ee4d449712db11a2ff61f66dbb7c0`, main `96ba298da1bd18d2136ff3681610526426d99e49`, inchangés.
- Ajout local provisoire uniquement des dépendances P0 absentes listées dans son manifeste (fixture, modules terrain, Dent/Massif/camp, Moulin, stores/handoff/app-mount/sélection), puis deux tests P0/P1a et writer P1a exact blob `a0900f71e8da086e9a02760bcf72acf3e7143789`. Aucun changement du code ordinaire autre que l'ACK P1a dans cette copie de diagnostic, non publié.

## Exécution et résultat réel

Cloud Dot, Node v24.24.0, affinité CPU3–4, aucun navigateur.

```sh
taskset -c 3,4 node --experimental-strip-types --test --test-concurrency=1 \
 tests/expedition-ordinary-dent-source.test.ts tests/carnet-ecriture.test.ts
taskset -c 3,4 npm run typecheck
```

- **P1a : 6/6 tests réussis**, dont 2 historiques, 4 ACK. Le runner global ciblé comptabilise 7 entrées, 6 réussites et 1 échec de fichier (P0 non instancié, **pas** six assertions P0 réellement exécutées), aucun skip. 737.355171 ms, exit 1. Journal SHA-256 `968fa029d236ef60a179ab6912bb17728360cc36265bbc6761ce76a241e1c52d`.
- **P0 bloque à l'import** : `SyntaxError: The requested module './world.ts' does not provide an export named 'gatherResourceNode'`, dans `src/expedition-massif-camp.ts:4`. Pas de résultat de handoff actuel, aucun test de navigation ou de dérivation revendiqué.
- Typecheck exit 2, journal SHA-256 `7ab9f4169266da26a0d3c80633558dacf978f3dc36fe5e36d23afe0addc8ef24`. Trois erreurs en `src/expedition-massif-camp.ts:4` : TS2459 `regrowDelay` local non exporté, TS2459 `solidRadius` local non exporté, TS2305 `gatherResourceNode` export absent.
- Pas de build après typecheck KO, pas de fixture mixte v6–v9 exécutée, pas de passage actuel qualifié. CPU libérés.

## Cause exacte comparée

**`regrowDelay`** : ancien world L468, .129 L513 ; corps identique (fibre/baies 900, exclusions bois/pierre, 1800/2700). Seul l'ancien est exporté. **`solidRadius`** : ancien L748, .129 L1128 ; corps identique (pierre 1.15, bois .64, node debout avec max≥5) ; seul l'ancien est exporté. Exporter ces deux fonctions pures serait éventuellement une petite addition contrôlable, mais insuffisante.

**`gatherResourceNode`** : ancien world L498–523 scinde la récolte en `resourceGatherPlan(s,n)` et `applyResourceGather`, puis exporte `gatherResourceNode(s,n)` pour appliquer la transaction au node de Combe déjà validé par `reachNativeCombe`. Le `gather(s)` ancien appelle ce même plan après `atSea/reach`.

Actuel .129 L543–565 : plan de récolte interne vérifie mer, `reach(s)`, souffle, quantité, améliorations et réserve, capacité du sac ; l'action `gather(s)` commence par **`invalidateLocalSupply(s)`**, exécute le plan et débite souffle/node, crédite ressource, fixe éventuelle repousse, renvoie le même résultat. Aucun export de transaction pour un node extérieur. Les formules quantité, coûts, réserve, repousse sont identiques dans la comparaison statique, mais **la frontière de transaction .129 a changé**.

Dans l'ancien Massif, `reachNativeCombe` (L98) choisit un vrai node de MassifCamp accessible au pied de son trajet et `gatherNativeCombe` (L99) vérifie l'identifiant avant de passer ce node au helper. Or `gather(s)` de .129 utilise la position/region et les nodes ordinaires, tandis que le monde ordinaire dormant reste ancré au trajet marin. Appeler la récolte ordinaire à la place serait incorrect ; déplacer temporairement son joueur/nav ou substituer ses nodes serait une téléportation/injection de monde. Copier l'ancien helper en module séparé duplique la politique matériaux/invalidation et laisse diverger les prochaines versions. Aucun de ces contournements n'est acceptable.

## Proposition minimale pour une autorisation ultérieure : extraction du **courant**, pas rétroport ancien

1. Repartir du .129 exact, sous autorisation spécifique distincte. Tests-first : conserver les témoins de récolte ordinaires et construire un oracle différentiel avant/après extraction. Vérifier les règles de `reach/atSea`, nœud épuisé/hors portée, fatigue, pioche/hache I/II, réserve inépuisable/non renouvelable, limite et repousse, sauvegardes anciennes, et comportement de l'invalidation du devis local approvisionnement (y compris refus et réussite). Rejouer les témoins historiques harvest80/recipe260 (oracle ancienne qualification LAB, à reconstituer sur le socle courant avec séparation des différences introduites par .129, pas reprendre leurs anciens résultats comme preuve). Le moteur ordinaire doit rester sémantiquement identique à .129.
2. Extraire uniquement le bloc transactionnel **du plan actuel**, après garde ordinaire mer/portée, en une fonction privée partagée, et l'application du plan courant en une seule fonction. `gatherPlan(s)` continue de filtrer `atSea`, `reach` comme maintenant ; `gather(s)` continue `invalidateLocalSupply` **avant** plan/mutation, mêmes messages et effets. Les lectures d'éligibilité restent sans écriture. Le nouveau point d'entrée node local validé, s'il est approuvé, appelle cette même transaction et invalide aussi l'approvisionnement ; le caller natif Combe doit avoir validé sa propre vraie portée, son trajet et son node, sans modifier position ou région ordinaires. Ne pas exposer une commande UI générique acceptant un node arbitraire. Exporter les deux prédicats purs seulement après comparaison.
3. RED/GREEN sur ce refactor isolé : oracle de parité des résultats, stocks, souffle, repousse, serial, appendice et octets de carnet ; vrais nodes de Combe, mer/terre, refus d'identifiant, devis approvisionnement devenu stale comme dans .129, aucune duplication de fonction transactionnelle. Poser un contrat clair sur la frontière locale validée (le plan partagé n'est pas une validation de portée).
4. Alors seulement rejouer P0/P1a sur le nouveau socle, tests codec mixtes v6–9 et copie séparée (triangle, plancher porteur/casier, auvent/lot, J2/J3, coastal). Strict types, build et test de l'ancien lecteur. Aucun main/renderer, aucun accès forcé Dent, aucun P1b jusqu'à nouveau GO.

### Alternative : découplage Dent seul

P0 ne joue pas Combe mais `expedition-save.ts` et `expedition-session.ts` importent le camp de manière statique car la famille v11 gère aussi Massif/camp/chantier, même quand Dent seul est demandé. Un futur module **Dent-only** dérivé par extraction d'un lecteur/encodeur commun et d'une vraie capacité explicite pourrait éviter ce couplage. Il doit conserver exactement les formats, les checks `prior` et la sémantique P0, refuser les tokens Massif comme futurs, préserver les paires et ne jamais faker un helper/export. Cela constitue un changement du graphe P0, non le reparent exact testé ici. Le choix recommandé reste l'extraction contrôlée du courant si la famille Massif doit être conservée : une transaction commune éprouvée, pas de codec concurrent ni de double politique de récolte.

**Décision** : arrêt fail-closed, aucune source d'implémentation déposée. Les six ACK P1a mesurés sont valables sur la copie locale avec le writer exact ; les preuves précédentes P0/Massif restent historiques, aucune nouvelle preuve de compatibilité actuelle. L'exploration reste facultative et construction prioritaire.
