# Réveil au camp : correction ciblée

> Exécuter avec superpowers:executing-plans, sur une branche locale isolée du jeu public 0.1.100.

**Objectif :** après la chute, placer le Naufragé sur un sol où il tient et peut marcher, sur la même rive.
**Architecture :** garder le premier toit praticable et son centre s’il est libre. En cas d’obstacle, essayer des points proches sous ce toit, puis le suivant, puis le repli existant. Si le repli est obstrué, chercher à côté. Utiliser terrain et empreintes de marche ; pas de déblocage, démolition ou champ de sauvegarde.
**Périmètre :** code de réapparition dans `src/world.ts`. L'ordre des toits, le lit n’existant pas, reste celui du carnet. Pas de préférence « Mon repli », ni de modification des pertes ou de la chaleur.

- [x] Établir le rouge : poses légales, sauvegarde puis froid, sur 42/233/317 ; thème plus large à la cale et au point de départ sans toit.
- [x] Préserver les témoins : priorité exacte du premier toit libre, ancien format et stocks, repli canonique sur les deux rives.
- [x] Réutiliser les contrôles de terrain et de géométrie du déplacement, sans élargir le correctif à la pose ou au lecteur.
- [x] Comparer les mêmes fixtures après correction ; rejouer les interactions clavier et tactiles sur le paquet compilé.

### Cas couverts et limites

- La palissade pouvait recouvrir le centre d’un toit déjà posé ou la plage de départ : la pose contrôlait l’espace du joueur présent, mais la réapparition ne contrôlait que l’identifiant du toit. Un toit posé près d’un rocher actif présentait le même défaut.
- Le lecteur historique n'est pas modifié ; le contrôle est à la mort. Sur un toit, le décalage testé est au plus 1,95 m dans huit directions, dans l’ordre du carnet. On contrôle les obstacles et une courte sortie en ligne droite. La chaleur et la distance par rapport à la chute ne réordonnent pas les toits.
- Le repli avancé est borné : si les environs du repli normal et du repère naturel ne conviennent pas, le joueur reste sur son point de chute si celui-ci est sûr ; sinon jusqu’à 80 candidats supplémentaires sont examinés à moins de 10,4 m du repli normal. Un terrain entièrement bouché bien au-delà de cette recherche n’est pas garanti. Pas de changement de rive ni de mutation des ouvrages.
- Sur la version publique 0.1.100, les deux témoins Chromium (clavier et tactile émulé) échouent par intersection du corps avec la palissade, pas par un problème d’import. Le caractère totalement bloquant d’une construction ordinaire n’a pas été démontré ; l’intersection au réveil l’est.
- Les 14 cas indépendants incluent une vraie baisse progressive de vie par le froid. Les archives de stress (toit dans l’eau, toit au-dessus de l’empreinte de Patelle, 26 palissades autour des replis) vérifient la défense sans prétendre que ces poses sont autorisées aujourd’hui.

### Résultat de vérification

- `npm test` : 373/373. `npm run build` : typecheck et compilation réussis.
- `npm run e2e -- tests/reveil-camp.spec.ts` : 2/2 sur le paquet compilé (tactile émulé et clavier). Avant correction, ces mêmes assertions détectaient la palissade au point de réveil.
- Jeu compilé, vérification indépendante : chute, +0,65 m sous le même toit, fermeture du navigateur, réouverture et marche (2,51 m au clavier, 2,36 m en tactile émulé). Sans mur, le centre ne bouge pas. Pas de test sur téléphone physique.
- Les témoins anciens plus larges sont distincts : certains passages de la première nuit ont atteint leur délai de rendu lors des séries simultanées ; les témoins ciblés ci-dessus et le format du carnet restent vérifiés. Aucune publication.
