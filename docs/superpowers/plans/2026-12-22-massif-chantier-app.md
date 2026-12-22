# Ancien chantier LAB103 Implementation Plan

> Native implementation in isolated cumulative clone, test-first, one renderer capability at a time; no public change.

**Goal:** integrate native optional inherited chantier, with intelligible local actions and continued free exploration.

**Architecture:** native engine sealed cce14f08c; manager and app read-only views separate from renderer. Base terrain remains native, effective support/picking follows presentationMassif. Old 101/102 intact; separate URL gate and explicit safe quai activation.

**Spec:** experiments/massif-ancien-chantier/CONTRAT-DA-UX.md and sealed DA planche/GLB.

## Global constraints
- Flag chantier-lab=1 with massif-lab=1; not dependent on assises flag unless saved player-built assises. No save mutation on opening old slots. New opt-in on first real safe accostage, old explicit lab activation at quay only.
- Legacy and new geometry exact; support actor from effective site; no fake path/roof/collider, no permanent marker; local hint only if LOS or actual interaction.
- Genuine Blender units/bench, 12s loader deadline + distinct retry URLs, late disposal; no fallback or invisible collision.
- No public deploy, 320×568 and 844×390, neutral later.

## Task 1: Manager + pure UI (src/carnets-accueil.ts, src/massif-chantier-app.ts)
- [ ] RED tests: 103 gate independent, primary and backup protection, capability irreversible but phase mutable; old102/101 byte exact.
- [ ] RED tests from true native fixtures: local LOS only, exact action price/why, table access in ruine, no interaction far/in boat; activation pure preview at quay and no changes until chosen.
- [ ] Implement readAdventure/readCarnet/setupCarnets with chantier guard; pure local view and action/recipe state based solely sealed native operations. Run targeted + native.
- [ ] Wire main: first genuine new accostage vs explicit Pause activation for old, contextual small modal with actual actions, confirmation for removal; reuse actual local workshop dialog for old table.
- [ ] Checkpoint commit and durable dedicated branch before asset.

## Task 2: Renderer (src/massif-chantier-visual.ts, src/render.ts)
- [ ] RED tests exact geometry retained2 vs restored5, native supports/brace/ramp, bench actual, ownership and late disposal, no proxy.
- [ ] Greffe sealed DA source/art files and GLB; render from exact native geometry, base terrain unchanged. Host ready/clear/asset gates, 12s timeout and distinct URL retries (two GLB if bench separate). CPU/build.
- [ ] Wire readiness and context loss, protected import/export; no map marker.

## Task 3: QA & seal
- [ ] Real fixtures new quai / near ruine / restored, actions 3 bois, no forced repair for workshop, remove only 3; true height, 320/844 captures and old gate, actual export/import, retry asleep and early/late transports.
- [ ] Full native + build; E2E one worker only with parent slot. Proof screenshots versioned, changelog/TODO actual, durable exact GitHub tree. No human pleasure claim or release.
