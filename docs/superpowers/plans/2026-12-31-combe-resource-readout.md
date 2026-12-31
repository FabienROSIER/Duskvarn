# Combe resource readout — Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: use superpowers:executing-plans or superpowers:subagent-driven-development. Tests avant code.

**Goal:** afficher l'état réel du bois et des autres ressources de la Combe dans le HUD alpin.
**Architecture:** observation pure des nœuds natifs ; même priorité et géométrie que le geste, mêmes limites de repousse. Public et LAB utilisent le même libellé sans lancer de geste.
**Tech Stack:** TypeScript, Node test, Playwright, Vite.
**Spec:** docs/superpowers/specs/2026-12-31-combe-resource-readout-design.md

## Global Constraints
Aucun changement des écritures, coûts, stocks initiaux, assets et garde d'admission. Pas de publicité du carnet identifié. Conserver les anciens tests. Éviter la sélection active répétée dans le HUD de production.

## Review Focus
En mer et au quai pas d'information fictive ; position réellement joignable ; libellé non obsolète après épuisement ; absence de débit ; blocage réel ; lisibilité mobile et état historique.

### Task 1 — Lecture native et HUD
- [ ] Ajouter à `tests/expedition-massif-camp.test.ts` des assertions sur `alpineReadout` lors des trajets réels déjà mis en place, inspecter la sérialisation identique. RED par absence du libellé.
- [ ] Implémenter `nativeCombeResourceHint(s:ExpeditionSession, selectedId?:string|null):string` dans `src/expedition-massif-camp.ts`, partager les prédicats géométriques/repousse; selectedId est la sélection lecture seule courante, pas autorité. `undefined` signifie déterminer la sélection, `null` aucune sélection. Actif : `Bois : 6 · renouvelable`; épuisé : `Bois · repousse : 5 min jeu`; échéance : blocage structure puis joueur. Aucun hint hors Combe accessible.
- [ ] Afficher dans `alpineReadout` et transmettre la sélection courante des deux interfaces. Aucun changement de geste, aucun rendu d'aperçu.
- [ ] Exécuter `node --experimental-strip-types --test tests/expedition-massif-camp.test.ts`, tests ciblés de ressource et typecheck. Lancer navigateur et recette standard sur candidat exact après regroupement.
- [ ] Commit de la tranche, preuve et checkpoint. Pas de modification main.

## Complément chaleur (31 décembre)
- RED : sur les vraies approches natives graines 42 et 317, la projection thermique est négative mais aucune flèche sur le HUD.
- Correction limitée au texte partagé `alpineReadout`, à partir du taux/couverture natifs ; pas de second pas, d'approximation de distance ou de changement économique.
- Vérifier les trajets avec foyer payé, montée réelle et saturation, et absence de fausse tendance maritime. Élargir les deux tests WebGL de récolte et les deux tests toit/foyer existants : même état réel, même layout, même protections de paiement et de sauvegarde.

## Complément construction et repousse
- RED : sur le vrai site bloquant de la graine 317, la visée ne mentionne pas les quatre ressources renouvelables touchées. Dans une branche native créée depuis le voyage réel de la graine 42, un foyer payé bloque un pin encore vivant mais le HUD promet une repousse.
- Partager le prédicat de distance déjà appliqué par `advanceNativeCombe` entre le devis, le HUD et la repousse ; comparer état actuel et proposé, afficher seulement les blocages nouveaux. Préserver la priorité de l'action et tous les refus natifs.
- Deux parcours navigateur réels supplémentaires (portrait tactile 320×480, paysage souris 844×390) : après récolte native effectivement payée, viser le toit à un endroit bloquant, voir le devis et l'avertissement, annuler, vérifier les octets du carnet, viser de nouveau et payer une fois. Contrôler emplacement et dimensions tactiles ; aucune mutation du slot ordinaire.
