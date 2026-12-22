# Moulin des relais Implementation Plan

> **For agentic workers:** REQUIRED: test-first, execution native task-by-task.

**Goal:** mesurer un service de scierie éolienne autonome réellement alimenté et utile en excursion, pas une fin déclarée.
**Architecture:** wrapper simple autour de ClochesSession, machine liée à objets natifs, rack privé local et registre déterministe. Aucun changement de world/live APP.
**Tech stack:** TypeScript natif / node test.
**Spec:** docs/superpowers/specs/2026-12-22-moulin-relais-design.md

## Contraintes
Base .109 exacte, LAB120/token unique, scierie 3→3/45 ou22.5, casier12/rack12, météo/relief vrais, coûts natifs + module 2 bois 2 pierre 2 planches 1 corde, aucun re-débit ni progression hors jeu, aucune publication.

## Review focus
- Blocage terrain/vent et source vide/pleine ; dose conservée à coupure.
- Portée/rive, mauvais identifiant/placement, démantèlement avec lot ou stock ; refus atomique.
- Rack local, consommation sur refus et capacité atelier99.
- Lecteur historique face principal/secours et divergence octets, LAB malformé, reload au milieu.
- Comparaison contre scieries simultanées et canot ; gestes, capital et temps non confondus.

## Tâche 1 – cinématique et flux
- [ ] RED tests import/export : `moulinExposure(world,p)` relief/pare-vent, `moulinWind(world,p,time)` puissance ≤1 ; `moulinSession(cloches)`, `installMoulin(session,sawId,crateId)`, `setMoulinEnabled(session,enabled)`, `chargeMoulin(session,n)`, `stepMoulinSession(session,dt,helm,dir)`, `moulinView(session)` ; test vrai forge/scierie payée, source12→4 lots, sortie12, arrêts, énergie dose unitaire et pas de temps fermé.
- [ ] Exécuter RED `node --experimental-strip-types --test tests/lab-moulin-relais.test.ts`.
- [ ] Implémenter `src/lab-moulin-relais.ts` avec contrats de spec, ledger dérivé et débit au lancement, aucun appel de production ancien modifié.
- [ ] GREEN ciblé ; commit.

## Tâche 2 – consommation, reprise et ownership
- [ ] RED `takeMoulinPlanks(session,n)`, `assembleFromMoulin(session,recipeId)`, `manageMoulinSession(session,id,action)`, `uninstallMoulin(session)` (distance/mer, refus sans débit, démontage/reaffectation, old carnet), `saveMoulinSession`, `readMoulinSession`. Tests malformés et anciens lecteurs `readCarnet` principal/secours dans Store local simulé.
- [ ] Implémenter API, validate strict et token LAB120, reprise exacte en plein lot/mer, coût/time/palier intacts.
- [ ] GREEN ciblé ; commit.

## Tâche 3 – banc réel et verdict
- [ ] `experiments/moulin-relais-bench.ts` ou fichier test banc : deux graines, vrai placement natif et route aller/retour, action payée ailleurs, reprise rouverture en trajet, rack local consommé par recette native. A/B/C/D coûts et gestes réels ; terminal fournit JSON rapport.
- [ ] Mesurer même output et objectif, comparateur parallèle, seuil rentabilité des gestes/coûts, rejeter promesse durée/ligne rouge si seulement confort.
- [ ] Full `npm test`, build, inventaire historique intact (pas nouvelle E2E), docs GDD/TODO/ROADMAP/CHANGELOG distinction LAB, preuve JSON et checkpoint distant durable.
