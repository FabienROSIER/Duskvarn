# Future LAB — abri de travail utile
Not a production change, and not a bonus implementation.

## Geometry and current RED
Authentic assets: `src/assets/abri.glb` (see `art/abri/README.md`) and `src/assets/scierie.glb`; improved permanent frame: `src/assets/ateliers-ameliorations.glb` from the artist's source branch 076952213f80225da2acd89729dc7a35c0c366b6, used with the independent cutter and lumber.
The manufactured cloth is 3.70 × 2.68m, high edge -Z, low edge +Z. The saw is 2.245 × 0.979m and the tallest beam reaches 2.174m; the highest triangles occupy only a narrow strip (Z ≈ -.101…+.112m). A full tall box is too conservative: it intersects the cloth even where the actual machines do not.

Candidate authored socket: in roof local coordinates, saw center (0,-.65), same bearing. Seed118 at roof=(-9,17), saw=(-9,16.35), actual ground height relative saw=-.019896m. The new native pair must accept in either placement order, keep both ordinary costs, and still forbid the low-side pair. `node --experimental-strip-types --test tests/abri-travail.red.ts` demonstrates today's radial <1.04m guard rejecting both safe intentions, without bypassing any native guard.

Use actual socket transforms (negative Three.js bearing in the XZ frame), ground height at both pivots and conservative tiered envelopes derived from the *two* authored saw frames plus moving blade/stock. Require genuine cloth projection over the machine and clear front access, not a radius. No broad exemption for roof overlaps. Validate open approach strip and posts, rotated equivalence, existing fire, all ordinary construction/terrain/landing/protected route guards, both placement orders and persisted transforms. Recheck upgraded saw geometry before allowing improvement under this roof. If authentic geometry or clearance contract does not support an adequate socket, author a taller dedicated canopy from a prospective concept board, not runtime deformation.

## Subsequent separate economy tranche (not in this branch)
Only ordinary sawmill I: if sheltered at the **start** of a lot, a modest optional 36s cycle instead of 45s; outdoor remains exactly 45s. Improved saw II stays 22.5s independent of canopy (no stacking or reduced missions). Explicitly announce duration before start, including casier funding; lock the chosen duration for the paid batch. Removing/rebuilding a roof, weather, reload, switching nearby roofs or advancing time cannot change already paid duration or reward. Old batches without the new field retain 45/22.5s and old carnets remain byte stable. An explicitly required new capability only while a new shortened batch needs it, validated for v6 and wrappers v7–v9; older readers recognize the carnet as future, never silently recalculate. Keep ordinary mission timing and alternative route, and check all mission consumers before activation. No new compulsory work or materials.

No browser, renderer or gameplay changes in this RED.

## Measured blocker before any placement change
Reproducible read-only SAT probe: `python experiments/abri-travail/probe.py /path/to/ateliers-ameliorations.glb` (NumPy; the optional GLB is the authentic future art pack, not downloaded or duplicated in this branch). Exact SHA256s:
- abri: 88277bfc696c35d221f13e6127ac8fa7f6d25ec1a32c7890bace2e4d39ba5799
- scierie I: af5d4c5c04183fd3b4768ad797c60611c30bf118a814cbc890d7127a552d3781
- improved station pack: c5b0e5998a7a715f6efb0c439d5fed6c4a504ec79b1e9570f998c5408b903726

High-side socket -0.65, cloth-vs-sawmill intersecting triangle pairs (zero is necessary, not sufficient for clearance):

| Actual ground ΔY (saw minus roof) | I | II |
|---:|---:|---:|
| -0.019896 | 0 | 20 |
| 0 | 0 | 28 |
| +.02 | 0 | 32 |
| +.04 | 0 | 50 |

Frame, swept cutter box and lumber box gave zero intersections throughout these four samples. On low side +.65 at ΔY -.019896, cloth intersections: I 239, II 378. A search for II nearer the high eave finds zero only at offsets -.82 or -.84 on favorable ground -.019896: even level ground detects 16/14 triangle pairs, respectively. The saw rear edge then almost touches the cloth edge (≈-1.31/-1.33 against -1.34). This is not a robust, upgrade-safe socket. Do not add the overlap exemption or bonus yet. Prefer a dedicated taller authored work canopy with explicit clearance around both levels, open worker access and safe foot locations; coordinate a prospective design board before Blender. Retain the current shelter and all old placement rules.

### Proposed dedicated canopy contract (prospective, not an authored model)
- Pivot at ground centre; +Y up, +Z worker-facing. Approximate cover: X ±2.10m, Z ±1.90m. Four support centres X ±1.85m, Z ±1.60m; each footing at most .32 × .32m, bases buried at least .25m. Verify sampled ground at each support (initial tolerance ±.15m relative to pivot).
- Both saws and moving accessories fit conservative local X ±1.125m, Z ±.492m, Y -0.15…2.175m. Dedicated socket at local X 0, Z -.45m, same bearing as canopy. Resulting saw extent Z -.942…+.042m. Support centres leave enough clear side/back space; no brace or rail intersects machine or working path.
- Underside of *cloth and structural cross-members* at least 2.55m above canopy pivot throughout machine and worker approach zone (prefer ≥2.60m, ridge ≈2.95m). With saw-ground delta ≤+.15m this guarantees ≥.225m vertical clearance above the conservative machine envelope, independent of exact high triangles.
- Worker approach: central open corridor X ±.65m, Z +.04…+2.10m, player radius .29m, genuine interaction stopping point near .71m ahead of the saw. Keep front open; verify actual walking and interaction on both mirrored/oriented poses. No new obstruction to dock, fire or other protected route.
- These dimensions are design targets for the prospective artistic board, not evidence of an existing GLB. Adopt only after exact asset geometry, all feet, both saw stages and gameplay route validation. The existing ordinary shelter and recovered sail keep their old meaning and placement rules.
