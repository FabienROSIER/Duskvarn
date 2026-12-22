# Bourgeon des ronces — Bête de lisière originale Blender

Planche prospective originale 3 poses (commit avant création), développée à partir de la planche initiale incluse au parent. Source Blender 4.3.2 éditable, atlas pigment original 512×256 PNG + JPEG embarqué ; un matériau opaque, aucun emissive, aucun actif tiers/service payant. Trois maillages : Corps 636 triangles, Collerette 182, Mandibules 64, total 882. Un GLB avec trois primitives, morph target nommé par organe. Pas d'armature nécessaire ni de clip autonome : la bête ne se déplace pas dans le moteur, deux organes seulement changent visuellement d'état.

## Contrat exact pour intégrateur
- glTF +Y haut / +Z face, pivot XZ centre au sol. Racines réellement ancrées au min Y=0 ; conserver site, orientation et hauteur native calculée par moteur. Enveloppe toutes poses X±.68636, Z−.49138 à +.524 (ancienne shell ±.7125 X, ±.5244 Z); Y 0 à .66193 neutre (épines rabattues), .95491 alerte ; .66193 pince. Aucun élargissement de portée, collision ou attaque. Le moteur frappe à 1.55, warning jusqu'à 1.35, repos10, cache actor si rest>10.
- Nodes nommés LisiereCorps, LisiereCollerette, LisiereMandibules, identités, une primitive chacun, même MeshStandardMaterial/texture. Pas d'échelle, déformation de sol ni rotation supplémentaire hors activeLisiere / orientation existante.
- Morph Alerte sur LisiereCollerette : valeur = clamp((s.lisiere?.warning ?? 0)/1.35, 0,1), **directement état natif**, pas un timer inventé. Si non actif/repli, 0. Le signal est la vraie couronne de sept épines s'ouvrant verticalement, pas un glow fictif. La hauteur a été affinée après inspection studio en plongée pour dépasser visuellement le dos, à l'intérieur du gabarit historique.
- Morph Pince sur LisiereMandibules : uniquement si compteur natif lisiereImpact **augmente dans une session active** (et pas compteur initial provenant d'une sauvegarde), visualiser fermeture 1, puis retour clampé 0 avec une brève décroissance visuelle, pas de nouveau cooldown ou hitbox. Miss, warning sans impact, cooldown ou réouverture de carnet ne déclenchent rien ; corps fixe. Réinitialiser lorsque site/état/acteur disparaît et au rechargement. Si mouvement réduit, éviter oscillation, on peut afficher un seul état pincé bref. L'autre morph Alerte revient à 0 selon warning natif; aucun clip qui boucle.
- Chargement GLB validé avant rendu normal, message lisible/retry si modèle absent, pas fallback sphère/cônes final ; le moteur et la sérialisation restent intacts.

## Reproduire / preuves
Dans ce dossier :
  python peindre.py
  blender -b --factory-startup -t 2 --python-exit-code 1 -P construire.py
  python verifier.py
  blender -b --factory-startup -t 2 --python-exit-code 1 -P studio.py

Le test stdlib lit le véritable GLB, valide format, nombre de primitives et matériau/atlas JPEG, UV, pivots, 882 triangles, présence et interpolation 0/.25/.5/.75/1 des morphs position + normal, retrait des mandibules, contact sol, limites dans toutes les poses et hauteur de la couronne. Le studio réimporte le vrai GLB et montre trois poses, dos et aperçu très réduit (pas une capture du jeu). Le terrain/éclairage/HUD réels devront être validés en intégration ; l'aperçu studio 320px n'est pas preuve sur téléphone.

Aucune modification de moteur, IA/cadence, économie, sauvegarde ou version publique. À intégrer/tester uniquement sur branche séparée.
