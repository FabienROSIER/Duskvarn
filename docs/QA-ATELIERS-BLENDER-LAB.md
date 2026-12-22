# Atelier et caillebotis Blender · lot .111 non publié

Base .110 `664f970b`, arbre `2801ffbc`. [Provenance, planche, source Blender et contrat des pivots](../art/da-public-2212/ateliers/README.md) : `9d49729e`, GLB déterministe SHA-256 `68adc7da43c2aac0cc16fb097237d7770719d3abbb81f28f8a12aa66c45e7738`. Auparavant, le jeu copiait les géométries Blender I et casier une fois chargées mais conservait un proxy Clay en cas d'échec. Le caillebotis était procédural ; le palier II n'avait pas de silhouette propre.

- Un établi placé ou visé suit le palier global déjà présent dans le carnet, sans migration. Les vrais maillages avec texture sont montés au pivot natif, la prévisualisation réutilise la même géométrie avec teinte d'aperçu. Le rendu ne modifie ni limite, ni recette, ni stock, ni accès métier. Caillebotis : pas de nouveau collider.
- Ni pose ni dépense avant disponibilité du maillage requis. Modèle plein manquant à proximité : chargement protégé ; Pause au défaut, retour/export et réessai volontaire (délai 12 s, URL distincte, réponse tardive libérée). Pas de garde à distance, en mer ou sur une autre région. Un Établi II existant peut afficher le vrai I Blender provisoirement ; le statut Pause le dit et le jeu conserve le palier II. Sans maillage du tout, aucun proxy visible.
- Tests CPU : maillage/UV/normales et limites du GLB, montage aux vrais pivots, choix de palier global, limite de garde et isolement du carnet, délai et libération d'une ancienne tentative. 617/617 natifs, build OK (GLB distribué identique aux octets Blender), 473 parcours recensés dans 165 fichiers. Ni visite Pages, ni téléphone physique, ni estimation de FPS.

## Recette Chromium cloud (1 worker, 8/8)

- Établi I : aperçu et pose, pic fabriqué et conservé, panne réseau d’un Établi I historique et reprise au clavier. Le parcours de bord retrouve la même distance d’arrêt et permet pic et sciage après rechargement du modèle.
- Établi II : achat global et outils, reprise tactile 320×480 ; 2 meubles historiques en I Blender provisoire conservent le vrai état II et le texte de Pause annonce le repli. Le réessai `?retry=2` monte les 2 vrais II.
- Casier : vraie pose après panne volontaire et réessai, dépôt et reprise du stock. Caillebotis : vrai aperçu, pose, débit natif et reprise en 320×480 et 844×390.
- Captures : [Établi I](../experiments/da-ateliers-integration/etabli-i.webp), [II en 320×480](../experiments/da-ateliers-integration/etabli-ii.webp), [casier](../experiments/da-ateliers-integration/casier.webp), [caillebotis repris en 844×390](../experiments/da-ateliers-integration/caillebotis-landscape.webp).

Revue DA indépendante : casier et caillebotis paysage validés ; l'Établi II est lisible en situation portrait. L'angle et la notice couvrant le I empêchent une comparaison visuelle stricte I/II avec ces captures : faire un avant/après cadré à l'identique, après extinction normale des notices, dans la prochaine recette du cumul. Pas de modification artistique demandée.
