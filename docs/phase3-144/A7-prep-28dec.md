# A7 — mesure préparatoire de la valeur des trajets et retours

**Étude/diagnostics seuls, aucune implémentation A7.** Base exacte A3 produit <code>493d9284f702bcbda88d611c3b2c14fb2ede3fa5</code>, tree ce6c60d294f8a7091c72560036cf37278fe73f25. Plan consolidé approuvé e2616a43 (A7, AR08/09, T7a–d), inventaire détaillé 417df7d7563671865cf1583a6bfe79551dbb7dc2. A4/A5/A6 doivent être intégré/qualifiés avant correction A7, notamment aide structure, missions/choix et vrai propriétaire. Ne pas faire évoluer l'économie, les temps natifs, PV, coûts, règles de combat, générateur, sauvegarde, ni implémenter une queue ou A8. Aucun nouveau modèle. Vérification humaine de plaisir et choix spontané **non effectuée**.
 
**Reproduction** : depuis ce produit exact, `node --experimental-strip-types diagnostics/a7-prep/native-probes.ts` (script et résultats complets adjacents). 26 trajets outils, 4 comparaisons emplacement même graine, 20 scénarios production, 6 alternatives réelles depuis deux carnets poisson, 5 cas de clamp et seuils ressources 2/4 m. Aucune action d'achat, récolte, marche, traitement d'horloge, collecte, pêche ou démontage remplacée par un gain fictif. Les comparaisons contrôlées partent d'un stock explicitement déclaré et d'une position de camp connue quand nécessaire ; ce n'est pas la preuve d'une campagne de progression depuis zéro. Les deux trajets poisson partent des vraies sauvegardes historiques enregistrées de .144 et n'ajustent plus les ressources/vitals en route. Le driver marche et récolte à cadence fixée (0,15 s jeu intergeste), ce n'est pas une mesure de vitesse physique humaine/animations/FPS. Matrice native existante re-testée sur 493d : **102/102** natifs, zéro échec/skip, 7,293 s, les mêmes 18 fichiers recensés par inventaire417df7. Pas de navigateur en phase préparatoire.

## T7a — coût, effort et temps effectifs du trajet

Même graine, vrai établi posé, achats natifs minimum pour chaque rang (pas de copie d'un drapeau II), vrai aller/retour à pied depuis le camp, sélection de la bonne cible et vraie récolte jusqu'à épuisement. L'effort est la somme des débits réels en souffle (contrôlés avant/après chaque récolte). Le temps inclut marche et intervalles réels du driver, pas achats instantanés dans le carnet ni temps de décision humaine. Les routes ont fini sans chute et sans remise à zéro du souffle, tous les dépôts épuisés.

| Graine/nœud | Nature | Sans outil : gestes/effort | Base | I | II | Temps aller/retour+récolte base → II |
|---|---|---:|---:|---:|---:|---:|
|42 wild-7 (7 bois)|renouvelable|7/28|3/21|3/18|2/10|10,883 → 10,733 s|
|42 wild-38 (6 bois)|renouvelable|6/24|2/14|2/12|2/10|27,200 → 27,200 s|
|42 wild-0 (7 bois)|fini|7/28|3/21|3/18|3/15|17,383 → 17,383 s|
|42 wild-5 (6 pierre)|renouvelable|6/24|2/8|—|2/6|21,733 → 21,733 s|
|42 wild-9 (6 pierre)|fini|6/24|2/8|—|2/8|16,067 → 16,067 s|
|29039 wild-7 (6 bois)|renouvelable|6/24|2/14|2/12|2/10|25,800 → 25,800 s|
|29039 wild-14 (7 bois)|renouvelable|7/28|3/21|3/18|2/10|20,750 → 20,600 s|

La marche entre dépôt et camp rend le souffle naturellement : à tous ces retours depuis le camp de départ, souffle100. Cela n'annule pas l'intérêt du II quand on enchaîne des dépôts ou doit garder de l'énergie pour la fuite : sur le pin7, minimum souffle81,7 (base) vs91,35 (II). À facture contrôlée comprenant établi commun 5 bois/2 pierres/2 fibres, hache base total7/4/3 ; II minimum 21/16/11 via composants réellement fabriqués et consommés, soit +14/12/8 sur la base. Pic base (hache requise pour fabriquer une planche) total9/7/5, II 21/16/11. Ce ne sont pas les prix d'une recette isolée, mais les totaux de préparation de notre fixture ; afficher en jeu chaque vrai prix actuel, pas ces totaux universellement.

**Contre-épreuve stratégique** : un second site de camp à proximité du pin7, mais établi à 8,237 m du dépôt (>4, ne bloque pas la repousse), payé avec la même facture. Le driver marche du départ au nouveau site en 4,267 s une seule fois, puis récolte et revient.

| Outil | Camp départ, site à 27,046 m | Camp près du pin, 8,237 m | Souffle au retour proche |
|---|---:|---:|---:|
|Base|10,883 s|2,550 s|92,05|
|II|10,733 s|2,400 s|100|

Le lieu du camp change davantage ce trajet que le palier. Les deux choix se complètent : camp proche réduit déplacement, outil amélioré garde de la réserve d'effort. Ni restriction de sac ni hausse artificielle du gain requises. Faire apparaître cette information sans prescrire une base obligatoire.

**À implémenter après A6** : étendre la lecture seule de `world.ts:resourceCycleFor/resourceCycleInfo/resourceCycleHud` avec effort de la **même** vraie `gatherPlan` lorsque le geste est accepté ; sortie « +4 bois · 5 souffle » (ex. pin renouvelable II), pas une formule lointaine, aucun gain si sac plein/souffle insuffisant/cible masquée. Éventuel nombre de gestes conditionnel issu du même oracle et quantité restante, ne pas supposer un parcours/sprint ni une promesse de récupération. `main.ts` garde priorités menace/cold/geste/quai, `axe-ui.ts` distingue acquis/monté, aucun changement des coûts. Dépôt6 ne mérite pas une promesse de 2× vitesse ; rang II bois7 renouvelable réduit les gestes, effort moindre même fini, picII fini inchangé.

**Combat B06** : retest natif existant de Fend-Sel (42PV, orientation/cadence, 9/23/34), Patelle (54PV/portée/LOS) et Lisière contournable. Aucune preuve nouvelle de défaut graphique : actualiser en A7 avec vrai navigateur nuit muette sur plusieurs frames (alerte, trajectoire engagée, esquive, contact, fuite, retour), mobile/PC et mouvement réduit ; `fend-sel-browser`, `fend-sel-cadence-mobile`, `patelle-tactile-angles`, `lisiere-mobile`. Corriger uniquement contraste/cause réelle si reproduite. Pas de faux hitbox, nouveau PV, probabilité, loot ou arme. Les 102 tests ont vérifié l'acquis moteur, pas un playtest humain de plaisir.

## T7b — moment utile de revenir, pas de file

Deux implantations contrôlées sur graines42/118, mêmes recettes et temps monde natif. Bâtis réellement payés, 0 mort, mêmes résultats sur les deux graines, A3 vrai aperçu/confirmation de chaque paiement. Lot seul payé une fois, ou **deux paiements manuels successifs** à maturité (retrait + relance A3, le second lot n'existe pas avant son paiement), ou deux scieries réellement payées à portée du joueur et lancées séparément à t0. Temps de trajet entre ateliers n'est pas attribué arbitrairement (ici deux ateliers accessibles depuis la même position), temps de pose/choix du joueur non compté. À chaque horizon on distingue planches effectivement collectées et encore mûres : total ci-dessous = collectées + mûres, jamais du stock fictif.

| Configuration | 15 s | 30 s | 45 s | 90 s | Prix préparation (bois/pierre/fibre + composants) |
|---|---:|---:|---:|---:|---|
| I, 1 lot |0|0|3|3|6/4/2|
| I, 2 manuels successifs |0|0|3|6|6/4/2|
| I, 2 scieries parallèles |0|0|6|6|12/8/4|
| I auvent, 1 lot |0|0|3|3|12/4/6|
| I auvent, 2 manuels successifs |0|0|3|6|12/4/6|
| II, 1 lot |0|3|3|3|6/4/2 +2 planches/1 corde|
| II, 2 manuels successifs |0|3|6|6|6/4/2 +2/1|
| II, 2 scieries parallèles |0|6|6|6|12/8/4 +4/2|
| II auvent, 1 lot |0|3|3|3|12/4/6 +2/1|
| II auvent, 2 manuels successifs |0|3|6|6|12/4/6 +2/1|

Au cas manuel I à45, **3 réellement dans le stock + 0 mûre**, le second lot a débité les 3 bois supplémentaires et vient d'être lancé. À90 : 3 dans le stock +3 mûres. Cas parallèle I à45 : 0 dans le stock, 6 mûres, deux paiements initiaux distincts (6 bois), et coût d'une deuxième scierie en plus. Cas seul I à90 : 0+3, 3 bois restent non engagés ; laisser le camp ne double jamais le rendement. Cas II couvert, relance effective à20,25 s, second prêt à40,5 s ; I couvert relance40,5 s, second81 s. Le temps fixé au lot n'est pas recalculé à la collecte. Résultats détaillés indiquent bois payé et remaining exact à chaque horizon.

Papier uniquement : une hypothétique réservation prépayée de deux lots avec même facture6 bois n'aurait **pas** de rendement supérieur au joueur présent qui relance à maturité : elle supprime une visite intermédiaire, I : 2×45 = 90 s, II45 s, II couvert40,5 s. Le bénéfice est la liberté de s'absenter longtemps, à comparer au coût/usage de deux scieries, à la capacité de sortie et à un besoin concret de 6 planches. Aucune queue implémentée ni recommandée sans choix humain et deux usages volontaires. La vitesse ne multiplie absolument pas le rendement au-delà des intrants payé.

**A3 a déjà livré** : source/devis consentis, effet avant diagnostic, quantité/temps exacts (y compris 22,5/20,25) et progress actuel, retrait seul quand relance refusée. A7 ne les refait pas. Vérifier `carnet.ts:relayLots/relayLotText/shoreRelays` et `world.ts:readyStation/readyPlanksNearby` au retour concret, ne signaler la quantité que localement/retrait possible, annoncer stock plein si vrai (pas de livraison distante). Test humain H4 : demander au joueur de choisir jusqu'à quand explorer et quand revenir à son camp, sans orienter vers relance/2e machine ; s'il n'a pas de deuxième usage spontané, **abandonner la queue**, pas de fonctionnalité compensatoire.

## T7c — poisson : un outil de survie, pas une obligation

Deux anciens carnets authentiques `premier-poisson-etats.json`, seed42 : foyer sain Rivage, foyer Goulet blessé et gelé. Première consommation native dans chacun, puis trois branches clonées identiques (rester55 s, vraie récolte d'une baie de cette rive, vrai trajet d'un deuxième filet). Le scénario poisson a réellement navigué quand le camp était sur l'autre rive, marché au bloc/levier, abaissé le filet et attendu ~3,517 s jusqu'au **vrai** banc sous filet, relevé et rentré au même foyer ; aucun niveau, corde, poisson, vie, souffle ni stock attribué pendant la route.

| Camp après première prise | Alternative | Temps de jeu du driver | État au retour / fin |
|---|---|---:|---|
| Rivage sain | repos |55,000 s|HP100, souffle100, repas0|
| Rivage sain | baie wild-39 |7,100 s|HP100, souffle100, repas51,5 restant|
| Rivage sain | deuxième poisson (deux traversées) |83,200 s|avant repas HP100/souffle100/repas0 ; après HP100/souffle100/repas55|
| Goulet froid | repos réel à l'ancien foyer |55,000 s|HP100, souffle100, chaleur100|
| Goulet froid | baie wild-53 |3,367 s|HP93,55, souffle100, chaleur23,76, repas53,37|
| Goulet froid | deuxième poisson (7 s réchauffement inclus) |60,050 s|départ HP100/chaleur98 ; retour avant repas HP65/chaleur0, après repas HP87/souffle100/repas55|

Aucune chute, pas de coût de corde supplémentaire (montage déjà acquis), pas de deuxième poisson simultané, aucun stock créé. Les trajets n'ont pas la même durée ; une baie prise juste avant une activité donne le même repas55 et +22 souffle que le poisson, sans soin. Chez le joueur sain éloigné, 83 s pour aucun soin ni gain immédiat de souffle n'est pas une raison intrinsèque de traverser. Au Goulet froid, même avec prise réelle et +22 HP, l'aller-retour dégrade la vie comparé au réchauffement gratuit ; le joueur raisonnable peut préférer attendre ou préparer un abri plus près. La pêche est une option lorsqu'il est déjà sur place, blessé ou prévoit un voyage, et pas une chaîne obligatoire, un bonus artificiel ou une économie à nerfer.

Les cinq essais ciblés de plafonds confirment : 100/40/meal0 → 100/62/55 ; 90/100/0 → 100/100/55 ; 100/100/55 refus inchangé (octets et poisson) ; 100/100/0 → bénéfice repas seul55 ; 90/100/55 → +10 vie, repas déjà55. Le résultat générique « +0 vie · souffle et récupération renforcés » à souffle100 est peu informatif, pas un défaut de moteur démontré. À corriger : devis soin lisible avec seuls gains réels (ex. « +22 souffle », « +10 vie », « Récupération renforcée : repas porté à 55 s », aucune promesse de durée ajoutée si déjà55). Dans `world.ts:carreletFishBlocker/eatCarreletFish` partager calcul de clamp pur avec `main.ts:drawBook`, ne changer aucun effet. Conserver baie, pansement, foyer allumé requis, état réserve, capture phase native A2 déjà lisible, câble occupé, source/repère. Ne pas inventer un feu, une faim ou un conseil hors découverte. H7 : vrais joueurs choisissent librement si second usage intéressant ; aucune préférence humaine mesurée ici.

## T7d — renouvellement et implantation crédibles

Seed42, pic II réellement acheté, `wild-5` et `wild-9` tous deux 6 pierres au départ, récolte native après vraie marche et prise de cible. Le premier donne4/geste, souffle3, timer2700 s seulement après épuisement ; le second donne3/geste, souffle4, **aucun timer**. Les états avant/après sont observés via `resourceCycleInfo` et `planSelectedResourceGather` (lecture seule). Positions de frontière déclarées dans les clones épuisés, horloge native avancée sans simuler le combat/mort (fonction `stepOffshoreClock` déjà employée par les tests existants), vrai feu payé pour le bloqueur bâti. Résultats :

| Distance joueur | wild-5 passé échéance | wild-9 après même attente |
|---|---|---|
|1,99m|0, bloqué joueur|0, définitif|
|2,00m|6 repoussées|0|
|2,01m|6 repoussées|0|

| Distance ouvrage payé | wild-5 passé échéance |
|---|---|
|3,99m|0, « ouvrage bloque la repousse » ; démontage par la règle existante (remboursement natif), tick suivant →6|
|4,00m|6|
|4,01m|6|

Les seuils sont stricts, ne pas inventer un rayon différent, une suppression de nœud ni interdire construction. Le HUD existant décrit déjà correctement la repousse et le stock fini, et masque quand autre vraie interaction prioritaire. A6 signale le bloqueur réel si nécessaire, A7 réutilise sans second solveur ; montrer le coût en souffle utile depuis le même plan de récolte, jamais déduire de texture, géométrie ou nom seul. Aucun changement du générateur, délai ou basalte. Les deux camps du pin7 illustrent par ailleurs un choix d'implantation réel ; autre graine change le temps pour atteindre le même type de ressource, pas la règle.

## Gate de développement ultérieur

Ordre proposé : (1) A7a oracle lecture seule effort/rendement actuel, sans modifier les commandes ni A6 ; (2) A7b auditer retour après A3, corriger seulement lacune observée du signal quantité/temps, conserver 99 planches/capacité et zéro production hors ligne ; (3) A7c aperçu repas/texte résultat exacts, pas nouvelle mission ; (4) T7d réutiliser l'aide A6 et valider seuils, puis actualiser preuve combat navigateur nuit muette ; (5) H4/H7 humain si possible, sinon non validé. Aucun prototype de queue, automatisation, équilibre générateur ou réécriture majeure avant décision distincte. Le plan initial et l'inventaire restent sources de vérité. Après intégration A0–A6, recalculer les témoins sur le HEAD cumulé et écarter les corrections déjà réalisées. 
