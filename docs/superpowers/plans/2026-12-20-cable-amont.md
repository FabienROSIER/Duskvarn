# Envoi depuis la réserve haute

> Exécuter avec `superpowers:executing-plans`, tests rouges avant l’implémentation.

Objectif : comprendre et utiliser le câble là où on le monte, sans trajet de contrôle préalable. Le bac reste facultatif et son chargement peut rester au ponton ou servir à construire près de la réception. La manivelle basse des anciens carnets reste utilisable.

- [x] Dans `tests/cable-amont.test.ts`, reproduire l’absence d’action après montage, puis vérifier un départ réel depuis la réserve, une reprise en transit, l’arrivée et un retrait sans doublon. Le montage seul ne doit pas consommer la réserve.
- [x] Dans `src/cable.ts` et `src/world.ts`, accepter la même action d’envoi aux deux stations uniquement. La collecte et le frein restent au ponton ; le stock et le format du carnet restent inchangés. Depuis la réserve à portée, orienter vers l’envoi à la réserve plutôt que la manivelle basse.
- [x] Dans `src/main.ts`, indiquer ce que transporte le bac et le lieu de récupération ; les commandes cliquées en haut reprennent les quantités réelles. Pas de nouvel élément superposé ni de départ automatique.
- [x] Rejouer réserve → réparation → envoi → ponton → retrait dans Chromium tactile, en 320 × 480 et 844 × 390. Contrôler que marcher, ramasser à la main, manœuvrer à la cale, rembarquer et sauver/recharger fonctionnent toujours.
