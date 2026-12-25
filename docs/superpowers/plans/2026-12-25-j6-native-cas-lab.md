# J6 Native Read-Only CAS LAB — Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: use superpowers:executing-plans for this isolated task. Steps use checkbox syntax.

**Goal:** Reuse the actual native mutation-epoch identity and native D/L first-placement geometry guard in the candidate-only CAS gate; prove actual native stock ABA and preserve historical J5. No paid J6 action.

**Architecture:** Keep `createJ6CasLab` unchanged. The native world publishes a read-only epoch witness obtained from the existing J5 epoch identity and a LAB snapshot with native eligibility, native geometry and copied stock. A distinct wrapper maps opaque native revision identities to safe monotone numbers and uses the existing CAS port. Its candidate is pure and must never be applied in this lot. A future asset registry remains a separately trusted abstract port; any synthetic test receipt is not actual Blender readiness.

**Tech Stack:** TypeScript, Node test, actual .131 State; original J6 pure and native geometry modules.

**Spec:** `docs/CONSTRUCTION_J6_P1B_READONLY_131_LAB.md`, `docs/CONSTRUCTION_J6_CAS_PURE_LAB.md`, `docs/CONSTRUCTION_J6_P1DB_CASIER_GREEN_LAB.md`.

## Global constraints

- Exact parent 4b89f4c8c40b10703a9fb48c69a2bba1b20b00e2; exact three CAS blobs from d5d38ea389b8c489fe5a4b419719e54b1b7fde93.
- D/L first-placement only, Rivage, actual bench II and grounded player. No add/removal/B/H, native debit, save mutation, loader/render/UI/main activation or public version.
- No new epoch mutation hook in this lot: preserve existing J5 commands and token logic. Actual native commands already invalidate that witness; direct state writes and unhooked ABA are not claimed covered.
- Real native `constructionGround`, `j2Protected`, `j6NativeGuard` and `auditJ6NativeReadOnly`, not duplicated synthetic geometry or guard. Whole state facts + native serialized bytes are compared; no State or candidate mutation.
- Keep no-J6 and old save behavior entirely unchanged. CPU0 runs native suite; no Chrome. New branch LAB only.

## Review focus

- Real crate deposit and withdrawal returns exact bytes A→B→A, must still invalidate stale ticket via native command epoch.
- A clone with identical bytes or replacing and returning to owner must fail; exact State reference gate.
- Direct non-wire State change, refused command and actual `step` invalidate stale confirmation; no claim direct-write ABA.
- Native J5 token still commits after read-only epoch witness and retains original invalidation behavior; no interference.
- Native candidate matches real D/L quote; guard refusal, missing abstract model receipt, and old marked J6 record refuse; no paid entry point.

### Task 1 — Prove native epoch/CAS inputs and read-only wrapper

Files: `src/world.ts` (minimal LAB helper additions), `src/construction-mezzanine-native-cas-lab.ts` (wrapper), `tests/construction-mezzanine-native-cas-lab.test.ts` (tests-first).

- [ ] Write test first for exact real quotes D/L, ABA by actual transfers, owner identity, non-wire direct change, denied native command or step, actual J5 unaffected, native refusal/asset missing/existing J6. Synthetic model receipt clearly labeled, not actual readiness.
- [ ] Run `node --experimental-strip-types --test tests/construction-mezzanine-native-cas-lab.test.ts`: RED missing interface, then implement minimal helper/adapter.
- [ ] Export `readJ6NativeLabEpoch(s:State):object` using existing `localSupplyEpoch(s)` without changing invalidation, and `readJ6NativeLabSnapshot(s:State,epoch:number,revision:number)` with literal native eligibility/context and native guard shared from old read-only preview; expose nothing allowing State mutation. Returns undefined on inability.
- [ ] `createJ6NativeReadOnlyCasLab(assets:Pick<CasPorts<State>,'requirements'|'registry'>)` wraps one CAS and maps each opaque native epoch to integer through WeakMap; scope new D/L only, no auto-ready. `preview` / `confirm` return pure data only; preserve slot reference identity. `snapshot` compares full plain State facts and serialized bytes.
- [ ] Re-run target and historical J5 tests, then full native tests and 60 CI + strict TypeScript + Vite build. Audit paths missing invalidation (discover, sea thermal direct, main direct and session ownership) and document explicitly. Seal evidence in remote LAB only.
