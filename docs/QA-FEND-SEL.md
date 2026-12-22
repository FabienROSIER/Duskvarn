# Rivage : cadence du Fend-Sel après la première aube
Base du jeu 7f5eab6. Aucun changement de rythme ou de difficulté. Test moteur et six parcours Chromium tactiles 320×480, sans téléphone physique.

La sauvegarde d’essai vient de la première apparition moteur, vaincue avec deux coups ordinaires ; la fixture rapproche le joueur pour obtenir ce combat et place l’heure du monde explicitement avant reprise. La nuit suivante reste calme. À la première fenêtre admissible, le navigateur montre une vraie apparition à plus de 9 m du joueur après quelques ticks. Un second parcours reprend cette même rencontre, approchée au préalable par les pas du moteur, et le véritable bouton tactile « Frapper » retire 23 PV (42 → 19). À la même heure sous le refuge, rien ne surgit ; une reprise juste avant le début reste également calme. La suite moteur existante vérifie aussi la reprise après victoire dans une nuit déjà consommée, sans doublon.

Seuils constatés à graine 42, en secondes du monde : 2534,916… non ; 2535,016… oui ; 2639,916… oui ; 2640,016… non ; 3435,016… répit ; 4335,016… éligible. Donc fenêtre [735,840[ d’une nuit admissible, indices de jour pairs à partir de 2 ; 1800 secondes du monde entre deux débuts de fenêtres. Ce n’est ni une mesure de temps ressenti, ni une garantie de rencontre : position, couvert et terrain conditionnent l’apparition.

Rejeu : build, test moteur `tests/fend-sel-rencontres.test.ts`, puis `npm run e2e -- --workers=1 fend-sel-cadence-mobile` : 6/6 (22,7 s).
