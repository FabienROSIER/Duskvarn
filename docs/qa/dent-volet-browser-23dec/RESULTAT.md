# Dent / Volet des deux revers — recette navigateur LAB (23 décembre)

**PASS technique 3/3 ; NO-GO lisibilité et activation.**
Commit distant exécuté `38dfb780700a055492a28468ae95f3617a216b17`, arbre
`e220e314b9c02b884de6c5df1be1ee0ee20cdd40`, worktree détaché frais.
Chromium 158.0.8127.0 cloud, 1 worker, 0 retry, premier essai, durée 22,001s UTC
10:49:10.264Z. 0 skip/fail/flaky. Aucun appareil personnel ni publication.
Commande : npm run e2e -- --config experiments/dent-volet-lab/playwright.config.ts --workers=1 --retries=0 --reporter=list,json
TMPDIR et transform cache propres à ce worktree, binaires natifs cloud existants.

- Seed 42 journée portrait 320×480 : véritable marche jusqu'à poignée ouest, vent est natif,
  copie explicite et ancien lecteur future, vraie toile tendue puis repliée par action.
  279 pixels changés, aucun débit ni progression d'horloge par action, paire source/backup identique.
- Seed 317 nuit paysage 844×390 : vraie poignée est et vent ouest ; comparaison séquentielle
  de deux copies diagnostiques, chacune parcourue avec le vrai step, 1,3s chacune,
  température initiale 66,040, arrivée protégée 65,156 contre repliée 61,360,
  **gain relatif 3,796 points**, aucun chauffage artificiel. 170 pixels changés.
  Véritable changement de vent après ticks natifs, puis action opposée, relecture exacte.
- Transport initial réellement suspendu jusqu'au timeout, retry URL 2 réellement aborté,
  retry 3 réellement chargé, réponse initiale tardive disposée une fois, aucun proxy visible
  pendant indisponibilité, aucun débit ou changement du snapshot. Après activation : dispose
  local bloque le step dans la zone, rebuild puis retour au vrai quai, dispose au quai ne bloque
  pas l'embarquement, retour réel shoal, zéro décès, orientation persistée, paire originelle intacte.

## Inspection visuelle des quatre PNG bruts joints
La silhouette du panneau et les deux poignées sont perceptibles en portrait jour ; elles
restent petites, et le changement tendu/replié est ténu même en comparant les deux images.
En paysage de nuit le panneau se fond dans l'ombre et les poignées sont très sombres.
La présence 3D réelle et le changement de pixels sont prouvés ; **le joueur ne dispose pas
encore d'une lecture pratique suffisamment évidente**. Ne pas confondre seuil automatique
de différence avec lisibilité. Prochaine tranche : améliorer lecture du tissu/poignées via
planche DA avant changement d'asset, vérifier caméra/éclairage de l'application réelle sans
modifier emprise, influence thermique ni portée. Les captures ne représentent ni héros,
ni bateau, ni HUD de jeu : diagnostic isolé, pas preuve visuelle d'app.
Budget plafond 10 146 triangles (9 280 Dent + 864 montage tendu + 2 mer), +146 par rapport
au repère isolé Dent 10k ; ce n'est ni un benchmark FPS ni un test sur vrai smartphone.
Aucun argument de longévité ni validation neutre utilisateur. Ne pas intégrer/activer
avant QA visuelle/capacité, tests neutres et autorisation de convergence. Source du
harness inchangée : cette branche ne contient que les preuves.
