# Goulet : contrôle tactile de la Patelle
Base de jeu 58058f2. Chromium, viewport 320×480, entrée tactile et mouvement réduit ; graine 233 et sauvegarde d’essai au Goulet. Pas d’appareil physique ni de nouvelle partie depuis l’échouage.

Deux approches valides : de 4,10 m à moins de 2,70 m au vrai joystick, vers des axes à +2,4 et −1,2 radians de la garde. Sur les deux : vrai tap de frappe, 54 → 31 PV, refus explicite d’un deuxième tap immédiat, 31 → 8 après la récupération. Le second scénario s’arrête avec la Patelle vivante. Dans le premier, un troisième coup la vainc ; après rechargement, le geste annonce qu’elle est déjà vaincue.

Une ligne distincte à −2,4 radians a buté à 3,86 m, résultat concordant entre navigateur et moteur. Elle n’atteint pas la portée de frappe (2,70 m). Ce résultat est distinct du délai de 0,60 s et de la coquille immobile après défaite ; aucune modification de géométrie ou difficulté n’en découle. N’établit pas l’accessibilité de tous les angles, de toutes les graines ou de tous les téléphones.

Rejeu : build, puis `npm run e2e -- --workers=1 patelle-tactile-angles` : 2/2 (31,3 s).
