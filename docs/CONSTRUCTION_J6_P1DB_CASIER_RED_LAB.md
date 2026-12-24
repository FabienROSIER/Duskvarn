# J6 P1d-b — retrait direct casier, preuve RED (non qualifié)

Parent exact : 3910174ba6dec502ca3bdd749b2bd117c58bf61c. Aucune modification moteur, activation ou nouvelle transaction J6. Base seed42, vrai plancher carré et casier achetés (-21,6.5), 1 bois déposé. L datum fixed (x=-20.35,z=2.9,a=pi) obtenu du devis natif puis journal de la transaction pure P1a, injecté seulement comme fixture codec. Position joueur (-23,9.1), carnet sérialisable et validé par le lecteur explicite LAB. Un calcul diagnostic sur les volumes P0c exacts et les quatre rayons de casier montre l'obstruction par L ; la position de départ est hors volume. Le retrait depuis ce point devrait être refusé et le stock/carnet inchangé, mais l'ancien transfert accepte la première tentative.

Commande CPU0 : `node --experimental-strip-types --test --test-name-pattern 'real supported casier' tests/construction-mezzanine-legacy-guard.test.ts`, résultat 0/1, assertion true !== false au premier retrait (557 ms), arrêt avant les contrôles suivants. Le test inclut un retrait normal attendu après détour, pas encore observé.

## Correctif proposé, non appliqué

L'accessibilité irréversible P1c utilise déjà un callback de balayage exact XZ×Y, hauteur terrain/plancher natif et réserve +.05. Le chemin effectif `crateAccess(...,fromPlayer=true)` ne l'installe pas. Extraire cette dérivation et ce callback sans modifier leur math, et les employer seulement si le carnet LAB contient effectivement J6 sur home, avec refus si dérivation indisponible. Vérifier d'abord RED→GREEN, byte-identité et retrait possible par une vraie autre voie ; valider ensuite ancienne suite complète, accès J5 et paiements combinés. Puis seulement procéder, par RED ciblés distincts, aux transitions porte/plancher, démontages et autres familles. Aucun compromis de géométrie ou bypass.

Deux actions d'édition du moteur proposées ont été refusées par la revue automatique ; aucune n'a été exécutée. Cette branche est strictement une preuve RED de développement, pas un candidat de version.
