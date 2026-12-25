# QA Chromium aide contextuelle — version initiale

Source f704f008225b5cd4d354729c6db7e4a42990132b, preuve native 7b22e9a0a05772cfad077451344cec34e780485c. Deux scènes actives réelles, Chromium ELF cloud CPU5–8, worker1, retry0, maxfail1, trace off pour préserver l'espace temporaire. Exactes assertions renforcées, aucun ancien supprimé.

- 320×480 GREEN 23,8 s : aide exacte dans le DOM, reset catalogue/Libre, angle et prix, paiement natif, 44 px et non-chevauchement. Capture réelle SHA256 2d7c1f5584c8952eb41bae90b3bf69aed7dfb7c25726fb6f04d32e99e77429ba. **Limite visuelle** : axe portrait court, ancienne carte scrollable garde son budget, ne montre que le début « Ne porte pas de » en bas ; il faut faire défiler pour la fin. Le correctif de texte est fonctionnel mais mérite de placer l'avertissement complet en première phrase.
- 844×390 GREEN 31,5 s : toute l'aide visible, prix/refus exact et aucun débit, reset Libre, mêmes cibles. Capture réelle SHA256 fd036b6742aece6d8c71cae237a8fef1bc55246dad9d6e9f2441ed067343f68a.
- 2/2 en 58,3 s. Journal [exact](proofs/aide-formes-chrome-25dec.log) SHA256 c087e81640eaf12c0e630f9e583e793e7d33dacbbc1fcab78b9e36d4ffa2d27f. Dist SHA256 manifeste **385755b5fe88ca861f15096bb5516c814d1f668909ce47090ab8985679fb9d0f** avant/après égal.

Aucun merge/publication. Micropatch texte seulement validé pour suivi après ce constat visuel, aucun résultat futur revendiqué. Chrome rendu au coordinateur.
