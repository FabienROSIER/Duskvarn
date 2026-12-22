# Recette Aiguilles · 22 décembre 2026

Le contrôle de production 51031860412 (job 157557642213) a compté
441/442 Chromium verts. Le seul échec, deux fois, se produit dans
`aiguilles-mobile.spec.ts`, ligne 22 (Pause reste masquée après un
pas de joystick virtuel). Le même harnais est concerné par la cause
isolée dans [QA-GESTES-CHROMIUM-106.md](QA-GESTES-CHROMIUM-106.md) :
horloge de jeu pausée, geste CDP touchStart/touchMove, durée JS via
clock.runFor, puis touchEnd sans maintien natif garanti avant l'appui
sur Pause.

Le test de corniche ainsi que le test de tablier emploient désormais
le helper de recette existant `holdNativeTouch` avant touchEnd,
sans modifier la durée simulée, les positions de route, les
assertions, les contrôles ni le produit. Aucune relance automatique.
Ce diagnostic de harnais ne présume aucun résultat sur téléphone réel.

Recette du fichier complet : 6/6 Chromium, trois répétitions des deux
scénarios (trajet corniche aller/retour, pont/état/carnet après reprise),
sans retry, 2 min 30. Build réussi.
