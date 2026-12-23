# .118 — shard 3 groupe 5, préconditions folio / clavier

Base B authentique b65c608ea53da48096ac2bacfacca882937704a4 (arbre 8dfcb1b3fb504f9c9ff3037096d0e450a1af6fe8), sans changement au runtime. Le job GitHub 158478280481 a échoué sur 5 parcours et leurs retries : dans recette-casier « loin », locator #craft résolu disabled/non visible ; dans les 4 recolte-clavier, Camp introuvable après F. Les assertions métier de raccourci, récolte, focus, stockage et auto-repeat n'ont pas été atteintes. Aucun échec du focus après réception du geste n'a été observé.

Recul réel des fixtures calculé par dist/native et barrières importées de lisiere-display, ateliers-display, construction-display :
- stock loin : refuge 5,04 m (<7), établi 2,30 m/casier 4,29 m (<6) ; garde refuge et atelier.
- potager 42/233 : refuge à 1,125/1,104 m, feu à 1,13/1,10, jardin à 2,34/2,42 ; garde refuge + production.
- 2 scieries : refuge 50,90 m (hors garde), toit et feu à 0,61 m, potager 3,09 m, scierie 2,00 m ; garde production + toit. Aucun toit de premier choix ; seul toit construit.

B conserve le gel pendant ces transports sains sans voler Pause, et le jeu ignore F via blocked() si un modèle obligatoire n'est pas disponible. Les tests attendent désormais les vrais états canvas locaux avant le geste natif, puis menu Pause caché et #craft enabled. Les variantes « rivage » ne sont acceptées que pour foyer/toit déjà réellement Blender selon le contrat moteur; waitRefugeReady existant confirme transport et montage du refuge. Aucun timeout changé, aucune action forcée, aucun clic Pause/Resume automatisé, aucun simulateur ou compteur modifié. Les titres, positions de déclarations, gestes, fixtures et assertions existantes sont inchangés.

La variante recette-casier Goulet conserve sa localisation distante et n'attend pas ce casier lointain. La vraie attente ne sert pas à substituer la logique testée : le raccourci doit toujours être absent, et les quatre parcours clavier gardent F, Camp, focus, Enter, repeat, stockage et attentes exactes. Le modèle de production et l'UI ne sont pas modifiés.

**Non qualifié navigateur sur cette branche.** Les deux retries rouges GitHub fournissent la reproduction authentique avant B (le lot B est validé séparément), mais le correctif doit être rejoué en cumul du lot .118 ciblé, zéro retry, avant tout GO.

CPU local neuf : 700/700 natifs, build TypeScript/Vite vert. Inventaire pilot.inventory 534/176 strictement identique aux 534 entrées de la référence qa118-touch-green (identité, fichier, titres, ligne et colonne). Les deux specs conservent 9 tests au total. La validation Chrome de ce delta reste à faire.
