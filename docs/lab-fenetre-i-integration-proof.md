# Fenêtre I – preuve LAB d'intégration, 24 décembre 2026

**Pas une livraison de production ni un gate intégral E2E.** Source native parent `aa694ccdd0fcb8ffecc873a2fa0bf53a7540cd66`; intégration runtime `cbed028a34d9810bc8fe4a97fc85dfbc3b325bed`; état source testé Chromium `3a1d9e54e5207a270678ae65c4f6e33fb79e8d91` (les deux derniers correctifs n'ont modifié que le scénario). GLB runtime byte-à-byte identique au Blender approuvé, SHA-256 `2f19a8213053f99e72ac38d6b34413bcfcdaaecd6375eaa0ab301c8f40640252`.

## Exécution cloud

- Suite native complète : **1042/1042**, 0 échec/skip, 127.443962 s.
- Contrôles CI : **60/60** (31 pilot, 22 promote, 7 planner).
- TypeScript et build Vite : sortie 0; artefact GLB identique.
- Inventaire E2E : **617**, les 612 identités historiques exactes conservées, 5 nouvelles, aucune supprimée. Les 612 ne sont pas déclarées rejouées ici.
- Chromium réel : 1 worker, 0 retry, 1 max-failure; build runtime inchangé entre les essais. Résultat final, sortie 0, statistiques JSON 5 attendus/5 réussis, 0 skip/échec/flaky, 203833.098 ms; empreinte JSON SHA-256 `122cc844b1da6a8dd6c79a88fbd2f35a5d745bd92199d1d8ab5745e439ae09f5`.

| Scénario | Durée |
|---|---:|
| 320×480 : coût natif, vraie prévision, refus sans débit, pose/identité, démontage | 31067 ms |
| 844×390 : idem | 44031 ms |
| 1280×720 : idem | 74537 ms |
| Carnet : indisponibilité, retry, montage exact avant reprise, les deux originaux intacts | 21189 ms |
| Vrai secours choisi, import prêt, montage avant reprise, export original, pas de rotation prématurée | 30615 ms |

Cas hors disponibilité : les deux ordres primaire/secours sont protégés, l'import direct avant disponibilité ne crée pas de copie, reprise interdite tant que le modèle strict est absent/en cours. Une fois montage réel confirmé, export exact des octets originaux; secours sélectionné avec primaire invalide réel, puis import prêt et reprise de cette nouvelle copie. Aucun fallback de géométrie.

## Écarts observés avant le résultat final

- Initial : chaîne attendue « 4 bois, 1 fibre » incorrecte, le formateur natif présente « 4 bois · 1 fibre » ; données de coût 4/1 et contrôle tactile déjà vérifiés. Correctif de scénario seul `d712b54dc7e49517587fe5ed2fb51a510eff5715`; trace réelle SHA-256 `030157db67db7fe19a2fe191c6656e8b4685dac5f02757e05f2a8ecf872cddc1`.
- Second : pose réelle payée puis scénario attendant le bouton d'un `<details>` fermé, sans effectuer le geste natif du résumé Démontage. Essai interrompu sortie 130, pas un pass ni un fail; trace partielle SHA-256 `4874f3c558f53cb15f6b4b19e15adf4ee1bf12a423409a10a5c5db949f39c499`. Correctif de scénario seul : même carte avec ID exact, clic du vrai résumé, remboursement exact conservé.
- Observation restante : sur une capture 320×480 après retry réussi, une notification de refus antérieure peut rester visible jusqu'à sa durée normale, malgré une prévision réellement prête. Ce n'est pas un défaut d'ouverture du GLB ni de paiement; correction UX ciblée éventuelle séparée, sans modifier ce résultat.

Captures réelles produites dans chaque scénario : `fenetre-aperçu.png`, `fenetre-posée.png`, `fenetre-carnet-indisponible.png`, `fenetre-carnet-remonté.png`, `fenetre-secours-remonté.png`, `fenetre-import-remonté.png`. Les aperçus et poses paysage consultés montrent le véritable vide de l'ouverture et le sol à travers. Aucun résultat de fenêtre II revendiqué.
