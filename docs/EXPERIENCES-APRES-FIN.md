# Évoluer après la fin : expériences et choix d’architecture

22 décembre 2026 après publication de 0.1.105. Aucun des bancs ci-dessous n'est intégré au jeu ni publié. Ils mettent à l'épreuve le désir d'évoluer dans le même carnet, et de rejouer autrement dans un autre carnet, sans classes obligatoires ni bonus accumulés. Les tests de maquette ne prouvent pas une durée de vie chiffrée.

## Résonateur + craie : deux gestes à conserver pour un milieu souterrain

Banc expérimental base `c65e1060`, puis maquette Three.js isolée commit `a6a2a5d` (branche de laboratoire, non publiée). Surface : orienter un souffle de la Patelle vers une source sonore hors secteur au lieu d'esquiver ; dans deux parcours 42/233 au même endroit, 86→100 PV, mêmes pas/sac/ouvrages, le souffle réel touche encore si on entre dans son cône. Le meilleur témoin d'esquive native est déjà 100 PV : autre tactique, pas nouvelle progression par elle seule. Instrument acoustique facultatif, source visuelle sans audio obligatoire.

Sous terre : dans une galerie obscure, sonder un secteur (retour proche/moyen/ouvert sans carte automatique), choisir le chemin et marcher. Une mare éclairée n'autorise pas de craie sur sol humide. Une veine prélevée une fois laisse une trace, permet de marquer le sol sec à une orientation choisie et de corriger les signes existants. Nouvelle sortie, au même passage qu'une partie neuve à 3,5 cm près : la flèche personnalisée est physiquement visible, peut pivoter sans modifier une autre flèche. Ce n'est pas le cap du HUD.

Tests : 9/9 expérimentaux, 492/492 natifs inchangés, deux parcours 3D tactiles émulés 320×480 et 844×390 avec et sans outil, chemins opposés, reprise exacte en chambre, retour entrée, état témoin ancien intact, aucun test téléphone physique. Le prototype représente une cavité simple, pas une grotte du jeu actuel. **GO exploration du concept, NO-GO greffe immédiate : les deux chemins conduisent encore à la même veine.** Concevoir un projet matériel, deux activités distinctes, un effet persistant autre que signaler un trajet, un vrai retour puis un test à l'aveugle. Pas de passage forcé ni de clé de la quête principale.

## Châssis mécanique réglable : construire librement sur terrain accidenté

Banc géométrique isolé base .105. Même kit expérimental de quatre poutres/quatre vérins, deux formes : quatre pieds ancrés et niveau indépendant du terrain pour une charge qui ne peut se déplacer, ou passerelle libre à travers fissure. Le caillebotis natif ne nivelle pas une pente. Au Rivage, le foyer natif est refusé pour pente trop forte sur deux points testés (42/233), cadre stable réglé 0,06–1,20 m dans la maquette. Une charge centrée supportée, surcharge/déport/retrait chargé refusés, coût débité une fois, restitution uniquement hors ouvrage non chargé, pieds humides et état JSON falsifié refusés. Dans banc de fissure fictif réel échantillonné, parcours 57 pas sans téléportation, impossible sans l'ouvrage. **Ce n'est pas le step du moteur ni un essai tactile.**

5/5 tests expérimentaux (RED avant solution), 492/492 natifs. Le scan du Goulet actuel ne laisse que 1/0 passages compatibles près d'Aiguilles : doublon possible. Une construction ordinaire déplacée peut produire le même avantage sur le Rivage. **GO étude, NO-GO intégration** : il faut une vraie activité mécanique en milieu accidenté (atelier contraint par son axe naturel, action distincte autre rive) plutôt que placer un nouveau pont obligatoire, un meilleur générateur passif ou un support décoratif. Coût, acquisition, transport, stabilité et reprise doivent être éprouvés avec l'interface et les règles réelles du jeu.

## Gabarit et transmission — banc géométrique supplémentaire

Une extraction à appuis se différencie en translation ou courbe par contact des broches, puis une transmission positionnée et orientée crée des courses différentes de deux outils, avec sortie dans un bac local. 9/9 expérimentaux supplémentaires et 492/492 natifs inchangés (commit de laboratoire `f03fb86`). Mais les deux mécanismes livrent encore la même pièce logique, et deux scieries natives traitent déjà 6 bois en 6 planches en parallèle en 45 secondes de jeu. Aucune preuve d’une nouvelle activité utile au camp : **NO-GO intégration**. Stopper ces bancs abstraits et revenir à un lieu Duskvarn jouable.

## Ce que ces preuves permettent de décider

- Ne pas inventer un nouveau biome à partir du seul effet d'écho ou du seul châssis. Proposer d'abord une activité de milieu qui ouvre des actes utiles, et une seconde visite différente grâce à un choix joueur conservé. Si la meilleure voie actuelle réalise le projet, refuser la duplication.
- Côté rejouabilité, deux variantes d'implantation seules sont déjà réalisables ; voir [les bancs](QA-REJOUER-AUTREMENT.md). Un nouveau départ aura du sens lorsque le nouvel environnement permettra des activités propres et des choix de première implantation réellement distincts. Aucune sauvegarde existante n'est réinitialisée.
- Garder tous les travaux expérimentaux séparés de la version stable et mesurer les nouvelles activités par des gestes réels, la persistance et des essais libres, non par le nombre d'objets ou de trajets.
