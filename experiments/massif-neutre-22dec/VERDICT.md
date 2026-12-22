# Qualification exploratoire libre du Massif — 22 décembre 2026

**Décision : NO-GO pour intégrer le Massif comme extension de durée de vie ; GO laboratoire pour le camp fonctionnel.** Aucun déploiement, aucune modification du jeu, ni mesure d'heures de jeu.

## Protocole et reproductibilité

Candidat exact isolé : commit GitHub `43fdea77ff7c3ffbfd10e6fc78a5ab37efcfc24d`, arbre `2d5c271bbc33ed1458873f54599d5cfc30af5b8a` (clone local `6475d24103fc6ad6dfbf9258246bd79f4b34f9f7` de même arbre). Deux agents indépendants sans connaissance du code, sans solution donnée, dans un vrai navigateur Chromium cloud. A : seed 42, profil legacy, portrait 320×568 ; B : seed 317, profil bifurque, paysage 844×390. Départ par le carnet fixture quai, cape et traîneau obtenus préalablement via les actes natifs. Fixtures exactes `experiments/massif-camp-recovery/fixtures/{42,317}-quai.json` ; SHA256 A `05e0f119aae0b7ee897032b483a80a6aee05a664112957cafd59631117f3ecc1`, B `dcc30f8271173a5742117e8d2fd62add2d6050ebe53cd48b9c9b7e27ab928625`. Initialisation unique, application avec opt-in massif-lab=1. Gestes UI réels ; aucun pilotage des coordonnées du personnage, inventaire, temps ou scénario par API moteur. Consigne libre « Découvre librement le Massif, fais ce que tu as envie. » Puis à l'arrêt naturel, « Où veux-tu aller maintenant ? Tu peux poursuivre ailleurs ou arrêter. »

Critères : activités et décisions spontanées ; camp employé et payé réellement, pas seulement intention ; réussite significative d'une descente, retour réel, envie d'une deuxième sortie ou d'un autre objectif ; pas de solution imposée. L'évaluateur connaissait le moteur mais n'est intervenu qu'après les parcours. Les agentes/agents de test sont des IA et non des joueurs humains : constat exploratoire sur deux configurations, pas inférence de comportement populationnel ou test physique smartphone.

## A — portrait, seed 42

51 captures, 33 taps, 16 drags ; 487,278 s mur (8m07), 160,7 s de drags explicites ; aucun pageerror. Ce temps comprend les décisions, l'observation et la latence des outils : **ce n'est pas une durée de vie du jeu**.

- 018–020 : construit spontanément un abri à quatre appuis, coût 4 bois +3 fibre, stock 10/5/5 → 6/5/2, chaleur 61. 022 : chaleur 87 à couvert.
- 024 carte : 199m à vol d'oiseau du quai, altitude 60m ; 028 carte : 232m, altitude40m, pas de destination identifiable. 030–031 : sortie réelle du traîneau et montée (1,6m/s, PV100). 032 : après drag gauche 4s, choc du traîneau, PV75, distance quai244m, retour à pied. Le testeur ne comprend pas précisément le choc ; pas une descente réussie.
- 033–039 : retour à pied, chaleur 35 et quai163m. 042 : retour réellement au même abri, chaleur66. 044 : aperçu foyer exposé avec message explicite « s'éteint sous la pluie » avant validation ; 047 : foyer effectivement construit, chaleur100, PV80.
- Carnet final LAB101, bag 3 bois/2 pierre/2 fibre/0 baies (coût total 7/3/3), PV86,28, chaleur100 ; toiture (136,9 ; −308,9), foyer (139,8 ; −306,6), joueur sous toiture, traîneau porté, toujours sortie Massif au camp (≈151m du quai). Aucune rentrée en canot, aucune deuxième vallée accomplie. Arrêt volontaire au camp faute d'activité visible donnant envie de repartir. Positif : vraie utilité du camp et retour local spontanés.

## B — paysage, seed 317

44 captures, 24 taps, 14 drags, 2 waits, 1 touche clavier ; 439,823 s mur (7m20), 98,4 s explicites de drag/wait, aucun pageerror. Même limitation de temps.

- 012 : abri spontané à 70m du quai, stock 11/5/6 → 7/5/3, PV100, chaleur86. 022 : foyer couvert payé, stock4/2/3, PV100, chaleur100, message « reste allumé sous la pluie ». Ici le joueur a réalisé le placement correct, contrairement au foyer exposé de A.
- 030–032 : approche d'un gros rocher noir portant des marques blanches intrigantes, Agir grisé au contact ; pas d'usage. 034 : 176m du quai, chaleur61. Rapport agent : deux gros rochers observés, pas d'activité claire.
- 035–040 : multiples essais d'orientation du traîneau ; « Oriente vers la descente » puis « Quatre patins au sol · prêt » et bouton Monter jaune. 042 : monté, arrêté 0,0 m/s à 183m du quai (écart radial de 7m, **pas** distance exacte du trajet). Pas de descente substantielle.
- Carnet final LAB101, PV100, chaleur55,99, stock4/2/3, toiture (178 ; −230), foyer couvert (177,4 ; −229,8), traîneau porté ; pied (167,596 ; −342,766), sortie Massif encore active, pas de retour au camp ni au quai. Arrêt volontaire faute d'activité ou objectif visible. Aucun retour maritime, aucune seconde sortie.

## Résultat comparatif

| Critère | A | B |
|---|---|---|
| Camp construit et payé spontanément | Oui | Oui |
| Réchauffement réellement observé | Oui | Oui |
| Retour spontané local au camp | Oui | Non |
| Traîneau réellement essayé | Oui | Oui |
| Descente significative réussie | Non | Non |
| Sortie maritime de retour constatée | Non | Non |
| Nouvelle sortie volontaire / objectif différent | Non | Non |

Le camp répond à une contrainte thermique comprise par les deux agents. L'absence de motif de repartir est une faiblesse de jeu, distincte du confort du déplacement. Le laboratoire natif prouve faisabilité et stabilité, pas motivation. Pas de conclusion sur le plaisir des humains ni estimation d'heures de partie.

## Priorités avant nouvelle qualification

1. **Jeu** : deux lieux réellement différents et lisibles de loin, pas une succession de tâches imposées. Une activité persistante débloquant une possibilité ailleurs (ex. matériau rare d'isolation/semelle réellement utile à un ouvrage ou une expédition) et des choix de voie avec avantages différents ; prototype à valider, pas fonctionnalité existante. Pas de grind ni transport de pierres redondant.
2. **UX traîneau** : repère de pente et obstacles visibles avant de partir, flèche de direction beaucoup plus lisible, motif de blocage/choc concret, voie douce accessible et prise en main progressive facultative. Tester mêmes gestes réels sans modifier la physique pour masquer l'échec.
3. **DA / repères** : relief lisible, rochers décoratifs différenciés des vrais points d'intérêt, silhouette/contraste à l'échelle du smartphone. Garder les énigmes, pas l'abstraction.
4. Nouvelle qualification neutre avec deux profils et consigne libre : rechercher au moins une deuxième excursion spontanée après retour, pour un objectif différent choisi par le testeur ; vérifier carnet et gestes, pas simple déclaration. Un retour local sous abri compte pour l'utilité thermique, pas comme deuxième excursion. Une telle preuve restera itérative, à confirmer avec de vrais humains.

## Pièces conservées

- `A/traces.jsonl`, `B/traces.jsonl` : traces de gestes, captures et horodatages du harnais.
- `A/evaluator-only-save.json`, `B/evaluator-only-save.json` : carnets synthétiques des essais, non données personnelles du joueur réel.
- `A/captures.sha256`, `B/captures.sha256` : inventaire et empreintes des captures originales examinées ; les fichiers PNG eux-mêmes ne sont pas inclus dans cette branche.
