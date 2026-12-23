# Préqualification indépendante cumul .125 – 23 décembre 2026

**GO ciblé uniquement**, aucune qualification exhaustive, publication ou PR. Source distante vérifiée 97e0a58261ef83e0824a5b7f6ff21c5ae986cb37, arbre edfe74024d79b44fa4181cd967d026e3e8d52292, checkout immutable duskvarn-125-precumul-cpu-qa. Aucun rebuild, changement produit/spec ni retry; fichiers tracked inchangés. Réutilisation du dist privé testé par audit_art : 76 fichiers, SHA256 du JSON canonique 676f2ad848ed22b9935a7965fc301e7fe051e4702afe7dc12df21e54874e0138, manifest recalculé après test strictement égal au préalable. Inventaire CPU 543/179, SHA ec8a4f20ff24b63966d19cda7bb402f06ce988e3e7ccfc7572dc10998dc03447; preuve CPU du lot 733/49 (non réexécutée ici).

## Chromium natif cloud
Du 11:49:39 au 11:59:20 UTC environ, 580394 ms. Chromium du cloud /tmp/dusk-chromium-npm/native/chromium, npm exec playwright test --workers=1 --retries=0 --reporter=list,json. Scratch privé, serveur DUSK_TEST_PORT=49637. **24/24, 0 skip/échec/flaky/retry**; 12 fichiers spec. report_cases du pilote natif vérifie résultat unique passed retry0 et égalité stricte du dictionnaire de 24 identités/métadonnées à la sélection scellée. Pas de forçage de gestuelle ni modification d'assertion.

- UI 8 : arpenteur, Fours et appuis, vrai HUD jour/hache→nuit/sans hache, pictos plans/recettes/camp (chaque portrait 320×480 et paysage 844×390).
- Fend-Sel 6 : requête normale, indisponibilité et reprise, suspension/délai/réponse tardive, dommage sortant, reçu, palissade protectrice.
- Établi 4 : I pose/fabrication, I manquant/retry, II achat réel, secours vrai I/retry II.
- Interop 6 : reprise conjointe refuge/casier saine, pause volontaire et panne; véritable changement de carnet même seed sans ancien fret ni crédit; ancienne porte transport avec réponse tardive et reprise délibérée; descente lourd contrepoids en attente de vrai bloc Blender.

Observation capture portrait plans.png : Mur et Porte ont bien des pictogrammes distincts, libellés lisibles, coût/pose conservés. Capture paysage nuit-sans-hache.png : HUD vrai Cloches creuses exploration, nuit/pluie, ressources et actions, sans hache héritée. Captures locales conservées; observation ponctuelle, pas audit esthétique exhaustif ni revendication d'un rendu nouveau pour tous les angles.

Preuves brutes vérifiées par SHA Git à l'upload, dans docs/proofs/qa125-precumul-independante-23dec/ :
- chromium.log SHA256 8bb1653d483038bb705f3c99e71bf093cda72c9262565fe03de11aff054bcd55
- selected-canonical.json SHA256 3ec63b84f3e129c81db3957aa8fb6f66fdef80c8998858ba1c5595a3223b1220
- green.json SHA256 27f507f5a5259035309e9bdc26ad9bf9d580d93008f30e306300f3027175eb7d

**Limites** : .123 PR119 encore en qualification au moment du test. Le futur reparent exact sur .123 qualifiée/public et son artefact doivent être revalidés (source, inventaire, ciblés, CI exhaustive); ce GO réduit le risque, ne remplace aucun gate. Aucun changement de source, test, Blender, assets ou version produit sur cette branche de preuve.
