# Phase 3 – A0, checkpoint 28 décembre 2026, 09:49 CET

Version publique .144 cd4a17d61e99df5f0142d5013cbc7f3f53e385a3 inchangée. Boucle poursuivie jusqu'à achèvement des corrections validées, sans le précédent arrêt de 24 h.

## LAB : nouvelle intégration vérifiée
963e3341f4f95110c5c53239e4c5d26d707b9296, arbre c2907640bdca562377cb86157383d10fe0bc1b52, parent e6b5f4d. Exactement 14 chemins produit/tests, arbre src a193abf159d51e8a7627186fa7b795e3acbb3fae, tests dfcb6e6af0b58a69f44e309599a0474cf07aba48.

Qualification [52257637600](https://github.com/FabienROSIER/Duskvarn/actions/runs/52257637600), aggregate job161609745349 : 2 150/2 150, 378 fichiers sans omission ni doublon, zéro échec/annulation/ignoré/todo ; 65 contrôles et deux builds, inventaire 762/239. Chromium réel parcours complet 4/4 [52253527659](https://github.com/FabienROSIER/Duskvarn/actions/runs/52253527659). Cause de l'ancien échec : échéance du banc de tests CPU dépassée sous concurrence, répartition exacte sans assouplissement. Aucun accès public nouveau.

## Candidat suivant
Produit uniquement 869c0f47112359d3e304d76c521543eee70c0e26, arbre 2f2553c1cd9ed68fa0583f5f4802b016ad59e721, 25 fichiers par rapport au précédent LAB, 383 fichiers tests. Qualification combinée [52258027910](https://github.com/FabienROSIER/Duskvarn/actions/runs/52258027910) : 10/10 Chromium, 22/22 natifs (404,754 s), 65 contrôles, deux builds. Défaut du parseur post-test uniquement ; preuve originale artifact18035960327, SHA256 909cc27b4cbe12cba59f77cb613ef2a31de3f53702886bc4d8ca6586dc1e24f6, [vérification indépendante réussie 52259313208](https://github.com/FabienROSIER/Duskvarn/actions/runs/52259313208), compte exact 22/22 zéro échec. Tests indépendants supplémentaires fermeture pendant réparation/cross-brand/stale owner : 4/4 [52259185047](https://github.com/FabienROSIER/Duskvarn/actions/runs/52259185047).

Cumul intégral propre du candidat combiné [52259548433](https://github.com/FabienROSIER/Duskvarn/actions/runs/52259548433), commit c340831cb47676d33dc71b79c134f7ad9664c436, source tree 4f8bc001cff65695368954df0054f62d9fd10e04, tests 8c5b9b16f5dac0369ea6f8ffd4bcfdc6854d4fee ; 383 fichiers exactement une fois, 2164 tests attendus, huit groupes. Attendre la preuve agrégée avant LAB. Reparenté sur 963e334 lors de l'intégration, sans diagnostics.

## Autres candidats isolés
- Construction toit/foyer f4ad142c8d2466fc92ed3961738b2c4b12e58967, 6/6 natifs avec vrai rayon, devis, coûts, deux paiements, refus de caméra périmée ; [Chromium 52259060230](https://github.com/FabienROSIER/Duskvarn/actions/runs/52259060230) en cours. Cape et vrai rafraîchissement du point de pose à qualifier. Interface dédiée en chantier.
- Historique et archive immuable fd00dea285c2abfc8964c250f963bff85ae5ab97, 19/19 +4 natifs et Chromium7/7 [52257774031](https://github.com/FabienROSIER/Duskvarn/actions/runs/52257774031), aucun lien automatique. Copie Dent explicite 868768f66b4c84bf3df417691a6cd6c20c425bee, 7/7 natifs, navigateur en cours.
- Emprunt ordinaire f4387f8afaacbcd36dd95202d64fc0a1aa3638a9 : vrai même lease/session, ancien claim retire et nouveau vrai premier rendu, zéro écriture ; Chromium5/5 [52257974950](https://github.com/FabienROSIER/Duskvarn/actions/runs/52257974950). Défaut réel provider tardif reproduit puis corrigé, Chromium1/1 [52259416591](https://github.com/FabienROSIER/Duskvarn/actions/runs/52259416591). Contexte WebGL perdu/restauré reproduit ; garde d'invalidation candidate. Union durcie 9aca4d2f59c693d92270c0637043bf91de2a6cc8, campagnes en cours. Sauvegarde/fermeture réelle et réentrée Dent, puis HUD ordinaire normal et tests d'usage, restent à réaliser.

A0 reste incomplet ; A1–A7/A9 suivent dans l'ordre. A8 papier seulement. Aucun test humain ou bénéfice FPS revendiqué sans preuve.
