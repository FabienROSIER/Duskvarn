# J6 — classification réelle des contacts de garde-corps (LAB prospectif)

Parent `c21bdc6c9cc3aac984b29dd73d613a3f796efddf`, preuve cadence séparée. [Diagnostic de marche initial](QA-J6-DIAGNOSTIC-GAIT-MARCHES-24DEC.md), [essais visuels](QA-J6-EXPERIENCES-CONTACT-STAIR-24DEC.md), [cadence](QA-J6-CADENCE-DEDIEE-STAIR-24DEC.md). Cette mesure revient au **rig runtime exact 133d31**, pas au solveur expérimental de cadence. Géométrie C analytique exacte84ddbb, même route flat G2, 24+24 vrais portails, vraies surfaces/volumes/rails. Aucun Blender J6, nouveau modèle, moteur/collision, vitesse, gameplay, save, navigateur/PR ni mutation source. [Script](proofs/j6-stair-gait-24dec/rail-classification.mjs), [résultats](proofs/j6-stair-gait-24dec/rail-measurement.json) SHA256 9157bf92631d69f6900391e2f35eaef53fcd677ece1141136845792d9261e2c6. Session finale19706 exit0, ~22.61s, CPU3–4, `node --experimental-strip-types docs/proofs/j6-stair-gait-24dec/rail-classification.mjs`. Première classification61874 réussie ; le premier essai de route +.50 session50120 s'arrête sur véritable refus d'un pied (pas de contournement) ; la dernière exécution enregistre cette issue, ajoute un seul trajet +.40 réellement admissible et une comparaison matched.

## Méthode et vraie visibilité

makeBlenderHero exact, GLTFLoader parse réel GLB, skin/indices/IBMs originaux, seul décodage image stub CPU, empreintes assets dans JSON. Hache2/Pic/Veste réelles montées, pas de changement d'échelle ni de transform de grip. Triangles peau et chaque mesh visible séparément, clip Sutherland–Hodgman sur les vrais prismes des rails avec retrait1mm de toutes faces, **aire réelle >1e-10 m²** pour éviter simple contact/clip dégénéré. Un frame peut compter plusieurs meshes et rails ; les colonnes mesh ne sont pas un total exclusif. Triangle/point local/rail/root disponibles en exemples JSON. Le profil latéral est mesuré séparément par triangles clippés dans bande Y relative au root [−.25,1.01], et n'est pas une preuve du dégagement des rails supérieurs voisins.

Marche normale et mouvement réduit sur route centrée 485 samples ; +.20 réellement admissible via API publique C 93 probes + état initial=94 (l'état initial supplémentaire peut modifier la phase de cette seconde mesure par rapport à l'ancien essai ; comparaison matched ci-dessous au sein de ce même protocole). Au +.20 scénario normal-sampled, chaque troisième point réel de la route est mesuré, mise à jour continue normale entre points ; scénario idle : même sous-ensemble de positions exactes, même heading calculé, 24 updates à speed0, XZ immobile (.40s) avant chaque mesure. C'est une vraie pose repos avec Hache2 visible, pas un rangement. Le scénario mine utilise le vrai actionPose('mine', t=.34s) après arrêt, échantillon de geste séparé et **pas** un acte de pioche payé/jouable à cet endroit. Aucun résultat de gameplay d'attaque inféré.

Audit du code : heroGearSelection désactive la visibilité du carrier axe quand carryWeight/seat ou action.showAxe faux, carrier Pic seulement pendant mine. Les deux partagent Grip_R. Il **n'existe pas** de pose de rangement visible au dos/flanc dans ce runtime ; masquer le carrier ne peut pas prouver un rangement. Dans tous les samples marche/repos, Hache2 et Veste visibles, Pic monté mais non visible par règle historique. Mine voit Pic et Veste, pas Hache2 conformément au geste natif, aucune dissimulation ajoutée.

## Mesures

| Trajet / pose | Partie | Samples | Corps Naufrage avec clip | Hache2 | Pic | Veste | Au moins un mesh |
|---|---|---:|---:|---:|---:|---:|---:|
| centre normal montée | approche sol |28|6|0|non visible|0|6|
| centre normal sortie | sol |28|4|9|non visible|0|9|
| centre normal | chaque volée montée/descente |128+128|0|0|non visible|0|0|
| centre reduced montée/retour | sol |28+28|7 / 5|0 / 13|non visible|0|7 / 13|
| centre reduced | chaque volée montée/descente |128+128|0|0|non visible|0|0|
| +.20 normal | volée basse |61|0|36 (543 triangles)|non visible|0|36|
| +.20 reduced | volée basse |61|0|34 (336 triangles)|non visible|0|34|
| +.20 normal matched | volée basse |20|0|12 (209 triangles)|non visible|0|12|
| +.20 vrai idle matched | volée basse |20|0|14 (136 triangles)|non visible|0|14|
| +.20 pose mine matched | volée basse |20|0|non visible|0|0|0|
| +.20 pose mine matched | approche sol |10|4|non visible|2|2|5|
| +.40 normal | approche sol |32|7|4|non visible|0|10|
| +.40 normal | volée basse |61|52 (2350 triangles)|61 (10276 triangles)|non visible|0|61|
| +.40 normal | palier (deux samples) |2|2|2|non visible|0|2|

Les paliers/dalles centrés ont 0 clips dans ces samples. Exemples : au +.20 Hache2 triangle247 dans low:3-rail-r frame34, root (−1.17,2.15,−2.437872); au +.40 peau Naufrage triangle2364 dans low:1-rail-r frame33, root(−.97,2.15,−2.22), Hache2 triangle86 dans low:2-rail-r même frame. Le +.50 est **véritablement refusé par C**, contact low:1-foot:-0.5200000000000001:0, arrêt sol (−.87,−2.128936),32 probes, aucun déplacement forcé après refus. Le +.40 séparé est réellement admis jusqu'à landing:low (−.97,−5.45),95 probes+initial=96, sans sauter un obstacle. Plan immuable vérifié.

Le repo root-relative normal centré : max corps .608145 et Hache2 .804183 sur l'échantillon bande rail ; déport+.20 Hache2 .801394, corps .607568. **Idle** Hache2 .594632 mais clips 14/20 : des rails de marches plus hautes rencontrent des parties du modèle hors bande du root. Donc un simple demi-rayon global n'explique pas à lui seul les intersections. La pose mine dans quelques points ne justifie ni un rangement ni une politique d'action (Pic et Veste clips approche, gesture phase partielle). Aucun résultat d'absence universelle de clip, de contact naturel du pied ou de mouvement complet d'attaque.

## Recommandation prospective J6

La volée wide actuelle a demi-clair .90m, rayon gameplay .29m. En se basant sur l'enveloppe réelle antérieure [ba9080d](https://github.com/FabienROSIER/Duskvarn/blob/ba9080d91786a92588e342d459a6f3fc68be0437/docs/QA-J6-ENVELOPPE-HEROS-ANIMEE-24DEC.md) corps straight .633212m plus marge .05, déport centré candidat ±(.90−.633212−.05)=**±.216788m** (~±.20 pour une étude plus conservatrice) ; ce n'est pas une preuve universelle ni une règle actuelle. Arme tenue .81805m laisse seulement ±.03195m dans cette même borne historique. Au +.20 mesuré, arme seule gêne volée ; au +.40 vrai corps gêne massivement. Une hypothèse largeur 2×(.633212+.40+.05)=2.166424m permettrait le déport de .40 de la bande de corps étudiée, **mais ne résout pas l'approche du bord si le centre peut ensuite se déplacer à une distance native .29 du garde-corps**. Le refus .50 réel est dû au pied, pas un modèle de silhouette.

Préférer profil de dégagement **local J6 lié aux surfaces/rails/pieds réels et aux hauteurs/facing**, valider chemin, corps, portails d'entrée/sortie et palier, conserver liberté de se déplacer dans espace effectivement clair et reculer ; pas centrage forcé, pas d'augmentation globale rayon gameplay, pas colliders invisibles arbitraires. Avant art, mesurer si une vraie pose auteur/attache visible de transport (pas un carrier caché) peut tenir l'arme au sein du profil .20 sans rogner la géométrie ; vérifier la pose avec axe I/II, retour en main, actions d'attaque/minage distinctes, aucune désactivation d'action/équipement. Si profil corps requiert élargissement/modification d'entrée, requalifier géométrie et terrain C avec vrai gabarit, et coût spatial réellement mesuré. Séparer rail, contact semelle et cadence; aucune modification du moteur actuel, pas de conclusion de jouabilité ou de naturel.
