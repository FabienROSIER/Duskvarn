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
