# Pictogrammes Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:executing-plans.

**Goal:** Plans et carnet intégralement illustrés, distinction des spécialisations.
**Architecture:** Symboles SVG 24x24 pour plans et postes, 64x64 gravures de matériel. Les pictos décoratifs accompagnent le texte.
**Tech Stack:** HTML, SVG, TypeScript, CSS, node:test, Playwright.
**Spec:** docs/superpowers/specs/ui-pictos-design.md

## Global Constraints
Aucun changement gameplay, données, modèles ou publication.
## Review Focus
Petits écrans, ressources du casier, postes renforcés, recettes bloquées, textes accessibles.
## Task 1
- [ ] Tests natifs de couverture des symboles et des recettes et du camp, constater RED.
- [ ] Extraire les silhouettes actuelles vers symboles et ajouter porte/caillebotis, variantes II, ressources casier et cartes Camp.
- [ ] GREEN, suite native, build.
- [ ] Préparer scénario Playwright tactile (sans exécuter Chrome) ; documenter audit et captures à faire, commit isolé.
