# Dent et Massif – reparent P0/P1a sur la .129 réelle (LAB)

25 décembre 2026. **Aucune activation publique.** Ce lot rend à nouveau compilables et testables les modules natifs Dent/Massif depuis le vrai socle public .129 ; il prépare le futur branchement Canonique P1b. Le monde de neige reste un développement isolé, sans nouvelle entrée, modèle ou route visible dans le jeu public.

## Provenance et périmètre

- Socle exact `770347086cb5279ba61ccead99b871efb752a9dc`; arbre Git recalculé indépendamment depuis l'archive `95dcfa9bcf91431ca6890a7f18bab598cb69e305` ; SHA256 archive `39cfc174c199b29bbe1af3e3e61a06b6cad671dfb661b9066d4b704d7f1cd2cb`.
- P0 ancien `51d438eecb212e7c72be8d052b3636759a9e486b`, P1a `e1816b7e9c5d7e6ff6661632dc77c80d176b5642`, RED documenté `aca86b85179625c6e55ba99357b1caab9fd9c399`, précédent refactor privé `3aac7561992e5c8d8a43985972d8ef24543396de`, preuve ancien Massif `7b34eb1bc997aaef47743b09e69ded9e1577b9e2` (son navigateur historique **ne qualifie pas** ce reparent).
- `main.ts` (`96ba298da1bd18d2136ff3681610526426d99e49`), `render.ts` (`a85d61d2a3ec98abbdbd80de6c8d2054f5393789`), `cloches-session.ts` (`a061b284977ee4d449712db11a2ff61f66dbb7c0`), `carnets-accueil.ts` (`2ecfe4afbfecf6486050ef3b2a16e4b42999340a`), `index.html` (`66c09f93b43513e7d842baa4b0582bbf87d7dd54`) et package/version inchangés. Aucun modèle Blender ou fichier de rendu ajouté ni remplacé, aucun nouveau scheduler. Le bundle ordinaire compilé ne contient ni `dent-nav.v1`, ni les messages de passe alpine/Combe.
- Ajout des modules natifs historiques nécessaires P0 (dont les magasins de paires, les géométries, la Combe et le Moulin) et des tests route/camp/slot. Le writer P1a est repris byte-identical `a0900f71e8da086e9a02760bcf72acf3e7143789` ; 4 nouveaux cas mixtes P0 s'ajoutent aux 6 existants sans modifier leurs assertions.

## RED → GREEN et transaction de récolte courante

La reproduction préalable échouait réellement à l'import de `expedition-massif-camp.ts` : `gatherResourceNode` absent, `regrowDelay` et `solidRadius` internes. Trois entrées de fichier échouaient avant leurs assertions, 6 ACK réussissaient ; exit 1, SHA256 journal brut `d08fb99575193220aa5fee188d72ca405d9b8063d1bb11a7b238b7a936ee344e`. Ne pas compter les anciens parcours comme verts avant correction.

Le correctif extrait **les règles de la .129**, pas un ancien moteur : `resource-gather.ts` contient exactement limite, libellés, tool/pick, solidité, délai, plan et transaction d'origine. Le plan est en lecture seule ; la transaction interne n'est pas une commande du module public `world.ts`. L'action ordinaire garde `atSea/reach`, l'invalidation du devis J5 avant tentative, et l'application immédiate. La Combe garde le vrai trajet à pied + portée + obstacle + sélection du node ; elle invalide aussi le ticket J5 transitoire et appelle la même transaction. Aucun déplacement de joueur ordinaire, remplacement de ses ressources ou duplication de politique. Le seul nouveau export ordinal est `invalidateLocalSupply`, qui supprime le ticket WeakMap sans toucher à la sauvegarde. Aucun retour de lecture d'éligibilité n'écrit de stock.

## Résultats mesurés (CPU cloud unique, Node 24.24.0, sans Chrome)

- 20/20 ciblés originaux (18,782 s) : 6 P0, 6 writer historique+ACK, 3 route, 5 camp. Vrais trajets 42 et 317, Goulet→Dent→Massif puis retour ; 11 bois / 5 pierre / 3 fibre récoltés localement, vraie toile + feu payés, santé finale 100 et zéro mort sur les deux allers-retours. Cinq révisions de paire après création, sauvegarde et relecture strictes. Moulin 42 débite 12 bois et restitue 12 planches sans second pas du monde. Test de mort séparé conserve la conséquence native, repousses à échéance et impossibilité de repousser à travers le camp payé. Journal [focused.log](proofs/massif-129-reprise/focused.log), SHA256 `8a8a9a94da095435c7ab10fd73a3f6fe8b3db8ab4b61bd2448945dead5b19ea4`.
- 4/4 nouveaux P0 mixtes, 10/10 P0 au total : fixture déclarée construite par vraies transactions .129 (triangle, support, auvent, J2/J3, sciage couvert ; 6 jetons exacts), au vrai mouillage du Goulet puis marche/voile natives jusqu'à la passe nord. Les wrappers v7–v9 utilisent les annexes réellement lues des fixtures historiques sans excursion active. Au départ du test le camp synthétique et les ressources payées remplacent le ledger du point de contrôle, pas un déplacement en jeu. Le P0 préserve tous les octets source et le `prior` exact dans la copie v11, aucun nouveau frais. Journal ciblé SHA256 `06c3bdd8e03ac6d34ebad670b456522bec663ed2ece8d0bcd57194388936ad4f`.
- Suite native complète finale **993/993**, 0 échec/skip/cancel, 155487,379925 ms. [native-full.log](proofs/massif-129-reprise/native-full.log) SHA256 `6ed35087a1a7be529590b5465ca64e42518eb22945d6bdf7c0958f275e7cae35`.
- 60/60 CI garde (31+22+7), TypeScript et Vite verts (82 fichiers dist, avertissement taille chunk historique). Inventaire Playwright **612 IDs uniques / 197 fichiers**; `--list --forbid-only` uniquement, pas de tests navigateur exécutés. SHA256 inventaire brut `71a133e24b7232e8b553d47a8a1de54aaabde4d60e5ed7b1e590a5048ec13455`. Les 612 tests du socle et leurs specs sont inchangés.
- 421 témoins différentiels **byte-identical** aux références mesurées hier sur .129 : harvest80 SHA256 `f360deac5cb7983972928bf437c563ef618e018cb28c7c76dfe2621a102437a0`, extended81 `1b0ca9563f1f4d96d85b07083f782ea30f31e4fc659b65d534c7c49fc5602e48`, recipe260 `45f7a4b3bee7b6c48f7d840ad8a2039d8fcd6b4c08e6cd6b2a5ebbfa5d2f48c7`. Comparaison `cmp` intégrale réussie, pas seulement digest.
- Vrai ancien lecteur .129 extrait séparément : v6, v7, v8, v9, chacun avec les six jetons de construction et passage réellement atteint, sérialisation identique. Pour chaque version 3 slots × 3 ordres de paire (v11/legacy, legacy/v11, v11/v11) = **36/36 refus préservés, aucune écriture**. Le lecteur LAB accepte le v11 exact. [old-reader.jsonl](proofs/massif-129-reprise/old-reader.jsonl), SHA256 `d190300f216b36b90544c19f99f36b0dc4bf89771059937b990f9e7a2c095e07`.

### Reproduction

```
node --experimental-strip-types --test --test-concurrency=1 tests/*.test.ts
python3 scripts/ci/test_pilot.py && python3 scripts/ci/test_promote.py && python3 scripts/ci/test_planner.py
npm run build
npx playwright test --list --forbid-only --reporter=json
node --experimental-strip-types docs/proofs/massif-129-reprise/oracle.mjs
node --experimental-strip-types docs/proofs/massif-129-reprise/extended-oracle.mjs
node --experimental-strip-types docs/proofs/massif-chantier-m4b/recipe-oracle.mjs src/world.ts
node --experimental-strip-types docs/proofs/massif-129-reprise/old-reader.mjs /chemin/checkout-public-129-exact
```

## Suite et limite

P1b doit encore orchestrer sur un owner canonique le consentement, le gel réel, le checkpoint writer unique, un ACK frais, et la création séparée P0. Aucun montage effectif ou transition active dans ce lot. La portée du retour Goulet avec toutes constructions et accès proches du quai doit être vérifiée dans la future intégration ; l'ancien test natif ne couvre pas toutes leurs combinaisons. Le renderer/UI/art et les tests navigateur 42/317 réels devront être reparentés/vérifiés, jamais activés juste par une URL ou une migration. Aucun résultat de longévité humaine revendiqué. La version publique n'a pas changé.
