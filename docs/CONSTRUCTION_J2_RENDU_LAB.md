# Tranche J2 rendu — LAB non publié

Parent natif `51a3e67480d15fea34c48711dbbe4ce58bbacb3a`.
GLB Blender déjà authored par l'artiste, SHA-256
`71e7c2aa4e3f9adf5f0b58c73dd220306f3434d6bac5fe0aa72e8e50566786d6`.
Ni nouveau modèle runtime, ni boîte/plan de secours.

Le chargeur exige les trois objets statiques nommés, leur matrice
identité, UV/normales, texture commune opaque, indices et bornes
exactes. Le montage clone les références de géométrie et de matière
d'origine, quatre Pilotis060 aux sockets réels, Palier150 au niveau
+0,72 et Rampe150_072 à son pivot bas si liée. Échelle 1/1/1. Même
montage disponible pour le fantôme, matière de prévisualisation
séparée. Le héros et le cadrage utilisent la vraie hauteur native
sur rampe/palier, pas un maximum de terrain.

Le chargement est demandé si un kit existe au Rivage ou si une
future prévisualisation le demande. Proximité 6 m autour du kit:
si le pack ou le montage exact de cette sauvegarde manque,
simulation/actions suspendues via les gardes existantes. Aucun
obstacle invisible toléré à proximité. Hors Rivage / excursion /
en mer / à distance, pas de nouvelle pause liée au kit. À la reprise
proche, l'original du carnet est conservé tant que le montage manque.
Délai 12 s, retry distinct, ancien chargement tardif détruit par
le slot partagé, objets statiques libérés avec leur propriétaire.

Ce lot ne permet toujours pas d'acheter/poser depuis l'interface.
La prochaine tranche raccorde les commandes UI et leurs prévisions
natives. Les tests Node contrôlent les vrais tableaux du GLB, rotations,
pivots et ports haut/bas, clones, absence de mutation, barrière locale
et reprise du chargement; l'affichage réel et les gestes interactifs
restent à qualifier avec le navigateur alloué. Pas de fusion,
déploiement ou publication.
