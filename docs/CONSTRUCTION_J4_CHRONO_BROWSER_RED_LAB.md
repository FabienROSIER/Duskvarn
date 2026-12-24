# J4 chronomètre navigateur : RED de mesure, correctif de test isolé

Source runtime exacte `2f048ff0e62db0c6bc3dc59b7c23af5f0b0e60ee`,
arbre `c499ea99f118898471efa10497a4e85339eaa102`.
Build et sept scénarios inventoriés. Navigateur cloud réel,
un worker, zéro retry, arrêt au premier RED, aucune modification
durant l'exécution.

- PASS 14,7 s : transport GLB coupé, aucun démarrage/paiement,
  URL de retry distincte, durée affichée 40,5 s sous auvent.
- RED 1,8 min : chronomètre II couvert, avant collecte. La durée
  verrouillée initiale exacte 20,25 s et le coût initial ont passé.
  Le polling de la seule sauvegarde périodique a expiré à 90 s.
  Valeur reçue du dernier carnet: reste 1,2833333333505834 s,
  donc t-start=18,966666666649417 s. Trace réelle: 31 lectures de lot,
  première t-start=0 à 32169,67 ms monotone; dernière à
  123619,871 ms (91,45 s réels). Aucun temps virtuel.
- Pas de preuve que le lot vivant avait effectivement terminé:
  `reducedMotion:'reduce'` immobilise la lame indépendamment
  du progrès. Ne pas interpréter `data-scierie-lame=immobile`
  comme signal de maturité.
- Extérieur II et quatre autres scénarios non exécutés à cause
  de l'arrêt volontaire. Ne pas annoncer 7/7.

Le moteur `src/main.ts` accumule le pas fixe 1/60 seulement
pendant le jeu actif. La sauvegarde périodique est déclenchée
après >4 secondes *simulées*, ce qui peut être nettement plus
long en temps réel avec le rendu logiciel du cloud. Le test
initial ne pouvait distinguer un lot vivant mûr d'un carnet
périodique antérieur.

## Nouveau protocole, sans accélération ni setter

Même démarrage natif et assertion durée exacte 20,25/22,5.
Après fermeture du carnet, observer le véritable geste HUD
`Retirer 3 planches de la scierie`, issu de `readyStation`
seulement si `production.remaining===0`, acteur à portée.
Mesurer le vrai temps réel jusqu'à ce geste. Ouvrir Pause,
demander explicitement Sauvegarder et vérifier la confirmation
visible. Relire le carnet: t-start≥durée exacte, remaining=0,
lot et indicateur couvert inchangés, coût exact, aucune planche
encore récupérée. Si cette sauvegarde *confirmée* garde un
lot non terminé, c'est une vraie erreur et non un délai de
polling. Reprendre puis Camp, vrai bouton Récupérer ×3,
collecte exacte unique, stock et carnet contrôlés. Budget mural
augmenté pour le rendu logiciel, aucune modification de durée
native ni d'assertions métier. Correctif uniquement test;
nouvelle exécution nécessaire, pas de déploiement ni publication.
