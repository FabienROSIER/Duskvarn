# J6 LAB — démontage direct du casier au sol, preuve RED (25 décembre)

Parent exact 890d53123b89b6cd22d34b52f49c6c1fb1b26040, arbre 5b51967a29963a4a99fe546f325830ea8067c980 (transferts directs déjà corrigés). Test ajouté uniquement, blob 093e3453484610f59455cfefea556e1949f97cfb. Même site seed42, casier vide payé au sol (-21,6.5), L fixe fixture synthétique mais codec et opérations réels, 4 balayages bloqués landing:high-slab depuis (-23,9.1), détour (-23.4,4.9) 4/4 libre. Aucune activation.

RED **4/5**: `manage(live,boxId,'remove')` à travers la dalle réussit et rend «3 bois · 1 fibre», au lieu de refuser avant mutation. Les quatre contrôles positifs réussissent : détour vrai refund unique, no-J6 identique ancien refund, casier supporté bloque en position invalide et accepte au détour avec plancher conservé, casier non vide refuse même au détour jusqu'au retrait. Durée2816.358 ms, log SHA256 0e7f1590121cb2c9d00a21c8fb44964a0d5a334de773f31d052f3626812c28ba.

Cause : manage/remove teste encore `b.support` seul; connecter uniquement ce démontage direct à la garde commune, préserver l'ancien support, le refus casier non vide, limites de remboursement et autres gestes. Aucun changement dans constructionPayment, scierieCratePayment, J5, playback ou paiement J6. Pas production.
