# J6 — prise et dépose de Hache II : deux voies axiales non qualifiées
LAB prospectif, parent art LOD **f049b6297c71acef8d8c24ad8506736923f28d64**, rig réel 133d31da1b962f2c2c57a52fe5ffdb605be435dc, escalier analytique 84ddbb32919d241eccbe41f8c3045fbec1632405. Aucun moteur/animation/modelé nouveau, aucune fabrication ni publication.

## Le diagnostic
Ce n'est pas une transition animée : d'abord les deux voies de sortie rigides dans l'axe du manche, puis la pose statique de main qui devrait pouvoir réellement saisir le manche. La référence au repos est la Hache II originale, échelle 1, visiblement tenue par Grip_R ; les retenues LOD sont les vraies deux mailles Blender montées sur Spine. Les deux poses (sans téléportation de gameplay) sont prises à des points du parcours C accepté : extérieur (-3, 2, -1,82), cap 0, et dernier échantillon sol à l'entrée (-1,37, 2, -2,22), cap π/2. Rien de tout cela n'exécute une montée réelle en jeu.

**Voies testées, dans chaque orientation :**
- extraction par le haut, talon du manche traversant les deux liens. Translation jusqu'à séparation axiale effective (0,33428 m), 35 échantillons espacés au plus de 10 mm ;
- extraction par le bas, tête traversant les liens (0,82453 m), 84 échantillons.
  
Les deux tests déplacent les vrais triangles rigides de la hache dans la géométrie réelle de retenue/peau/veste ; ils ne supposent aucune impossibilité topologique générale. Intersections de triangles par rayons finis dans les deux sens (hors coplanaires/tangences, voir protocole antérieur), rail par aire positive dans le prisme intérieur à 1 mm. Le vêtement et la peau restent au repos durant ces deux trajets ; il s'agit d'un préfiltre, pas d'une simulation couplée main/objet.

| Voie | Première intersection trouvée | Échantillons bloqués / total | Détail |
|---|---|---:|---|
| Haut | +39,33 mm | 28/35 | 9 paires de triangles avec retenue haute à la première obstruction ; 25 poses haute, 10 basse bloquées ; peau/veste/rail 0 |
| Bas | −49,67 mm | 79/84 | 4 paires haute et 18 basse à la première obstruction ; 30 poses haute, 70 basse, 64 peau ; vêtement/rail 0 |

Résultats identiques aux deux orientations. L'extrémité supérieure testée est séparée des deux retenues, mais le chemin jusqu'à elle **traverse le cuir**. Le bas finit en intersection avec la peau. Même problème si l'on inverse le chemin pour remettre la hache. Ne pas sauter directement au point final, masquer la hache ou faire passer à travers le cuir. Une trajectoire non axiale ou avec des liens mobiles n'est pas prouvée impossible ; elle n'est pas qualifiée ici.

## Prise : vrai Grip_R, vrais os, trois positions candidat
La main d'origine porte la hache à l'arrêt dans le moteur : 138 paires de triangles main/hache, zéro avec le reste de la peau, la veste ou les rails aux deux poses. Pour classer la main, la majorité des sommets d'un triangle doit avoir au moins 50 % de poids vers Hand_R ; cela ne simule pas la pression des doigts. Ce contact géométrique est la référence historique, pas une certification de la biomécanique.

On calcule le poignet souhaité à partir du vrai repère Grip_R et de la relation réelle Hache II↔Grip_R, avec l'orientation de la hache au dos. Résolution prospective épaule–coude–poignet à deux segments avec les longueurs réelles, sans étirement, puis orientation de la main. Une seule préférence de coude (extérieur/côté dos) utilisée, aucun réglage des limites anatomiques. Le marqueur est mesuré après déformation réelle de la peau. Les trois prises testées sont décalées de 0, −0,22, −0,39 m le long du manche.

| Prise | Distance épaule–poignet demandée / max 0,55234 m | Erreur du repère réel | Main/hache | Bras/retenue haute/basse | Bras/veste |
|---|---:|---:|---:|---:|---:|
| 0 | 0,49932 m | <0,000253 mm | 138 | 45 / 0 | 92 |
| −0,22 | 0,55095 m | <0,000134 mm | 86 | 0 / 182 | 36 |
| −0,39 | 0,64167 m | 89,33 mm (hors portée) | 62 | 0 / 0 | 16 |

Les deux premières géométriquement atteignables au marqueur sont **refusées** : avant même la translation, le vrai bras traverse le lien et la veste. Aucune autre paire peau/hache et aucun clip bras/rail dans les échantillons ; des croisements bras/reste du maillage sont également enregistrés, mais la peau adjacente et l'absence de contrôle de limites anatomiques empêchent de transformer ce décompte en preuve exhaustive d'auto-collision. La troisième prise ressort hors portée, même si certains triangles touchent la hache ; ne pas la considérer saisie. Aucun chemin dynamique main↔dos n'est commencé faute d'une pose dégagée et d'un retrait admissible. Ces résultats ne prouvent pas toutes les positions de main impossibles.

## Contrat futur, deux solutions lisibles
**A — véritable fermeture ouvrante**, à dessiner puis soumettre à validation avant fabrication. Deux boucles fermées au repos, mécanisme crédible visible (p. ex. boucle/attache de cuir articulée), ouverture suffisante pour sortir latéralement la hache sans la faire traverser. Garder sangle ouverte attachée au sac, ni disparition, ni substitution du manche. Prévoir un dégagement réel pour main et avant-bras ; ne pas retoucher les enveloppes après coup. Un seul objet Hache II, matrice continue à chaque phase : portée main initiale → ouverture contrôlée à l'arrêt → passage en espace libre avec contact réel main/manche → dépose sur selle → fermeture → lâcher ; inverse pour sortie/attaque. Si l'acquisition ou le pose libre n'est pas qualifiée, l'action n'est pas amorcée. La hache ne doit pas changer de propriétaire visuel avant la pose et le contact vérifiés. Un test futur doit prouver la continuité de matrice, vraie position du Grip_R durant chaque phase, contacts main/manche bornés, zéro intersection non voulue peau/veste/liens/rails, contrôles y compris retour/interruption et deux caps. Toute ouverture ou fermeture nécessitant un modèle/rig différent passe par une planche originale distincte. Pas de promesse de faisabilité.

**B — conserver la hache tenue**, pas de stow fictif. Entrée sur un passage étroit uniquement si l'enveloppe réellement tenue est admise par un futur contrôle local qualifié ; sinon refus compréhensible « Hache en main : passage trop étroit », déplacement et demi-tour libres, possibilité d'une autre route ou de revoir l'ouverture physique. Pas de recentrage forcé ni rétrécissement du héros/arme. Après sortie, attaque ordinaire reste disponible si hache réellement en main ; si un futur rangement a été réalisé, attaque attendrait la reprise réellement dégagée, sans faire disparaître l'arme ni supprimer l'action ordinaire ailleurs. Ne pas implémenter une interdiction globale ni forcer la sauvegarde.

## Preuve reproductible
[Script pur](proofs/j6-stair-gait-24dec/retention-transfer-study.mjs), [mesures brutes](proofs/j6-stair-gait-24dec/retention-transfer-measurement.json) SHA256 5cdb98bb76b0d35ca05332ed5096412bb2753a04a810789bb91f07294d7d4efe. Exécuté sur cloud, Node et Three du dépôt, CPU1–2, sans navigateur, sans nouveau modèle.
```sh
node --experimental-strip-types docs/proofs/j6-stair-gait-24dec/retention-transfer-study.mjs
```
Aucune animation créée, aucun nouveau .blend, aucun runtime, aucune garantie de transition, de portée universelle, de naturalité ou d'attaque.
