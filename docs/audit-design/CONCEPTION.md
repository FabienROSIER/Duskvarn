# Orientations de conception à mettre à l’épreuve

**Promesse de travail** — « Quand tu reviens par mauvais temps, reconnais le chemin que tu as rendu praticable. » Le joueur choisit ce qui vaut la peine d’être relié. La survie donne un prix au détour, la construction change le trajet et le paysage raconte qui s’en est servi. Ne jamais rendre la carte volontairement pénible pour vendre une amélioration.

Les pistes ci-dessous ne sont pas développées ni validées auprès de joueurs. Les verdicts distinguent une correction à instruire, un prototype conditionnel et une idée à écarter. Les coûts portent sur les systèmes cités, avec les ordres de grandeur du registre.

## 1 · Amélioration — D’abord un coin sec, ensuite une décision

**Problème.** Les captures B01 et B02 vendent le froid, prescrivent la hache et orientent vers une fibre. Le foyer réussit pourtant sans cette dépense. Une instruction « Bâtis un feu » obligatoire reproduirait la même erreur.

**Décision à faire sentir.** Suivre le bord rocheux pour installer un feu maintenant, investir dans l’outil pour en transporter davantage ensuite, ou tenter le quai avant la pluie. Les trois parcours partent du même endroit. Celui qui prend la mauvaise direction doit quand même apprendre quelque chose.

| Situation | Réponse du monde et de l’interface | Ce qu’on vérifie |
|---|---|---|
| Premier bois sans hache | La branche se ramasse. La jauge de matériaux du feu est consultable sur sa carte. Une seule direction dans le monde. | La personne peut dire si elle peut couper, ramasser ou bâtir, et changer d’idée. |
| Pluie, feu sous la roche ou à son bord | Montrer le bord protégé pendant la pose, puis le ruissellement et la différence de flamme. Ne promettre que l’état calculé par le moteur. | Le joueur peut déplacer son intention avant paiement. Il distingue sec, chaud et protégé d’une charge. |
| Au quai, foyer à 1,5 m puis à 2,2 m du refuge | Pour le premier, « Ton feu est déjà au sec ». Pour l’autre, « La voile couvrira aussi ton feu ». En face, contenu réel de la caisse. | Les choix changent avec la position du feu. La toile reste un objet à rapporter. Le treuil ne devient pas une simple bonne réponse. |
| Nuit sans incident, fuite réussie, puis nuit avec chutes | L’aube reste un événement du monde. L’état du camp et le réveil décrivent ce qui est arrivé. | Aucun accès perdu, pas de fausse victoire. Demander ce qui serait tenté autrement. |

**Faisabilité.** Utiliser les prédicats de protection actuels, le devis de pose, le choix de voile et les phases existantes. La première itération se limite au texte et au cadrage, S. Liseré de pluie aligné sur la couverture, M. Pas de nouveau compteur. Ce qui distingue Duskvarn ici est l’usage concurrent d’une seule voile, pas le premier feu, commun au genre.

**Contre-épreuve.** Si les deux groupes prennent la même décision au quai parce que l’un des deux usages ne sert presque jamais, ne pas augmenter pour autant la tempête. Tester d’abord une toile tendue à un endroit choisi autour de la roche, avec contrôle du réveil et de la sauvegarde. Abandonner cette extension si elle crée un toit gratuit dominant ou rend l’ancien choix incompréhensible. Conserver la liberté de ne rien choisir.

## 2 · Refonte — Faire du passage la quête

**Diagnostic.** La stèle et la cloche posent une question, le chantier répond à une autre. Le belvédère affirme la solution même quand les toits ont disparu. Une chaîne « lire, observer, activer » résoudrait le problème en supprimant la liberté.

**Séquence proposée.** À l’approche des Aiguilles, le même bruit de câble se fait entendre depuis deux chemins. En mode muet une ligne tendue et sa vibration relient physiquement treuil et caisson. Au premier appui, montrer le secteur qui sera accessible, le lieu où attend le bateau et la voie qui va disparaître. Au second, montrer le sol sec projeté et la place effectivement constructible. On peut tout annuler. À la fixation, le son change, la géométrie change et le carnet conserve l’avant s’il a été vu. Le prochain objectif appartient au joueur.

- **Navigateur.** Fixer le ponton sans avoir lu la stèle. Revenir au canot à son vrai mouillage, rejoindre le nouvel appui et constater le raccourci. Si le coût du premier retour dépasse le gain, le dire avant de confirmer.
- **Bâtisseur.** Fixer les terrasses avant le belvédère, poser un ouvrage légal, puis observer la ligne laissée sur la pierre si elle existe. Le carnet doit distinguer souvenir des eaux et observation actuelle. Aucun récit ne doit prétendre qu’il a vu les anciens toits.
- **Explorateur.** Trouver le nord avant le sud, ou l’inverse. Laisser au carnet un croquis de la passe non visitée. Depuis la Dent, aider à retrouver la silhouette du Massif. Un simple coup d’œil doit rester possible sans débloquer de compétence.

**Ce qu’il faut retirer.** Supprimer la déduction automatique « la cloche vient de la ville » si rien ne relie le son à l’ouvrage. Supprimer l’injonction technique de chercher le nom exact d’un bouton. La stèle conserve son mystère et la question des gardiens. Aucune page de lore obligatoire.

**Coût et effet de bord.** M pour séparer souvenir, état et aperçu. L si reprise des sons spatialisés et des silhouettes. Le vent, les commandes tactiles et les indices en mode mouvement réduit doivent rester lisibles. Un dessin trompeur de quai ou une projection qui contourne les collisions serait pire qu’une phrase exacte. Si les participants ne peuvent décrire le trajet gagné et perdu, conserver le choix actuel et reprendre l’aperçu. S’ils comprennent avec deux vues fixes, renoncer à la mise en scène coûteuse.

## 3 · Amélioration conditionnelle — Construire pour une absence

**Situation.** Je pars avec une scierie active. Sa vitesse fait une différence si je reste à côté. Après une vraie sortie de 90 secondes je récupère le même lot quelle que soit la version. Le bonus de rendement sur la fabrication manuelle reste utile. Le problème porte sur le bénéfice marginal des améliorations.

**Essai comparatif.** Afficher d’abord le rendement, l’heure de fin et la source du bois. Ne simuler ensuite qu’une option de seconde coupe réservée. Aucun transfert automatique sans accord. Pas de nouvelle ressource, arbre de recherches, chaîne sans limite ni progression lorsque l’onglet est fermé.

| Retour | Machine actuelle, 3 bois engagés | Simulation de deux lots II, 6 bois engagés | Question |
|---|---|---|---|
| 15 s | Aucun résultat | Aucun résultat | La préparation du second lot vaut-elle l’immobilisation du bois ? |
| 30 s | Base en cours, II prête | Trois planches et seconde coupe en cours | Le joueur veut-il retirer le premier lot ou repartir ? |
| 45 s | Trois planches pour chaque machine | Six planches sur II, plus tôt sous l’auvent | Le trajet choisi permet-il d’exploiter ce délai ? |
| 90 s | Trois planches | Six planches | Deux scieries simples ou une relance manuelle étaient-elles préférables à investissement égal ? |

**Règles pour l’essai sur papier.** La réservation engage le prix montré. Les articles finis restent dus même si l’on abandonne la coupe suivante. Le lot en cours suit les règles d’abandon actuelles, le lot non commencé libère sa réservation. En cas de stock plein, aucun remboursement au sol ni perte silencieuse. Changer de rive, mourir ou fermer le jeu ne doit pas créer un lot gratuit. Avant toute réalisation, trancher la compatibilité des anciens lecteurs, les limites de stock et le litige entre deux onglets. Coût S pour devis, L pour file persistante.

**Rejet.** Écarter la file si elle devient un clic systématique, si elle élimine l’utilité d’un second atelier ou si les trajets ne changent pas. Une option moins chère consiste à signaler le lot prêt depuis la carte des relais. Ne pas multiplier ensuite les files du potager et des Fours par symétrie.

## 4 · Innovation à démontrer — Le premier service entre deux rives

**Hypothèse.** La Dernière Halte, évoquée dans `docs/LIGNE-ROUGE-DERNIERE-HALTE.md`, pourrait conclure le récit par une conséquence que le joueur a préparée. La 0.1.144 n’offre pas cette fin. Le risque majeur est qu’un sac très généreux et le canot fassent déjà mieux.

**Expérience minimale, hors du jeu.** À partir de deux cartes de partie réelles, poser les jetons d’un unique lot de matériaux bruts dans un casier. Un joueur choisit un quai connu, une destination validée et un besoin. Le service utilise une route matériellement ouverte et une réserve existante. Il ne valide aucun lieu par magie et ne dépense aucune matière déjà réservée. Le départ est volontaire, l’arrivée ne demande pas une seconde pression. Le résultat doit être identifiable au quai avant la notification.

| Projet à comparer | Usage de la livraison | Meilleure solution concurrente |
|---|---|---|
| Un abri au retour | Du bois et de la pierre attendent au Goulet pour abriter un foyer ou prolonger une palissade. Le joueur a pu reconnaître la corniche pendant le trajet. | Garder le stock dans le sac ou bâtir au débarquement. |
| Un chantier sur une autre rive | Une réserve brute alimente une coupe consentie à proximité du casier. À l’arrivée du joueur, les planches permettent d’achever son ouvrage. | Débiter avant de partir, transporter les planches ou installer une scierie sur place. |

**Falsification.** Deux graines, mêmes stocks, mêmes outils, mêmes ouvertures et météo, inverser l’ordre des essais. Comptabiliser l’aller de préparation, le retour, le nombre de manipulations et le temps disponible pour un autre projet. Refaire une seconde fois sans consigne. Rejeter si l’intérêt vient seulement d’un inventaire artificiellement réduit, si tout joueur préfère porter le lot, ou si le premier trajet sert de cinématique sans deuxième emploi. Valider séparément deux effets durables avant de proposer une fin. Une alternative sans transport est une clôture courte au retour à un ouvrage déjà utilisé, sans nouvel artéfact.

**Coût.** S en simulation papier, L à très élevé en production. Une vraie route demanderait validation des mouillages, comptabilité de la charge, échec sans duplication si quai obstrué, reprise après interruption, données des deux rives cohérentes. Définir lequel des appareils transporte et pourquoi il peut le faire sans pilote. Aucun bateau autonome ne se justifie par la seule présence du câble actuel, qui reste local. Si aucune liaison physique crédible ne tient, abandonner le dispositif.

## Ne pas financer à ce stade

- Élevage, barre de faim ou carburant périodique pour obliger à revisiter le camp. Aucune boucle d’élevage jouable identifiée. Son absence n’a pas provoqué le problème observé.
- Nouveau boss, points de réputation, journal de quêtes à cases ou collection de clés. Le monde dispose déjà de décisions irréversibles à prouver.
- Variation intégrale du départ. Les ressources garanties ont un rôle d’apprentissage et de compatibilité. Tester la deuxième implantation avant de toucher au générateur.
- Refonte plastique globale. Les illustrations du carnet et le contraste des prix sont de bons acquis. Le travail prioritaire porte sur le moment où l’information apparaît.
