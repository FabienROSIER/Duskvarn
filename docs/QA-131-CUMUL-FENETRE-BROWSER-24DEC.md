# Cumul prospectif .131 fenêtre sur .130 — 10 vrais parcours ciblés (LAB)

Runtime exact `0fb99cbb5e15a0ac5c21abc16776a955c223ed0b`, arbre c3ee751c07b3006572eedb3321c3efd6f810a8a0, parent staging .130 cf2d10e. [CPU et union](QA-131-CUMUL-FENETRE-NATIVE-24DEC.md) 1066/1066 natifs, 60/60 CI, type/build verts et 620 identités/199 fichiers, aucun ancien scénario perdu. Aucune version .131 publiée : version de développement reste .130 ; pas de PR/production. Testé directement le dist de cet arbre, aucun correctif entre les trois sessions. Chromium cloud, CPU5–8, 1worker/0retry/max-failures1, chaque session exit0.

## Résultats réels

**Fenêtre I 5/5** session68018, 3.4m :
- Portrait320×480 25.4s : vrai plan, GLB abort/refus affiché sans débit ni pose, retry distinct, disparition de l'ancien avis d'indisponibilité au premier aperçu réellement valide, vrai placement puis retrait/stock exact. [Aperçu](proofs/cumul-131-window-browser-24dec/fenetre-preview-320.png).
- Paysage844×390 37.2s : même aperçu, pose et démontage natifs, vrai GLB. [Pose](proofs/cumul-131-window-browser-24dec/fenetre-pose-844.png).
- PC1280×720 1.2m : catalogue/aperçu/refus/pose/démontage réels. [Aperçu](proofs/cumul-131-window-browser-24dec/fenetre-preview-1280.png).
- Carnet avec fenêtre, modèle absent puis retry25.0s : vraie entrée bloquée avant modèle, montage exact, reprise, originaux intacts. [Reprise](proofs/cumul-131-window-browser-24dec/fenetre-carnet-retry-1280.png).
- Secours sélectionné et import prêt 40.3s : vrai montage et export original, pas de rotation prématurée. [Import](proofs/cumul-131-window-browser-24dec/fenetre-import-1280.png).

**Avis passifs 3/3** session92290, 1.8m :
- J3 repris 320×480 11.1s : slot-wrap 124px, x6.160–130.160 y213.031–269.813, texte entier 13px, hint distinct x7–216 y276.219–319.406, 0 hits modèle/commande, vrais trois contrôles mesurés pendant l'avis, stabilité 300ms/2px, ARIA/focus/stock/carnet. [Capture](proofs/cumul-131-window-browser-24dec/notice-reprise-320.png).
- PC1280×720 1.0m et paysage844×390 35.2s : vrai manque 3 bois·1 fibre, focus place, rectangles texte respectivement 558.5..721.5×503.399..535.399 et272..388×301.609..326, entiers, aucune intersection modèle/commande.

**Deux parcours historiques élevés mobiles 2/2** session96195, 3.3m :
- J2 844×390 1.7m : vrai kit/rampe payés, montée, reprise, descente et remboursement, aucun pageerror. [Acteur haut](proofs/cumul-131-window-browser-24dec/j2-haut-844.png).
- J3 320×480 1.5m : vraie extension, passage du joint, joystick natif et reprise, démontage refusé occupé, descente et retrait/remboursement exacts. [Acteur haut](proofs/cumul-131-window-browser-24dec/j3-haut-320.png). Images de niveau haut ne constituent pas une preuve du contact pied à tous angles ; triangles CPU .130 restent distincts et moteur inchangé.

## Provenance

SHA256 résultats JSON : fenêtre edbd58b3a4ac598083e45771d171b29c9e4643e15433f6f8d0ed30a9d64c3317 ; avis f48cc6f0fdd3bc4e3adc48cbd500ea71acfe7dcb60ef6b27de4290ebace211a1 ; élevés dd629a0b0db95265be2161dfa66bda9a6044fd071e357152a3ffc87e504eb7aa. Logs respectifs be33a0cb0a67cbc3087c176bbed0ed453794b97e4fd1d1785efacc2e0f20e942 ; 212c0bdec595e76ffe13830d4c96d04a5c43643602e067930c025b494335fe42 ; 59673b73f9a94e455f3d099fd256580d9ac5429a21a42e3534b58def3af0eeac. PNG originaux vérifiés blob Git local/distant, non retouchés.

**10/10 scénarios distincts exécutés, aucun autre scénario revendiqué.** DA Goulet non relancée dans ce lot (preuve ciblée antérieure .130 séparée). Aucune affirmation 620/620, aucun GO publication, aucune intégration J6. Rejeu global et décision de release restent nécessaires.
