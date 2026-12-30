# Optimisation de la recette Duskvarn (.146)

Base stable ff2ad3e738495cbd076ce5c2976c26caf67c9b69, publiée et 102/102 fichiers HTTP intègres. Aucun changement de jeu, aucun crédit payant, jamais le PC personnel.

## Arbitrage
- Réduire les tests, rallonger leurs délais ou masquer des retries : rejeté.
- Répartir uniquement le navigateur : utile, mais la dépendance moteur→build et la promotion obsolète subsisteraient.
- Retenu (accord Fabien 29/12 21h03) : dix lots de fichiers entiers équilibrés, exécution moteur et build/navigateur concurrente, promotion exacte corrigée ; garde publication conjointe inchangée. Fusion squash uniquement après accord de production.

## Garantie
Même ensemble de 788 parcours, 2292 tests moteur/413 fichiers, zero flaky/skip/fail, même run/tentative/source et preuve du build. Les données de temps sont indicatives ; comparer durée effective, pas justifier un assouplissement. Les changements de politique/tests/dépendances déclenchent encore la recette entière. Toute absence de preuve impose la voie longue. Une PR de validation n'effectue aucun déploiement.
