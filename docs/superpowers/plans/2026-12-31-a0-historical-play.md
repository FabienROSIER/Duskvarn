# A0 historical play Implementation Plan

> **For agentic workers:** Follow the approved A0 direction and native execution; steps are checkable.

**Goal:** Keep historical Massif playable in a separately selected runtime, without silently attaching it to a new identity.
**Architecture:** Compile-only A0 gate remains; exact URL mode selects one runtime per page. Existing native legacy app/IDs remain intact. Navigation is title-only, reloads the document and does not change saves.
**Tech Stack:** Vite, TypeScript, actual Chromium WebGL and IndexedDB.
**Spec:** docs/superpowers/specs/2026-12-31-a0-historical-play-design.md

## Global constraints
- LAB only; base 0314d401, no production or PR145 activation.
- Preserve save namespaces, ordinary/adventure lock boundaries and old bytes until a real authorized action is performed by the test player.
- No inference of historical lineage, forced migration, synthetic runtime state, or new API that changes a save.
- Default build without flag does not show the switch or change its path.

## Tasks
- [ ] RED actual compiled title with an old sealed Massif and a distinct identified pair; new switch absent on prior source. Assert no changes merely on switching.
- [ ] Make compile capability and legacy-play opt-in separate constants in src/main.ts; existing legacy code (including public-release UI mode) executes only after explicit choice. Add a title-only button and an explanatory catalogue note, preserve other URL parameters. No writers or transaction changes.
- [ ] GREEN PC and mobile with real harvested old Massif, saved revision and preserved unrelated identified row, then return title and switch back. Standard compiled no-flag regression with query additionally absent controls.
- [ ] Requalify all identified prior scenarios on exact branch and check native identity/legacy codec tests. Record limitations and decision about activation separately.
