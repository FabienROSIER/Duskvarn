# Haches V2 Implementation Plan (art-only)

> Execute inline in isolated art directory. No runtime nor browser change. Parent verifies final proof and studio.

Goal: genuine Blender refinements of actual Hache1/Hache2, prospective B posture feasibility from native .132 skin and Grip_R, fallback A if unsafe. Planche 3c52dfd already remote and approved.

Task 1: baseline current asset and pose sampling. Read genuine source union 6bbcc56, actual makeBlenderHero/skins/actionPose/GLBs. Sample actual skin, grip/hand and cape geometry; candidate upper-arm negative roll 8, 10, 12° (offline test only) with bounded blend on walk/action transition. Verify exact relative grip and wrist, preserve other limbs; B only if no added intersections and projection improves when relevant. Baseline/current and all candidate data kept, no guarantee every possible pose.
Task 2: new authored head meshes, within current AABBs (body-side no expansion), wider light bevel and darker material web, I/II complete mesh distinct. Preserve real handles/collets and Pic/Veste exact geometry/UV, original base unchanged, lower half atlas pixel exact. Verify old pack fails the new-head-specific check. Fabricate separate editable .blend and export GLB with exact source texture embedded, no runtime URL or validator change.
Task 3: quantify genuine candidate head clearance against true sampled skins/capes, native 844×390 projection with body occlusion, native hand/contact proof. Build true Blender studio daylight from real sampled skin and verified candidate GLB, inspect both orientations; no claim gameplay screenshot. Seal source, logs, images and planche provenance. No browser, no production. If candidates cause new issues stop/fallback A rather than loosening test.

Review focus: old action poses unchanged (candidate only idle/transition); cape I/II and hand contact; new head geometry and exact bounds; true source topology UV and texture atlas; base/Pic/Veste unchanged; J6 movement needs separate future requal, no activation. Existing user request visual readability, no mechanical change.

Ruling: actual rest baseline roll10° world-length floating difference 1.14865e-8 m, grip and Hand_R relations 2.22e-16 / 4.44e-16. Keep strict 1e-8 relative contact matrices, explicitly separate 1e-6 m Euclidean skin world-length precision (one micrometre), no collision margin reduced. RED logs preserved.

Ruling: candidate01 genuine new head passes pack and clearance but projected mean B10° 30.583 < baseline31.495, face33.5 vs40.125; preserve it and reduce sculpt amplitude to keep proven contour (25%) and ridge (40%). No enlargement, constraints unchanged.

Ruling: first close-up studio floor hid the low handle, making it look disproportionately short. Reject image (kept), raise the actual complete tool 0.50m above studio floor to show full shaft; normal pose render unchanged. No model changes.
