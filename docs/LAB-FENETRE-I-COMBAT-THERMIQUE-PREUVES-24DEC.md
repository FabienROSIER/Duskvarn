# LAB — contrôles complémentaires de combat et froid, Mur à fenêtre I

**Périmètre :** tests natifs ciblés uniquement, sur le socle `185960c37b5ba82f392ba4ff0dd07e95dccc9250`. Branche séparée `lab/window-wall-i-mission-combat-extra-24dec`, source finale `a0bb6bfa10605fa79a5063a3dd7f95e25cf20b66`, fichier `tests/construction-window-missions-extra.test.ts`, blob Git `ceb4365bf236489962443033d691f2d2ba487577`, SHA-256 source `cd759b2e5fc67a738a1e992798a07f0651a8181b71116d4eb67e2c860c0ab18f`. Aucun changement runtime, modèle, CI ou branche de production.

## Méthode et corrections de fixture

Commande cloud (CPU4 exclusif) : `taskset -c 4 node --experimental-strip-types --test --test-concurrency=1 tests/construction-window-missions-extra.test.ts`.

- Première source `55caabc66e7a3caa6a05ee7c732403735a64cc02` : 3/5. Lisière et les deux cycles thermiques sont verts. Le témoin mur plein Fend-Sel échoue avant la fenêtre : la pose était tentée à 0,7 m du joueur (garde historique de 0,9 m). Patelle : aucun témoin d'attaque avec paroi légalement payée trouvé dans la recherche bornée.
- Correction du seul montage Fend-Sel : payer la paroi depuis une stance légale puis préparer la stance d'attaque séparée ; conserver les trois contrôles, le prix réel et les mêmes assertions d'attaque. Deuxième exécution : 4/5, Fend-Sel vert. La recherche Patelle affinée avec stance de pose distincte n'a toujours pas produit de témoin légal. Ne pas inférer une impossibilité universelle à partir de ce seul terrain.
- Patelle : réutilisation de la fixture de crête déjà mesurée (établi voisin de fixture seulement, aucune paroi fictive injectée). Vérification du refus natif mur/porte/fenêtre dans la réserve, conservation octet pour octet du carnet, puis vraie attaque de la Patelle et perte de PV identique à la partie témoin. **Aucune affirmation d'attaque au travers d'une fenêtre pour la Patelle** ; ce test démontre la préservation de la mission et de son combat sans fenêtre dans la zone protégée.

| Exécution | Résultat | SHA-256 du journal brut |
|---|---:|---|
| Initiale | 3/5 | `fc888cf171365026095fca48468380a8d351eef7b7a4b9455713431ed519897f` |
| Après correction de la stance | 4/5 | `91075e439d5fa1cc9ede506f7012e7d2d560ad8b135443a6521dff7715da3e44` |
| Source finale | **5/5** | `900e3cba7f533d6eb243ac68a3c53fa8e4404a569036b5822dd7feef7ef960f6` |

## Résultats finaux mesurés

| Témoin | Résultat | Durée |
|---|---|---:|
| Fend-Sel : fenêtre payée / terrain libre / mur plein payé ; attaque native et PV | PASS | 56.370033 ms |
| Lisière diurne : fenêtre payée / terrain libre / mur plein payé ; répit natif | PASS | 12.883958 ms |
| Patelle : crête réservée, refus sans mutation, attaque native conservée | PASS | 348.836015 ms |
| Goulet, pluie : vrais pas du moteur, température et PV, contrôle mur plein positif | PASS | 221.492863 ms |
| Goulet, nuit sèche : mêmes contrôles thermiques effectifs | PASS | 218.582194 ms |

Total runner : **1664.3162 ms**, exit 0, zéro échec, skip, cancel ou todo. La fenêtre n'hérite pas du bouclier d'attaque du mur plein pour les deux situations réellement testées, ni de son avantage thermique dans ces deux situations de météo. Les objectifs/guidages sont conservés par les témoins météo. Pas d'exécution navigateur, de validation du rendu ou de revendication de qualification globale.
