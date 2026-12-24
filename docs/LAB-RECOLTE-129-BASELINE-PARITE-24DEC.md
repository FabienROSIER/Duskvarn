# LAB — extraction récolte .129 : référence mesurée avant code

24 décembre 2026. Socle exact ordinaire `ec2c4b1e0ec9603bf5320064380f76510fee16de` (même runtime que `64acf66a7b5ab596c239716fa05064c0ba99205d`). Aucun changement de source/runtime, aucune nouvelle API, aucun navigateur. Phase prospective uniquement, construction prioritaire.

Le blocage réel Massif est documenté dans [LAB-DENT-P0-REPARENT-129-BLOCAGE-24DEC.md](https://github.com/FabienROSIER/Duskvarn/blob/lab/dent-p1b-reparent-study-24dec/docs/LAB-DENT-P0-REPARENT-129-BLOCAGE-24DEC.md) : P1a 6/6, P0 non instancié faute d'export `gatherResourceNode`, `regrowDelay`, `solidRadius`. Aucun import de l'ancien helper n'est proposé.

## Mesure exacte

- Archive source ordinaire cloud SHA-256 `4fe2852ac01ecc0a9d77f4b96009066f0094b7a1fd9b22cceef67a79fc329795`. Blobs world `cfe8cbda11862d761c872547073395895200d3e9`, cloches `a061b284977ee4d449712db11a2ff61f66dbb7c0`, main `96ba298da1bd18d2136ff3681610526426d99e49`, exacts ec2c. Node v24.24.0, CPU3–4.
- Oracles historiques **réellement retrouvés** dans les Git objects autorisés `e1816b7e9c5d7e6ff6661632dc77c80d176b5642`. Copies byte-exactes : [harvest80](proofs/massif-gather-refactor/oracle.mjs) blob `9e246b31dfbb88ada014ccab3fc75fc1c8283089`, [recipe260](proofs/massif-chantier-m4b/recipe-oracle.mjs) blob `2f148fd87e4953d4351960d1c08627251c942179`.
- [Oracle supplémentaire](proofs/gather-129-baseline/extended-oracle.mjs) blob `c262221b4646dc2db5c3b97215549f9c347b73c6`, assertions natives et sortie reproductible.
- Six fichiers de référence copiés au connecteur dans cette branche, blobs Git vérifiés égaux aux fichiers locaux.

```sh
taskset -c 3,4 node --experimental-strip-types docs/proofs/massif-gather-refactor/oracle.mjs
taskset -c 3,4 node --experimental-strip-types docs/proofs/massif-chantier-m4b/recipe-oracle.mjs src/world.ts
taskset -c 3,4 node --experimental-strip-types docs/proofs/gather-129-baseline/extended-oracle.mjs
taskset -c 3,4 node --experimental-strip-types --test --test-concurrency=1 tests/recolte-souffle.test.ts tests/repousse.test.ts tests/approvisionnement-local.test.ts
```

| Mesure | Résultat | SHA-256 JSONL ou journal |
|---|---:|---|
| [harvest80 .129](proofs/gather-129-baseline/harvest80-129.jsonl) vs historique before | **80/80 lignes et tous octets égaux** | `f360deac5cb7983972928bf437c563ef618e018cb28c7c76dfe2621a102437a0` |
| [recipe260 .129](proofs/gather-129-baseline/recipe260-129.jsonl) vs historique before | **260/260 lignes et tous octets égaux** | `45f7a4b3bee7b6c48f7d840ad8a2039d8fcd6b4c08e6cd6b2a5ebbfa5d2f48c7` |
| [81 cas complémentaires .129](proofs/gather-129-baseline/harvest-extended-129.jsonl) | **81/81 lignes**, assertions passées, exit0 | `1b0ca9563f1f4d96d85b07083f782ea30f31e4fc659b65d534c7c49fc5602e48` |
| 3 fichiers natifs existants | **25/25**, 0 skip, 1604.618721 ms | `7f91817c1bec0577822b4ad0834fa43cbdff8ad8e079f96690fb2f3af695fc36` |

La comparaison des oracles historiques inclut leurs condensats before/after, quantités et messages. Ce sont des fixtures synthétiques : harvest80 historique tronque la liste de nodes et met certains flags faux, recipe260 utilise des états déclarés de recettes. On les conserve strictement comme référence différentielle, non comme preuve de reprise d'un véritable carnet.

L'oracle supplémentaire conserve le réseau complet de nodes générés et teste 60 croisements des quatre matériaux × trois progressions × cinq cas (normal, dernier, souffle insuffisant, sac plein, au bord exact du cap), quatre épuisements et quatre récoltes avec outils II sur finite/renouvelable, repousse vraie à un passage de seconde après recharge, réserve basaltique du Goulet non renouvelable/non boostée même avec Pic II, sources natives et référence d'objet non possédée, 2.6499/2.6501 de portée réelle et vraie mer après geste natif, invalidation J5 à succès et à refus, cinq anciens carnets byte-exacts. Les 81 lignes contiennent assertions, résultats, digest des vrais carnets lisibles. Le test de succès J5 utilise une remise ABA purement diagnostique des seuls champs changés pour montrer que le devis demeure périmé même lorsque les octets redeviennent égaux; aucun chemin gameplay n'est simulé par cette remise. Deux erreurs de fixture ont été rectifiées sans modifier une assertion produit : Goulet ne contient effectivement que sa réserve de pierre (pas de fibre), et la repousse native ne se lance qu'au passage d'une seconde entière (due-.01 avec dt .02).

## Frontière future autorisée, pas d'API de récolte libre

Le socle courant réalise : `gather` invalide d'abord le devis local, `gatherPlan` refuse en mer, choisit par `reach` le node vivant le plus proche de la rive active, vérifie souffle, puissance/renouvelabilité, stock, puis commit exact débit souffle/node, crédit sac et repousse. `gatherPlan` sert également les vérifications de disponibilité ; doit rester pur et sans mutation.

Le refactor minimal suivant, à autoriser séparément, extraira uniquement le plan et l'application **du courant** dans un helper interne partagé, sans exporter une fonction acceptant un `Node` arbitraire, sans changement de sélection, ordre des refus, invalidation, messages, données ou modules ordinaire. Comparer intégralement ces trois JSONL avec les nouveaux résultats puis relancer tests historiques et natif/build.

Une phase de raccordement Massif distincte exigera un propriétaire vivant/validé et une epoch courante (pas un second moteur, ni un callback de validation fourni arbitrairement). La seule façade publique de gameplay serait une commande de récolte Combe sur cette identité, sélectionnant elle-même le **vrai node** par le pied en trajet moored, la portée/visibilité native `reachNativeCombe` et l'identifiant demandé ; la transaction ne prendrait pas un Node externe en paramètre public. Un ticket de sélection autorisé et court, lié au propriétaire/session/world exact et au node exact contenu dans ses nodes natifs (mémoire/epoch de propriétaire, pas un jeton JSON forgeable) est réévalué à commit et consommé une fois. Les appels sea/hors propriétaire, ancien epoch, detached/fake node, sélection changée, copie concurrente, annulation ou session inactive ne peuvent rien récolter. La frontière d'autorité est le vrai owner/codec et sa transition, non le nom d'une fonction JS privée. Un module interne n'est pas une garantie de sécurité contre un JS arbitraire ; n'exposer aucun accès direct au Node/commit dans le host ou UI. Même State canonique et même invalidation locale, aucun déplacement de joueur/region, aucune duplication de politique de ressources, aucun export de l'ancien helper.

**État** : baseline sources et sorties uniquement, aucun nouveau moteur, aucune activation. No-go pour l'extraction tant qu'elle n'a pas son autorisation distincte et pour le raccord Massif tant qu'il n'a pas sa propre recette.
