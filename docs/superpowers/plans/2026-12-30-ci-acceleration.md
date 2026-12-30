# CI acceleration Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: use superpowers:executing-plans; steps use checkbox syntax.

**Goal:** Reduce end-to-end CI latency without removing or weakening any test or release proof.
**Architecture:** Repair strict promotion metadata/artifact contract, rebalance deterministic complete-file shards, remove unnecessary native->browser dependency; keep publication conjunction.
**Tech Stack:** Python unittest, GitHub Actions, Playwright, Node24.
**Spec:** docs/superpowers/specs/2026-12-30-ci-acceleration-design.md

## Global constraints
- 788 browser journeys and 2292 native tests exact; no source/asset/game modifications, timeout increases, flaky acceptance, missing evidence or public branch changes.
- Use only authorized GitHub repo and own cloud. No paid runners. Keep main exact .146 until explicit authorization.
- Proofs bind exact checkout tree, run, attempt, manifest hashes and complete per-file inventory; no weakening of CI policy-change fallback.

## Review focus
- Old 5-lane receipts, duplicate/missing/extra shards, wrong attempt must fail.
- Native job/artifact extra, duplicate, wrong provenance, wrong digest, missing or failed native must fail; correct 18 groups must pass metadata.
- CI/test changes cause full fallback even if PR passed.
- If one stage fails, prepare-pages cannot run; rerun must use same attempt and not promote.
- Old main or mismatched tree/receipt never publishes.

## Tasks
- [ ] Baseline CI: `python3 scripts/ci/test_pilot.py`, `python3 scripts/ci/test_promote.py`, `python3 scripts/ci/test_planner.py`. Save logs and actual latest durations (production run 52701975015: browser [2404,2398,2465,1982,2597] seconds; all 788 passed).
- [ ] Promotion RED→GREEN: `scripts/ci/test_promote.py` independent hardcoded 18 expected group IDs, exact completed native jobs + aggregate, exact artifact names. Add missing/extra/duplicate/wrong-attempt/failure negatives. `promote.py` derive from native_manifest.json, require exact native evidence set, verify metadata and digest using artifact(), validate evidence against source checkout tree and manifest (reuse/extract strict native_gate aggregate logic, no weakening current native aggregate). Check current independent native gate before prepare-pages. Preserve validate_policy unchanged.
- [ ] Ten lanes RED→GREEN: `planner.py` SHARD_COUNT=10; `pilot.py` loops follow planner.SHARDS; `validate.yml` matrix and blob merge 1..10; modify only CI fixture tests in `test_pilot.py`, `test_planner.py`, `test_promote.py`, keep historical bad lane-set negatives. Exact union, inventory proof and strict results unchanged. Benchmark using real history, no fictitious measured duration. Verify no hidden hardcoded 5 (including tests and workflows).
- [ ] Parallel RED→GREEN: in `.github/workflows/validate.yml`, promotion preflight may run alongside native; build depends on promotion only; PR promotion skipped; main fallback builds promptly after preflight decision. Keep native-verify mandatory in prepare-pages, retained branch/rerun/exact conjunction. Update workflow invariant tests for that topology; failed native, failed fallback and failed promotion proof paths cannot deploy prematurely. No publish from PR.
- [ ] Commit coherent changes, branch `dot/ci-accelerate-146`; public repo authorized, no main merge yet. Full real PR recipe 788/788, 2292/2292, verify pure guard suite and measured elapsed wall clock. Compare previous 5 lanes. Document real results, promotion behavior and remaining unknowns, no unproved speed claims. Seek only production integration authorization when appropriate.

## Checkpoint 09h28 CET
- Exact stable clone ff2ad3e and isolated branch created. `test_pilot.py` baseline 33/33; baseline full promotion matrix still executing.
- Reproduced actual `PromotionRejected: wrong job result` in focused independent fixture with 18 native jobs plus aggregate. Updated PASS and artifact-name set from native manifest; targeted RED→GREEN 1/1 and Provenance/Artifacts/Policy/Transfer 22/22. Not yet complete: add real native evidence validation and negative proof tests, then lanes and concurrency. Keep test policy fallback unchanged. Current public release untouched. No new remote commits yet.

## Checkpoint 09h35 CET
- Deep native evidence validation added: independent RED missing implementation → GREEN; rejects wrong run/tentative/tree/head/manifest/digest/files/processExit/summary and duplicate log summary. Replayed all 18 **actual** PR141 artifact ZIPs (run52629328736) and confirmed SHA256, synthetic checkout f46dace..., 2292 native tests and 413 files; 23/23 targeted guard tests green. Current native gate remains mandatory and CI/test policy fallback unchanged. Next tasks ten lanes and concurrent stage validation.

## Checkpoint 09h37 CET
- Ten lanes deterministic, real gate proofs exact; fixture tests reject old 5, missing 9, extra 11, duplicate, stale/changed identities; test_pilot 33/33 and planner9/9. History includes actual complete PR141 (run52629328736) and production run52701975015 merged results (788 each, 246 files, no retries/flaky/fail/skip), ZIP SHA256 ca757a3c7a0bf73819aa58012fc9234c48513c4b4e856fdda98ef0583fbbc05f and 5d0ff5eba1383e4d0969f164cea2ee4af95eaa34ad04f64b7866717f42fcc56f. All earlier measurements remain in history, latest three used for weights; any invalid historical row still rejected. Using same 788-case listing, projected ten lane costs [1397,1401,1401,1401,1398,1397,1397,1397,1398,1400] seconds vs five [2797,2798,2798,2798,2797], exact counts [81,81,69,67,88,82,68,84,76,92], no omitted or duplicated cases. Not an actual elapsed time prediction until CI run.
- Parallel workflow: independent native and promotion jobs; browser build waits promotion only. prepare-pages still requires native-verify success plus exact full-browser proof or promotion proof. RED→GREEN concurrency tests: no publication under failed, cancelled or skipped native even when browser passes; old dependency rejection. Full promotion guard matrix in progress. Main untouched. Fabien also requested .147 contours/regrowth separately: PR142 run52712746287; don't conflate game branch and CI branch or merge without scoped approval.

## Checkpoint 10h55 CET
- Run52713681305: 9/10 browser lanes green; one timed-out case seed77, 787/788, durations [21.4,15.8,18.8,24.5,22.3,21.6,31.5(red),21.2,20.3,29.2] minutes. Both genuine trace attempts reached the original final reload at wall t108.9/109.3, after all prior real assertions; install reached at t93.2/93.6. No gameplay assertion failed. Kept each stage's original 110s bound; split at actual sail installation, use the genuinely saved raw carnet in the next serial stage (no pose or inventory fixture replacement), preserve all original asserts and final reload, add explicit save/restore assertions. Seed42 unchanged, other cases unchanged. Whole spec now 5 instead of 4 tests, full inventory 789 vs 788 (same journeys, one additional stage). Diagnostic run52721128096 on 3 independent runners, all 15/15 with no retries: seed77 install 72/56.3/72 seconds, resumed hearth17.6/14.5/17.8. No changes to the game. This requires a fresh complete CI candidate. .147 PR142 separately green 2293/2293+788/788; production approval requested; base may change, verify fresh before merging.

## Checkpoint 11h29 CET
- PR143 run52725721991 strict GREEN: native 2292/2292 exact; browser 789/789 [78,85,76,69,79,86,69,84,82,81], browser durations [1004,1548,1765,954,1154,1279,1754,1623,1683,957]s ; zero flaky/skip/fail; build 101 files. Actual wall time approx 33 minutes, slowest browser 29m25s. Source unchanged. No promotion or Pages step on PR. PR142 .147 separately strict green (2293/788).
- Combined candidate: union of the two independently green branches, only merge conflict native_manifest testsTree (resolved to exact union of tests, .147 source and 2293 native preserved). No main modification. Requalify all 2293+789 before offering one production deployment, with explicit user approval; PR142 remains available separately if user elects it. This prevents two successive production deployments and avoids changing gameplay while tuning CI.
