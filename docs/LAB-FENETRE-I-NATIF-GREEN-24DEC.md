# LAB — Mur à fenêtre I : implémentation native, preuves et limites d'intégration

24 décembre 2026. **Tranche native isolée**, sans modèle exposé, sans PR, sans merge et sans mise en production. Branche `lab/window-wall-i-native-24dec`.

## Provenance

- Étude prospective exacte `93b023cf8919909d6d300a706a5756bde03f264b`, candidat .129 `64acf66a7b5ab596c239716fa05064c0ba99205d`.
- Tests-first corrigés `5fb2bebce8afff4577cd9db454adf39075431061` : 25 tests, 2 pass/23 fail attendus, SHA-256 journal original `dd820f6b9cdc7f85cd81fdc6877c8e8051f3098dc4d132190fd456ad83e9e999`. [Preuve RED distincte](https://github.com/FabienROSIER/Duskvarn/blob/lab/window-wall-i-red-contract-24dec/docs/LAB-FENETRE-I-RED-MESURE-24DEC.md), commit `2b873ee0b2c354d804f00bea07c747ccd1285ad9`.
- Implémentation majeure `185960c37b5ba82f392ba4ff0dd07e95dccc9250` (parent `5fb2bebc`), arbre `764416286035aa64a38269970cc6579770d997b7).
- **Candidat source natif vérifié, avec compléments** `aa694ccdd0fcb8ffecc873a2fa0bf53a7540cd66`, arbre `5b39134c82567bbea1beeffad392ebaef9408d0b`. Commit parent `185960c3`, seuls `src/main.ts` (garde), `tests/construction-window-wall-carnet.test.ts` et le nouveau test complémentaire changent.
- Compléments indépendants combat/thermiques exacts `a0bb6bfa10605fa79a5063a3dd7f95e25cf20b66`, blob `ceb4365bf236489962443033d691f2d2ba487577`, intégré sans altération.

## Contrat effectivement implémenté

- `fenetre`, Mur à fenêtre I : prix natif 4 bois + 1 fibre ; garde établi, débit/appoint existants, démontage et restitution ; pas d'upgrade, production, ferrage, support plancher ou montée.
- Catégorie physique `paroi` ; `paroiFixe` permet les appuis de meuble/triangle sur la fenêtre, sans classifier la porte comme mur fixe. Même empreinte, repère orienté, garde de sol/pente/pieds, collision joueur/créature et réservations que les parois. Les intersections existantes mur/mur sont inchangées ; les nouvelles paires avec fenêtre exigent coïncidence d'extrémité pour les jonctions chevauchantes autorisées (angle fixe aigu ou alignement collinéaire), sinon test des véritables contours.
- Aucun ajout à `wallBetween`, `courantCoupe`, `furnitureBody`, `warmth` ou protections Mur II. Même logique de portes, foyer, toit, missions et objectifs.
- `construction-window-wall.v1` en fin d'ordre canonique ; présence réciproque, structure de module stricte et identifiant attribué, pieds secs, plafond, coexistence native et annexes v7–9. Un carnet I sans porte ni Établi II déclenche quand même v6.
- **LAB sans pièce visible** : le catalogue exclut explicitement le plan jusqu'au vrai modèle. Le rendu ne présente ni faux mur ni faux fantôme de fenêtre ; le type est indisponible. `readCarnet` bloque reprise si principal OU secours contient le token fenêtre, interdit rotation et fallback ; `main.importCarnet` refuse AVANT écriture, `validSnapshot` exclut ce type, `begin/save` protègent aussi en profondeur avant affectation/écriture. La lecture native et les tests peuvent l'utiliser ; aucun joueur ne peut l'introduire ici par import/reprise. La phase d'intégration doit remplacer ce veto conservatoire par l'état réel du modèle strict, non le supprimer sans garde équivalente.

## Preuves ciblées

Cloud isolé, Node v24.24.0, affinité CPU3–4. Source archive .129 SHA-256 `4fe2852ac01ecc0a9d77f4b96009066f0094b7a1fd9b22cceef67a79fc329795` et fichiers issus du connecteur, hashes Git vérifiés. Les deux tests historiques de catalogue/icône restent intacts.

| Étape | Résultat | SHA-256 journal |
|---|---|---|
| Première implémentation noyau | 25/25, 1955.762683 ms | `75675bb7fa64658272df70e1046f990d6fb806417afad092b5c198b085158400` |
| Tests supplémentaires avant correction (lecteur sans modèle + sol/identifiant malformés) | 27/29, 2 RED ciblés | `598c4eabc0a5495c0c8908d91bedd6d18a8bb347847d53fbe3d8f6a1c98cd619` |
| Correction des deux RED | 29/29, 1952.761798 ms | `f7f0374b468789bee75ce33674abd8895bed52d330e8a187593908b77edd5c9b` |
| Garde mission Cité/ponton/levier/contrepoids/tronc/J3 | 33/33, 2438.142312 ms | `504d742e1a21b73e708358342d5498eec5e3ee17b401ba839f1249227301f513` |
| Compléments cumulés sur `aa694cc` | **40/40, 3416.823851 ms** | `26a7ee15a13c6e6631885cfb9faf081dd5c92cc2ba8ae59985051b99db59bb9b` |

Commande ciblée :
```sh
taskset -c 3,4 node --experimental-strip-types --test --test-concurrency=1 \
  tests/construction-window-wall-native.test.ts \
  tests/construction-window-wall-carnet.test.ts \
  tests/construction-window-missions-extra.test.ts
```

Vrais cas supplémentaires : triangle à 90° réellement posé entre mur et fenêtre, établi réellement adossé ; fenêtres/portes/murs se chevauchant hors joint refusés sans débit. Liaison J3 construite, emplacement valide avant extension et refusé après, casier porté dernière approche refusée et retrait intact. Cité et ponton Aulnaie (action native Amarrer), levier/contrepoids (soulever/poser réels), tronc debout, cales et crête préservés.

**Dernière approche de cale hors exclusion simple** : Goulet seed233, six ouvrages natifs payés (établis et scieries), point fenêtre exactement à 3,75 m de la cale (au-delà de 3,35 m), angle π/2 ; porte témoin et fenêtre refusées pour « Laisse un passage libre à la cale. ». Suppression native réelle de la scierie `pose-2` ouvre une autre approche, autorise la fenêtre. Les deux versions peuvent réellement Rembarquer et passent `atSea=true` ; refus initial conserve les octets du carnet.

**Voile initiale** : seed42, fenêtre payée sur le côté du refuge à (-1.65,+.3) par rapport à son pivot, rotation π/2. Le vrai parcours à pied entre sous la roche ; tant sans feu qu'avec le foyer réellement posé, préparations/objectifs égaux au témoin sans mur. Deux copies choisissent chacune une fois toit libre ou treuil, mêmes résultats natifs, sac intact, vrai accès et carnet byte-identique à la reprise. Aucun changement de `choose` ni de mission.

**Combat/thermiques (agent indépendant)** : vrais témoins payés fenêtre / mur plein / sans obstacle pour Fend-Sel et Lisière ; mesure HP/phase, pas simple label ; comparaisons HP/temp réelles à pas de simulation humide et nuit sèche, au Goulet également. Pas de placement fenêtre légal à portée d'attaque près de la Patelle obtenu dans la recherche bornée : le cas teste l'interdiction de crête sur témoin légal et le vrai coup/HP de la Patelle, pas une preuve inventée de façade fenêtre en combat illégal.

## Ancien lecteur : preuve réelle séparée

L'ancien code extrait sur le cloud a été comparé blob à blob avec le candidat .129 (identique au parent documentaire) :

| Source | Blob ancien vérifié |
|---|---|
| `src/world.ts` | `cfe8cbda11862d761c872547073395895200d3e9` |
| `src/cloches-session.ts` | `a061b284977ee4d449712db11a2ff61f66dbb7c0` |
| `src/carnets-accueil.ts` | `2ecfe4afbfecf6486050ef2b2a16e4b42999340a` |

Génération d'un carnet v6 I par vrai achat natif sur seed42. Pour les annexes v7–9 historiques, même pièce persistante payée I transportée dans le monde Rivage dormant (fixture explicite, pas de fausse pose depuis une excursion) ; nouveaux lecteurs rechargent et réécrivent exactement leurs octets.

| Version | SHA-256 carnet I | SHA-256 témoin ancien |
|---|---|---|
| 6 | `dfd2d2ac3092815ea156e6b6f0ce26eef4134a483b52eed3aec99a7938d03ee7` | `b72386761a1cc037e6447d48fec64f5ce7451fd185c3972577613e883e299473` |
| 7 | `ee659f8462ec0bfab1ee4fdec34ae08011e25dd172be445bdd74e5d8fada2a70` | `7d4f21d4d47e63ebdd3e756bd73a5a4cc4fd9c65ef592842c168d4d6f6e50b53` |
| 8 | `83446c68b4d13d29fd8b047cd6b1221681d60c094a14dda7d0b3758df728c316` | `c0b7f1e0d30747983f6490297e541405f5b43dfbe3281acb7f8687f23aef3fa9` |
| 9 | `fbd1bf403b06ae613cbb66fdddd89f786cb36f2d51d9816a00995dde8b9112b3` | `29e7a09b5c4188f014833e8a4aa77110d39fcfdc4bbda05c8a17f6f3f7af8562` |

8/8 permutations (I principal/ancien secours et inverse pour chaque version), les anciennes fonctions `futureCarnet` et `futureClochesSession` signalent vrai, `restore/readClochesSession` refusent, les deux modes `readCarnet` renvoient `future=true, state=null, selectedRaw=null`, rotation interdite des deux valeurs et octets principal/secours inchangés. Le journal de 8 lignes a pour SHA-256 `47787466a715f060728bb2a3b1bd057295f6d952fe9d16903041ed5147ea3a63`. Ce test utilise réellement le lecteur précédent ; aucun navigateur ni faux lecteur recopié dans le nouveau code.

## Suite native entière et build

```sh
taskset -c 3,4 node --experimental-strip-types --test --test-concurrency=1 tests/*.test.ts
taskset -c 3,4 npm run build
```

- Suite complète native : **1 011 tests, 1 009 passés, 2 en échec, zéro skip/cancel/todo**, 123532.728314 ms, exit 1. SHA-256 journal `5498c0f8273d129df570b5eac1d9afc83a8882dd994f32fc005b25c5646762c5`.
- **Deux seuls échecs attendus de la tranche non exposée**, conservés strictement sans changement : `tests/construction-catalogue.test.ts:19`, « familles de vrais plans : exhaustivité, prix natifs et aucune section vide avant Établi II » (10 entrées visibles historiques vs nouveaux coûts natifs incluant fenetre) ; `tests/ui-pictos.test.ts:7`, « each building plan has a matching, decorative, distinct SVG symbol » (symbol fenetre absent). Aucun nouveau test masqué et fenêtre bien présente dans les coûts énumérables. Le futur lot asset/UI devra ajouter l'entrée et le vrai pictogramme, faire évoluer le compte exact sans enlever les identités historiques, puis repasser la suite totale et navigateur.
- `npm run build` (incluant typecheck strict) **exit 0**, SHA-256 journal `dc1fbb9c2224cb81668613e4d9b38e305ceb5d12045928efe5b65d61dfd74d94`. Seul avertissement taille chunk Vite, pas de blocage. Cette compilation ne revendique pas un modèle fenêtre visible ni un succès de la CI de production.

**Limites** : preuve native ciblée 40/40 valable sur le source exact ci-dessus ; gate natif global volontairement non vert tant que deux obligations UI authentiques restent non livrées. Aucune recette navigateur, aucun asset ou fallback prétendu, aucune branche de production modifiée. Les CPU 3–4 sont libérés. La fusion des phases native et artistique/loader/UI, puis leur recette réelle, est un chantier distinct.
