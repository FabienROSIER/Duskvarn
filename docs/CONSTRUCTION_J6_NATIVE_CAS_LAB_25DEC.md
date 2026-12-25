# J6 LAB — CAS de devis natif, témoin de mutations existant (25 décembre)

Source `a4bab6f85826539a775a5aa1986e8e10a9666945`, arbre `f58ef34963c5ce8ed463423d482238074e0db944` (recalculé sur la copie testée), parent cumul CAS + correctif casier `062b531241e8578eae37cd5820ebd42eb73a2221`. Quatre chemins seulement : world.ts blob `7cc37b25cf9aad636913784f4b74c996e6e4f439` (+20/-2), nouveau wrapper blob `0cffc196dd90d017a21bf0abe06bbffd793f310e`, test blob `f6d7e2325552938349a0174e5cbc1c10720181d7`, plan `14f4357288e13e2cbb3aaa85c363f96a42904e7a`. Aucun paiement, aucun import main ou renderer, aucune nouvelle capability ni changement State/codec.

## Contrat et preuves réelles

- Les deux contrôles du devis natif historique sont désormais partagés par le nouvel adaptateur : même acteur au sol Rivage/Établi II, même terrain/protection `j2Protected` et garde géométrique native `j6NativeGuard`. Aucun coût/stock/hauteur fourni par les boutons. Seulement premier D/L, records J6 déjà présents et autres intentions refusés. Le résultat CAS reste un **candidat pur**, jamais appliqué.
- La révision dépend du témoin opaque `localSupplyEpoch(s)` déjà détenu par le vrai moteur J5, sans modification de l'invalidation ni de J5. Nouveau wrapper par propriétaire exact, révisions privées attribuées monotonement aux nouveaux témoins; compteurs sûrs. Les octets de sérialisation natifs et les faits JSON State complets sont comparés; aucune écriture de State. Clone identique, départ/retour de propriétaire, annulation et réutilisation sont refusés. Flux J5 authentique : ticket de planche reste valable après lecture du témoin; historique aller-retour du stock continue à invalider lui-même ce ticket.
- Fixture seed42 : vrai établi amélioré/actions atelier; vrais devis D et L (coûts natifs correspondants) et datum égal au candidat; aucun sac/atelier/serial/record changé. Vrai casier au sol payé à (-4.474873734,-18.525126266), joueur (-1.474873734,-17.525126266). Dépôt puis retrait du bois par **vrais appels natifs**, même carnet ET JSON State avant/après, ancien jeton refusé sans appel explicite d'invalidation de test. Contrôle causal révision constante sur **mêmes** entrées/commande : candidat pur erronément accepté; raccord natif : refus. Un `step(0)` et une commande native refusée invalident aussi sans octets modifiés. Vrai mur payé sur emplacement D, devise native et adaptateur refusent; contrôle pur à garde neutralisée accepte, attestant l'invocation de la garde réelle.
- Transport de modèles reste un port abstrait de confiance : tests fournissent des **reçus synthétiques explicitement étiquetés** (aucun vrai GLB déclaré prêt). Absence/génération modifiée refusées. Nécessite raccord futur au chargeur authentique et à la projection réellement montée, sous même owner/pose/stage. Aucune activation.

## Limites testées, non cachées

Le témoin invalide les commandes déjà branchées sur J5, pas toute mutation par ailleurs. Les chemins `discover`, `stepSeaThermalVitals`, affectations directes de `cameraMode` / `condition` et changement de session/charger doivent être revus dans une future transaction. Un changement simple de `cameraMode` hors wire est vu par les faits JSON, alors que le contrôle causal **A→B→A** de ce même champ sans hook revient aux mêmes octets et témoin et permet toujours un candidat pur. Trace ci-dessous; aucun débit, aucune revendication d'epoch exhaustif. Le RAF appelle `step`, même sans déplacement : une vraie confirmation future doit lier le geste à une transaction synchrone fraîche (ou un gel explicite), pas un ticket tenu plusieurs images et payé ensuite. Le casier directement au sol dans une fixture J6 est un défaut distinct en cours d'étude (le garde intégré précédent ne concernait que les casiers supportés), donc pas de permission d'activer le J6.

## Qualification exacte

RED module absent observé puis 5/5, renforcé 6/6 avec contrôle causal de mur payé. Suite native **1183/1183**, 0 fail/skip/cancel, 202916.703 ms CPU0, 1177 historiques +6. CI 31+22+7=60/60. TypeScript strict et Vite build exit0, **83/83 fichiers dist bit-identiques** à la base casier corrigée : aucun nouveau JS de jeu. Ancien lecteur .131 exact `63eb7ed...` vérifie 4 blobs, v6–9, 16 permutations corpus raw/backup, 0 écriture, preuve bit-identique à P1c; un dossier d'une autre version a d'abord été correctement refusé sur hash avant le replay exact.

| sortie | SHA256 |
|---|---|
| RED | 7a1955249a0e38c64a29ff09043b14525da110cd9ca5575d6af2b9fec470dfc3 |
| 6 ciblés | 590fdebfc70e9f20dc8bd357a6a500c08201d0288018b51137273d5dee58830b |
| diagnostic révision | 5c2890dede860265b32f8c405b17724db9cd27eeaed90e867145fa573a971706 |
| full | 5cfdd5796dee1511120c91776d898a464c8afe5fafe8f6a8c7d959d1cc1a4c22 |
| CI | ba4ec02c4cb104fd51f8194d5402af7df46f9dfb12aed6e0fa459809e652ad18 |
| TypeScript | 459b5d10b23a18fa007fb51b8dd1281a38ed33a47d9642af476a41cbf529a820 |
| Vite build | 2f3dd623a789a76b53de429f87422e212dfc119f676d2189cd9c5c37d00c549d |
| ancien lecteur | 930437e1d9ff79294ba3ee3361b4d8d469d47a030cea7b49f10e6e56a355819f |

Aucun Chrome, main, PR, publication, version, achat J6, ni modification du lecteur ou des carnets utilisateurs. Le diagnostic JSON joint décrit exclusivement des fixtures synthétiques sur vrais appels natifs.
