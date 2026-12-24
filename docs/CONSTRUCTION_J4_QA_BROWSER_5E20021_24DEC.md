# J4 — qualification navigateur, branche LAB exacte 5e20021 (24 décembre)

**7/7 GREEN** sur GitHub `5e2002187638ab66acce7a408082482f27426295`, arbre `7f8808356df5818107427acaf0805103582ad5e5`, descendant exact `2f048ff0e62db0c6bc3dc59b7c23af5f0b0e60ee`. Checkout détaché vérifié, code/test source inchangés pendant la campagne. Cette preuve ne qualifie ni le cumul .128 ni une version publique .127. Aucun déploiement.

Cloud Dot exclusivement ; Chromium cloud 158.0.8127.0 et logiciel SwiftShader, Node 24.24.0, Playwright 1.66.1. `npm run build` (typecheck + Vite) GREEN. Ports uniques 49286–49292, sept processus Playwright indépendants, 1 worker, 0 retry, aucune répétition de scénario raté ni sélection cachée (`--forbid-only`). Session Chrome libérée dès la fin. Fixture synthétique seed118 avec stock de départ et atelier déclarés, vrais `place`, `manage`, puis chargement initial via carnet; aucune mutation d'état après démarrage. Une horloge virtuelle est utilisée **uniquement** dans le scénario distinct d'expiration du transport GLB, comme dans le test source ; **jamais** dans les deux chronos de débit ni les parcours tactiles. Les traces brutes et carnets ne sont pas publiés.

| Cas, ordre exécuté | Temps test mur réel | Résultat |
|---|---:|---|
| Débit II sous auvent aligné, chrono réel | 80.003 s | PASS |
| Débit II extérieur historique, chrono réel | 78.951 s | PASS |
| Tactile portrait 320×480, auvent puis scierie | 25.320 s | PASS |
| Tactile paysage 844×390, scierie puis auvent | 41.755 s | PASS |
| GLB auvent neuf refusé, aucune dépense, retry distinct | 17.187 s | PASS |
| Auvent possédé, transport en attente/timeout, reprise du même carnet | 5.806 s | PASS (horloge de transport contrôlée, pas une mesure humaine) |
| Débit couvert, transport interrompu, reprise puis durée annoncée | 12.518 s | PASS |

Les sept rapports JSON originaux ont `expected=1`, `unexpected=0`, `flaky=0`, `retry=0`, chaque cas passé. Total des durées murales Playwright tests 261.540 s (somme des durées des sept tests, hors préparation et runner). Total runners 275.097 s. Tous les journaux et 11 PNG originaux présents dans [`proofs/j4-5e20021-24dec`](proofs/j4-5e20021-24dec/) ; empreintes SHA256 dans le même dossier. Aucune image redessinée.

## Deux chronomètres véritables et distinction temps réel / temps simulé

Fixture scierie II (surcoût amélioration historique) ; couvert aligné au vrai socket, transport GLB réel, extérieur sans auvent. Avant lancement, libellé exact prévu (20,25 s −10% vs 23 s arrondi UI, **22,5 s exact moteur**). Après vrai clic, consommation exactement 3 bois, `production.remaining` exact 20,25/22,5 au départ. Après fermeture du livre, jeu actif et attendre le vrai geste HUD `Retirer 3 planches de la scierie`, bouton activé. Aucune avance virtuelle, aucune injection de temps/stock. Avec cette charge de rendu cloud, l'écoulement simulé est plus lent que le temps mural ; pas de prétention de jouer à vitesse nominale sur PC client.

| | Durée lot native verrouillée au démarrage | Temps simulé réellement enregistré après HUD + Pause/Sauvegarder | Temps mural jusqu'au vrai geste prêt |
|---|---:|---:|---:|
| II couvert | 20,25 s | 21,52 s | 46,67 s |
| II dehors | 22,5 s | 23,70 s | 50,17 s |

La sauvegarde explicitement confirmée « Partie enregistrée » a le lot mûr, `remaining=0`, `start`/marqueur inchangés, aucun changement de sac ni planches produites collectées depuis le début. Après Reprendre puis Camp : `Récupérer ×3` activé, capture réelle avant geste, clic, exactement +3 planches, aucun autre débit, lot effacé, bouton disparaît, aucune erreur JS. Sous auvent lot couvert marqué et libellé durée −10% verrouillée ; dehors lot historique sans marqueur. Le temps mural n'établit pas une accélération exactement 10% de la machine réelle (charge GPU logiciel variable), mais le temps natif exact verrouillé et la maturité réelle sont confirmés.

![Couvert, lot réellement mûr avant retrait](proofs/j4-5e20021-24dec/debit-mur-couvert.png)
![Extérieur, lot réellement mûr avant retrait](proofs/j4-5e20021-24dec/debit-mur-exterieur.png)

## Autres preuves

Deux ordres de construction en vrai tactile et vrai socket (coûts exacts, pas d'injection), déplacement joystick jusqu'à atelier, lot I 40,5s −10% démarré, vrai modèle actif et voiles visibles au-dessus de scierie puis retour à opacité hors portée, rechargement réel du carnet. Transport neuf avorté : bouton interdit/coût nul puis URL retry=2. Transport ouvrage existant : timeout contrôlé, aucun pied invisible collisionnable en jeu (pause et reprise impossible tant qu'indisponible), carnet initial et secours byte-identiques, reprise modèle original. Transport couvert interrompu : pas de lot ni paiement tant que modèle indisponible, après retry réel démarrage et −3 bois avec marqueur couvert.

![Aperçu ancrage auvent puis scierie](proofs/j4-5e20021-24dec/apercu-ancrage-auvent.png)
![Débit couvert réel, vue latérale](proofs/j4-5e20021-24dec/debit-sous-auvent-vue-laterale.png)

Borne : pas de retest du cumul intégrant les autres capacités, pas de nouvelle preuve navigateur pour retrait de l'auvent en cours de lot (déjà couvert par tests natifs de J4), pas de sortie de LAB.
