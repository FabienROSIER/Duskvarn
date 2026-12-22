# Côte du Goulet invisible lors de la reprise des Cloches

Le carnet comparatif réellement exporté après une navigation difficile (`tests/fixtures/cloches-goulet-butee.v8.json`, 1187 octets, SHA-256 bcd4bff19691c12468497c684ca4d7adaf92ba8c8853cedad9a82f408e0def54) reprend en mer à (133.33118, 8.75074), près du mouillage Goulet. Le moteur conserve le relief et la collision ; le rendu propre aux Cloches omettait de charger les groupes historiques après l'accueil. Le joueur historique est figé au départ de la passe : il ne doit pas décider du niveau de détail.

Le rendu réutilise les vrais groupes historiques (relief, amarre/quai, phares/lanternes, eau, décor et états) selon la vraie pose rendue de l'excursion et la portée caméra. Hors portée, nettoyage des groupes et désactivation du masque de sable/écume. Aucun changement de terrain, collision, cap, sauvegarde ni pose.

- RED Chromium 2/2 : mêmes octets et pose, 320×480/844×390, uniquement barque et eau malgré le relief bloquant.
- GREEN : vraie falaise, écume, quai et lanterne visibles aux deux formats. Reprise accueil à la même pose et mêmes octets. Entrée native depuis l'ancienne passe et reprise, et absence de l'ancien Goulet au cœur des Cloches.
- 543/543 moteur sur le lot isolé ; build réussi ; 12/12 parcours navigateur cumulés (11/12 initial, 1/1 rerun après ajout de hasTouch uniquement dans le banc), dont 8 voisins. Pas de modification produit entre les deux GREEN.
- Le carnet du test est partagé avec la [recette du cap](QA-CAP-CLOCHES.md) sans duplication des octets. La recette cumulée du prochain lot reste distincte. Aucun téléphone physique testé.
