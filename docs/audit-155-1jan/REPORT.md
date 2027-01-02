# Duskvarn — bilan d'audit et de correction .155 → .156

## Orientation
Conserver les activités et choix existants, éliminer les contradictions observables, sans inventer des missions, étendre les systèmes par principe ni changer les modèles Blender. Les vérifications sont automatiques : elles démontrent des règles, transactions et parcours, non le plaisir d'un joueur humain.

## Registre des corrections retenues
| Constat | Domaine | Effet attendu |
|---|---|---|
| A01 | Commandes | Tab puis Espace active réellement Fabriquer, Construire ou Pause sans déclencher le combat. |
| A02 | Récolte | Une paroi intercepte la récolte ; ouvrir la porte ou contourner restaure l'accès. |
| A04 | Survie | Le camp ne se prétend plus abrité si le foyer est exposé à la pluie. |
| A05 | Ressources | « Non renouvelable » distingue une réserve finie d'un stock déjà épuisé. |
| A07 | Construction | Le volume physique d'un ouvrage ne traverse plus un tronc vivant ; un déplacement est également contrôlé. |
| A09 | Carnets | Deux mondes distincts dans une paire historique sont préservés, pas écrasés par rotation automatique. Risque conditionnel, pas une perte observée chez le responsable. |
| A10 | Construction | La pose d'une porte vérifie le passage réel du battant ouvert près d'un rocher ou d'un arbre. |
| A12 | Navigation | Revenir trop vite au quai de départ indique qu'il faut ralentir au lieu de viser l'autre île. |
| A14 | Survie | Une baie n'est pas consommée sans effet quand tous les bénéfices sont déjà au maximum. |
| A16 | Logistique | Le frein du contrepoids immobilisé et le retour utile à la cale sont indiqués honnêtement. |
| A17 | Navigation | Les approches des Cloches trop rapides demandent de ralentir. |
| A19 | Navigation | Même cohérence pour les approches de Dent Blanche et du Massif. |
| A27 | Accessibilité | Le catalogue de construction et les recettes restent lisibles et opérables au texte doublé. |
| A28 | Accessibilité | Les actions terrain et le retour maritime respectent l'agrandissement et les zones tactiles. |
| A32 | Construction/logistique | Casier inaccessible derrière une paroi : transfert/retrait/démontage et appoint chantier refusés avec motif ; accès rétabli par le passage. |
| A33 | Production | Scierie/potager ne se gèrent plus à travers une paroi ; la pure lecture du lot reste disponible. |
| A34 | Fabrication | Établi réellement accessible (et le bon établi II) requis pour les gestes qui le nécessitent ; plans appris et recettes manuelles préservés. |
| A37 | Construction | Portes, volets et améliorations ne répondent plus au travers d'une paroi intermédiaire. |
| A40 | Survie | Le foyer réellement allumé au Massif restaure la vie au même taux que les foyers ordinaires ; abri seul, froid et coûts inchangés. |
| A42 | Accessibilité | Commandes et caméra alpines séparées sur smartphone ; défilement natif et texte doublé. |
| A43 | Accessibilité | Tab cesse d'être bloqué dans l'overlay alpin actif ; consultation et réparation au clavier. |
| A44 | Accessibilité | Étendre les dispositions compactes aux écrans courts 375×500 / 568×320, vrais contrôles avant et après réparation. |

## Audits négatifs : préserver ce qui fonctionne
- Génération et bois : 523 graines déterministes, vraie première récolte, offre renouvelable minimale 44 bois. Vérification du premier feu et de la reprise.
- Construction : 11 264 tentatives géométriques/transactions sur 64 graines ; 10 094 acceptées, 1 170 refusées sans mutation ; contrôles des restitutions. Toutes les familles II vérifiées par achats réels sur 16 graines ; progression des outils/vêtements II également vérifiée par récoltes et achats.
- Premiers jours : 128 mondes neufs, 256 véritables traversées aller/retour, 1 280 relectures exactes ; 64 bifurcations voile/treuil sur 32 graines. Les détours trouvés par le banc sont réellement parcourus : pas de téléportation ni preuve trompeuse de terrain bloquant.
- Choix et itinéraires : Cité, Aulnaie, Cloches/forge et Massif sur 16 graines chacun, deux branches avec vrais achats/fixations et retours ; aucune mission artificielle ajoutée. Vrais essais de Fend-Sel, Patelle et lisière (attaque, esquive, repli), avec traces de pertes et reprises.
- Défaite : 48 vrais décès première nuit (choix conservés), 32 au Massif avec/sans camp, 16 à Dent Blanche. Retour réel au camp et reprise vérifiés, notamment guérison Massif après correction A40. Aucun changement arbitraire du froid ou de la pénalité.
- Performance : 252 mesures CPU appariées ; coût de la garde de paroi en microsecondes, aucune preuve d'un ralentissement perceptible nécessitant d'enlever des protections. Pas d'affirmation FPS physique.
- Conservation : 70 états canoniques historiques comparés, 474 paires et 404 identités étrangères ; pas de conversion automatique. Modèles et ressources artistiques inchangés.

Le registre [PROGRESS.md](PROGRESS.md) conserve les preuves RED→GREEN, les causes exactes, les parcours négatifs, les scripts d'audit reproductibles et les limites. Les résultats d'audit ne sont pas un playtest humain de l'intérêt ludique.

## Critères de la recette intégrale
La version de travail n'est pas une publication. Le CI strict doit réussir tous les tests natifs et navigateur, sans échec, skip ni flaky, sur le même arbre exact, avec preuve native complète et empreintes des fichiers. Les tests ciblés sur arbres successifs ne remplacent pas cette validation. La production reste .155 jusqu'à validation explicite du nouveau lot. Aucun modèle généré en substitution, aucune donnée utilisateur réelle modifiée.

## Encore à mesurer
Plaisir, intuition spontanée, variété et rejouabilité avec vrais joueurs ; performances et comportement OS sur smartphones physiques. Pour les sessions humaines, faire essayer première nuit sans aide, construction près d'une porte/atelier, départ et retour au quai et progression au Massif. Recueillir le premier geste hésitant, les objectifs mal compris et les actions abandonnées plutôt que supposer la compréhension à partir des tests automatisés.

## Recette cumulative : reprises ciblées (2 janvier)

La première recette PR149 ([53270449755](https://github.com/FabienROSIER/Duskvarn/actions/runs/53270449755)) a réussi ses 18 groupes moteur et le build, mais quatre parcours navigateur ont échoué, reproduits au retry. Deux attentes historiques QA02 supposaient encore un export implicite pour des mondes distincts (A09) : elles exigent désormais les deux exports explicites, la conservation de chaque copie et leurs octets exacts, après refus de l'export périmé. Le casier du test de série était réellement de l'autre côté d'une paroi (A32) : le dépôt natif est refusé avec raison, la fixture le déplace de 0,75 m vers un accès libre, sans modifier la règle ni les deux achats et paiements d'origine. Le dernier échec était une régression réelle d'A27 : à 320×568 avec police 17 px, le panneau presque plein écran (y7, h553) masquait le point de pose. La condition en rem est resserrée (18rem/17rem) ; le panneau retrouve y284, h276, le vrai geste de pose et la fabrication du pic, tout en conservant la vraie lecture et fabrication à 200 % sur les deux petits écrans.

Preuve ciblée [53274812898](https://github.com/FabienROSIER/Duskvarn/actions/runs/53274812898), job164983663760, artifact18457000827 : 24/24 en 5,5 min, zéro retry (les 4 échecs et 20 témoins). Arbres source/tests exacts du candidat de preuve 121ed9f171ec8c76b7ba580cc28ea36795f76c14 : da4a15bf75a4b9c3c13fd2adca51694957d9c0ae / d1c6bb3b14b433aa489a7e990542a4ff8794ba9c. Aucun garde, modèle ni format de sauvegarde modifié. Les 22 corrections demeurent ; le réglage A27 est consolidé, pas compté deux fois. Recette intégrale du nouvel arbre encore nécessaire.
