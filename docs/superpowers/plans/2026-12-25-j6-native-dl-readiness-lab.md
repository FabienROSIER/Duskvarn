# J6 D/L Native GLB readiness bridge — Implementation plan (LAB only)

> **For agentic workers:** Complete this isolated task using superpowers:executing-plans, test first. Track steps below.

**Goal:** Replace only the synthetic model evidence in the LAB D/L first-placement CAS path with the actual authored GLB stack and an authenticated, explicitly presented owner/pose/plan in a CPU Three scene. No native payment, runtime rendering integration or J6 activation.

**Architecture:** `createJ6NativeDLReadOnlyLab(stage)` encloses `createJ6NativeReadOnlyCasLab` with private model evidence ports, internally calls strict `loadJ6DLBytes`, and builds only an explicit prospective D/L LAB projection derived from native `readJ6NativeLabSnapshot` and `previewAuthority`. Compare full geometry/units, exact semantic intent/quote/ref/ID, native owner/epoch/bytes/facts and actual `mountedJ6DLProjection` identity; generation and scene detach/child events revoke stale evidence. No caller-supplied "ready" or substitute art; no write to State.

**Tech Stack:** Three 0.187.0, strict TypeScript, actual GLTFLoader, CPU test with transparent PNG digest/dimensions shim. All old art, contracts, loader code and native world remain unchanged.

**Spec:** `docs/CONSTRUCTION_J6_NATIVE_CAS_LAB_25DEC.md`, `docs/QA-J6-DL-LOADER-24DEC.md`, `docs/QA-J6-BH-LOADER-24DEC.md`, current exact full union parent after native guards.

## Global constraints
- D/L first placement only. Existing J6 records, add/remove/B/H refuse; full B/H art and loader remain independently testable, not authorized by CAS.
- Real authored GLB D/L 312380 bytes SHA256 `e4f4502805839baab382da93b676301792ff527c6ed5ef14f2c4112e72d31d67`, true accepted loader pack and actual stage/mesh/material. Atlas shim tests actual PNG hash/dimensions; no browser/pixel result.
- Isolated LAB explicit stage, detach only the root this factory created. Do not mount in game renderer, import into main/UI, change any source contract, State, costs, native epoch hooks, save, version or public branch. Candidate pure only, actual bag unchanged.
- Single owner object and private generation. Explicit clear/load/bind/scene remove/add/child mutation invalidate old presentation and tickets. Copy public input bytes before async; stale results disposed, no fallback. Persistent mesh/pose/material mismatches refused. Unhooked instantaneous in-place ABA remains outside proof, no live confirmation claim.
- CPU0, TMPDIR workspace, no Chrome. Keep all existing tests and historical old-reader bytes.

## Review focus
- Authentic authored bytes accepted but not ready until mounted exact projection for owner/plan (real D/L); alternative native valid pose or L must fail while D presented.
- Root/child detach and reattach leaves identical shape but events revoke ticket; scene scale, visibility, mesh/material replacement fail mounted check. Foreign stage siblings preserved.
- Native owner clone/slot replacement and actual native no-op/stock ABA invalidate old evidence; full native State and save stay exact.
- Invalid asset, reload, late decode and dispose revoke readiness; actual GLTF parsed, copied bytes safe against caller mutation, stale bitmap released once.
- No readiness flag passed in, no public or native paid endpoint, no B/H implicit acceptance.

### Task 1 — candidate-only real D/L readiness factory

Files: new `src/construction-j6-native-cas-dl-lab.ts` and `tests/construction-j6-native-cas-dl-lab.test.ts`; do not modify loaders/world/old tests.

- [ ] Write RED tests for D/L true native quote with authentic GLB + accepted pack, absent load/presentation, mismatched valid L/pose/owner clone, actual epoch ABA, root/child/mesh/material tamper and stage visibility/transform, replacement pack/late load/dispose. Verify actual `ImageBitmap` CPU shim validates PNG hash/dimension and release; no browser claim. Verify no real debit/changes and stage unrelated sentinel intact.
- [ ] Run `node --experimental-strip-types --test tests/construction-j6-native-cas-dl-lab.test.ts` and observe RED missing factory.
- [ ] Implement factory `createJ6NativeDLReadOnlyLab(stage:T.Object3D)`: `load(raw:ArrayBuffer):Promise<boolean>`, `bind(owner:State):boolean`, `present(owner:State,intent:AuthorityIntent):T.Group|null`, `preview(owner,intent)`, `confirm(owner,token)`, `clear()`, `dispose()`. Internally instantiate one native read-only CAS and private requirement/registry callbacks. No caller assets/ready port.
- [ ] Install: clear old owned root, cancel active preview, dispose old pack; copy input bytes synchronously, true strict loader. One pending request identity; late/cancelled decoded packs dispose. No external mutation can change bytes after hash. Monotone generation fail closed.
- [ ] Present: exact bound owner, first D/L only, real native snapshot and fresh pure authority ticket, exact plan options including perimeter; actual accepted projection mounted in explicit stage; after mount validate native snapshot/epoch and mounted root. Retain owner/pack/root/plan and full ticket geometry, semantic intent, exact cost/id/ref. Attach root removed/child-added/child-removed listeners to revoke.
- [ ] Verify: model evidence registry derived only from actual current selection; `mountedJ6DLProjection`, native owner epoch and bytes/facts all unchanged; matching native CAS geometry/units/intent/cost/id/ref; one required authored artifact digest per real unit, no false loaded flag. On successful or refused same-owner confirmation clear presentation; never apply candidate.
- [ ] Targeted tests then full native + both historical loaders, 60 CI, strict TypeScript, Vite build byte-identical to prior LAB union, exact old reader. Seal proof and explicit limitations. No Chrome/main/PR/production.
