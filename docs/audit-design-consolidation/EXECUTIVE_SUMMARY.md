# Duskvarn .144 · La décision avant le développement
**Consolidation proposée à Fabien.** Le jeu reste en production .144, aucune correction n'est mise en œuvre. L'audit GPT-6.3 est conservé intégralement, commit 73a615b4e0c78f3cf1dcb8c0ffe9a48a145cb2df ; jeu cd4a17d61e99df5f0142d5013cbc7f3f53e385a3. Il n'y avait aucune évolution de main entre l'audit et le début de la consolidation. 21 constats tracés, 51 fichiers initiaux (30 PNG, 27 distincts). Trois regards de consolidation : direction créative, expérience joueur, contradiction technique, puis arbitrage principal. Les preuves existantes et la source sont vérifiées ; aucun nouveau playtest humain ni mesure de plaisir.

## Les cinq décisions les plus importantes
1. **Réparer la continuité d'aventure avant le reste.** Un joueur qui supprime le carnet de sa première aventure, puis en importe une autre dans la même case peut se voir refuser l'entrée de Dent alors que l'autre carnet fonctionne seul (B11). C'est le P0. Dissocier l'identité de la case, préserver l'ancien voyage, les deux copies et les versions inconnues ; surtout ne pas effacer l'expédition qui bloque.
2. **Faire comprendre le problème, ne pas dicter la solution.** Le titre promet de se réchauffer, puis la hache et la fibre deviennent de faux prérequis. Le foyer direct suffit dans 22 simulations préparées correctement. Le joueur doit découvrir s'il veut couper, ramasser, bâtir ou partir. À l'aube, dire ce qui a changé et non féliciter après six morts ; ne pas fermer le canot.
3. **La vérité du monde est aussi la narration.** Une Cité asséchée ne doit plus inviter à observer des toits sous la mer ; un voyage au sud ne doit pas faire oublier le nord. La fixation du caisson et de la claie doit montrer au préalable le trajet gagné et perdu. Garder la stèle et les routes facultatives, garder la digue libre et les choix définitifs compréhensibles.
4. **Rendre les systèmes construits réellement prévisibles.** L'atelier annonce le rendement et le prix, non « modèle Blender monté ». Démarrage et relance doivent calculer le même vrai paiement, avec consentement de l'appoint casier. Pour mezzanines, appuis, angles et accès, montrer ce qui porte réellement et la cause du refus. Ne pas supprimer la précision du système qui fait la force du jeu.
5. **Ne pas confondre enrichissement et profondeur.** Un outil amélioré fait gagner effort et gestes dans certaines situations ; ne pas gonfler les ennemis pour créer un bénéfice. Un lot plus rapide ne change pas le retour à 90 secondes ; ce n'est pas une preuve qu'il faut une file automatique. Le poisson est déjà utile au souffle ; ne pas le rendre obligatoire. Les 68 graines ont des ressources initiales garanties, mais ne sont pas des cartes identiques.

## L'identité proposée
**Quand tu reviens par mauvais temps, reconnais le chemin que tu as rendu praticable.** Survie par lecture du terrain, choix logistiques, construction comme capacité de transformer une rive, conséquences qui persistent, exploration libre. Le câble, la voile physiquement unique, les ouvrages à double usage, les ferrures qui rattrapent un terrain et les abris dans un voyage enneigé sont plus intéressants qu'une série de clés, de paliers imposés ou de tâches pour remplir le carnet. Conserver l'alternance paisible/inquiétante, le combat optionnel face aux dangers et le choix personnel du camp. Pas de copie de Valheim ; pas d'énigme qui nécessite de deviner le designer.

**Le vrai dénouement reste une question ouverte, pas un oubli à masquer.** Le chapitre Cité est déjà correctement fini localement. Une vraie ligne rouge devrait se conclure sur une conséquence utile que le joueur a construite, puis le laisser continuer. Avant d'implanter un cargo autonome ou une travée, comparer au meilleur camp fixe + canot chargé, sans réduire le sac ni allonger les trajets. Trois hypothèses : clôture sobre sur ouvrage utilisé (local, retenue), livraison utile entre rives (étude), pièce entière remise en service ou travée préservant la passe (étude). Deux usages durables différents et deuxième emploi volontaire, sinon abandon de la mécanique. On ne choisira pas une fausse fin juste pour avoir une fin.

## Ordre de travail recommandé
| Lot | P | Résultat joueur |
|---|---|---|
| A0 | P0 | Aventures différentes et anciennes expéditions récupérables sans collision. Risque technique maximum. |
| A1 | P1 | Titre et reprises lisibles ; carte/mouvement alpin cohérents PC/mobile. |
| A2 | P1 | Survie initiale intuitive, Feu trouvable, portage et état thermique justes. |
| A3 | P1 | Atelier, stock, coût et relance explicites, sans perte ni double débit. |
| A4–A5 | P1 | Traces fiables et choix de rive compréhensibles avant conséquence définitive. |
| A6 | P2 | Construction plus intuitive : appuis, angles, rampe, casier, vrai aperçu. |
| A7 | P2 | Bénéfices de l'outil, de la pêche et du retour compréhensibles sans nouvelles contraintes. |
| A8 | P2 étude | Éprouver une finale et des services inter-rives ; aucune réalisation avant seconde décision. |
| A9 | P3 | Langue et présentation harmonisées, accessibilité et imports préservés. |

## Qu'est-ce qui est retenu, contesté, reporté ?
- **Retenu :** P0 identité/filiation, UI explicite, vrais effets et coûts, aube neutre, Feu unique, indépendance nord/sud, récit selon état, confirmation Veillemer, supports lisibles, signal de gisement et bénéfice contextuel.
- **Modifié :** amélioration de l'aube sans compteur historique nouveau ; neutralité d'anciens souvenirs ambigus ; reprise Dent en copie séparée plutôt qu'activation de source ; écarter un solveur de placement avant un aperçu qui explique vraiment ; aucun gain de chaleur inventé ; logo/diagnostic d'asset n'est pas l'effet.
- **Contesté ou non retenu comme solution :** fusion de niveaux, hausse PV adversaires, corde fabriquée dans la bête, marée/cloche fictive, mire ou carte d'ouvriers sans service démontré, pénurie artificielle, faim/combustible obligatoire, modifier la génération juste pour varier les premières secondes. Les faits DV14/15/17/19/20 existent, leurs effets sur le plaisir sont à tester.
- **Reporté :** deuxième lot réservé, modification rythme de pêche, nouveaux gisements, livraison autonome et finale globale. Tester l'intérêt contre l'existant avant d'autoriser une refonte. Pas de suppressions silencieuses.

## Validation demandée
Je recommande de valider les corrections A0–A7 (A7 à règles constantes) et A9, avec gates séparés et tests d'expérience, et l'étude A8 sans implémentation. Le premier chantier est A0, puis A1/A2 ; le développement ne doit pas repartir sur de nouvelles régions ou mécaniques de progression avant d'avoir corrigé ces causes. Si les essais humains ne confortent pas les hypothèses, garder le comportement existant fonctionnel ou réviser le projet. Un choix de direction artistique ou de service final réclamera une décision distincte ; aucune autorisation implicite de main.

## Lire / reprendre
- [Registre exhaustif](CONSOLIDATED_FINDINGS.md), [arbitrages](DESIGN_ARBITRATIONS.md).
- [Direction créative](CREATIVE_DIRECTION.md), [missions](QUEST_AND_PROGRESSION_DESIGN.md), [UX et textes](UX_UI_GUIDELINES.md).
- [Plan directeur](MASTER_CORRECTION_PLAN.md), [protocole de réception](ACCEPTANCE_CRITERIA.md), [avancement et provenance](CONSOLIDATION_PROGRESS.md).
- Dépôt : [branche dédiée](https://github.com/FabienROSIER/Duskvarn/tree/audit/game-design-consolidation-0.1.144/docs/audit-design-consolidation). Le commit final est la référence immuable fournie à la remise. Aucune fusion ou publication de jeu dans cette phase.
