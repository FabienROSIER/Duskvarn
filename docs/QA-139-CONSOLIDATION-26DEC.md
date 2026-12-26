# Qualification cumulative .139 — candidat LAB non publié

Parent .137 fusionné 01cbeceb293416016d61bf9b74646b53cca2f7fd (arbre 359e7bee70753640dd247d0ef13fba79b81bf38f). La qualification #256 a passé 672/672 parcours navigateur, zéro flaky/skip/fail ; la production #257 est encore en cours au moment de ce document. .138 n'a pas été publiée : ses trois correctifs et le correctif battant sont inclus ici, avant toute nouvelle version publique.

## Périmètre exact

Les candidats .138 quatre correctifs et .139 casier/HUD/souffle/série + haches C restent intacts comme solutions de repli. Seul recouvrement source = world.ts : les deux insertions battant sont disjointes des changements casier/souffle ; fusion et recomposition indépendante établissent le même blob c7d72705a5e51cb52e3cebdec6c4675c6c79bb86. Aucun autre conflit ni modification moteur supplémentaire ; le modèle Blender des haches et sa provenance sont exacts. Deux carnets de test battant v6 synthétiques issus d'opérations natives, sans données personnelles ; anciens carnets payés restent lisibles. Pas de nouveau modèle procédural, pas d'assises, d'ancrage manuel, J6 ou Massif.

## Vérification cumulative

- Arbre de composition initial 795812f6ff52ea9e85f1d822ef5c325bd97d3ae6, 2738 chemins ; puis cinq assertions croisées natives dans un nouveau test. RED 3 refus manquants sur le candidat précédent CHS+C, GREEN 5/5 sur le cumul. Casier chargé : destination près du battant ouvert/fermé refusée ; plan antérieur à la pose porte invalidé, nouveau déplacement gratuit après retrait ; ancien chevauchement payé déplaçable avec ID, stock et coûts inchangés ; caillebotis en série sous le battant reste admissible et paie une seule fois.
- Suite native complète 1337/1337, zéro échec/cancel/skip/todo. 65 contrôles CI unitaires locaux (33+8+24), compilation TS/Vite, test croisé strict ; inventaire 702 cas/224 suites, les 681 cas antérieurs FOUR et les 698 CHS+C intégralement conservés, objet de suite exact. Deux nouvelles recettes navigateur aux tailles 320×480 et 844×390 contrôlent les octets du vrai pack C reçu, les achats I/II, les captures et la reprise. Inventaire uniquement, pas de navigation réelle revendiquée.
- Revue indépendante sur les vrais modules : 98 cas ciblés (FOUR/CHS/haches), 47 anciens carnets ×9 vrais lecteurs = 423 comparaisons exactes, 36 allers-retours casier et 27 série exacts ; pas de changement du format. 58 des 59 assets identiques au parent historique, seul pack GLB haches C renouvelé, autres ressources intactes.
- Les sources Blender, planche avant sculpture et preuves CPU agrégées sont dans art/heros-haches-v3 ; modèle de base inchangé, limites perceptuelles et nécessité du rendu WebGL réel documentées.

## Conditions avant publication

Qualification navigateur réelle intégrale 702/702 (sans skip/flaky/fail) sur parent exact ; vérification visuelle et reprise du matériel acquis, source Blender chargée, interactions PC/mobile. La .137 doit être effectivement en ligne avant la fusion de ce candidat. Nouvelle production vérifiée, contrôle des fichiers HTTP et smokes publics. Ne pas traiter les listes de tests/les validations CPU comme preuves navigateur.
