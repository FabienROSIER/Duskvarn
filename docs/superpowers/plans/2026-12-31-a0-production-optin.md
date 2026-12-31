# A0 production opt-in — Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: use superpowers:executing-plans or superpowers:subagent-driven-development to implement task-by-task.

**Goal:** make the independently validated A0 runtime discoverable by an explicit title choice while preserving historical production defaults.

**Architecture:** pure mode decision from compiled mode and exact URL parameters; no persistence or automatic conversion. Keep each runtime per document, existing title guard and navigation, unchanged actual save owners. Validate real release build historical root and explicit independent entry separately.

**Tech Stack:** TypeScript, Vite, Playwright, Node tests, existing localStorage/IndexedDB owner proof.

**Spec:** docs/superpowers/specs/2026-12-31-a0-production-optin-design.md.

## Global constraints
Existing historical saves unchanged by viewing/switching; no auto migration or mode setting in localStorage. Only explicit single exact `carnets=independants` enables independent production; invalid/duplicated params fail closed. Union LAB flag path preserved for diagnostics. No main/production merge without exact consent.

## Review focus
- Duplicate URL parameter or unknown value: historical production only.
- Legacy active in another tab during an intended copy: requalification refuses changed physical source; no stale overwrite.
- Back/forward/reload: one document owner and stable route choice, previous data retained.
- Empty and occupied title on small phones: real switch accessible 44px and no state change while switching.
- New mode fresh game, actual movement/payment/save/return: verified actual new identity and no historic writes.

## Tasks
1. Add pure `identifiedEntryMode(prod:boolean,mode:string,lab:boolean,search:string)` returning `'unavailable'|'historical'|'independent'`, plus `switchCarnetHref(href:string,mode:'historical'|'independent',union:boolean)` preserving other query/hash. Test truth table (including duplicates), RED then GREEN. Wire `src/main.ts` compile decision to pure mode; keep title guard. Existing exact static seam assertions updated to assert both disjoint contracts and no code-path mixing, not removed.
2. On production historical title show switch “Aventures indépendantes” and hint “Tes anciens carnets restent séparés.” On independent title show “Jouer les anciens carnets”. Preserve layout, native minimum target, explicit navigation and existing guard. Test old root default & new title route. Bump .154 candidate, exact native manifest and gate, no build env workaround.
3. Build real production candidate. Browser tests: default 797 historical root unchanged, new title entry negative/fresh/clone/cross-tab. Replay existing actual A0 journeys against explicit opt-in route; preserve original union no-flag negative in its own build and all gameplay assertions. Add actual 153 landscape map criterion to opt-in proof. Separate diagnosis exact source/test hashes; qualify every case with no retries/failures.
4. Save exact branch, report proof limitations and request separate merge/activation approval only after full qualification. Human playtest remains explicitly separate.
