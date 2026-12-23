# P2 LAB .125 — ingrédients natifs illustrés, hypothèse non activée
Parent cumul .125 **non qualifié** 97e0a58261ef83e0824a5b7f6ff21c5ae986cb37,
tree edfe74024d79b44fa4181cd967d026e3e8d52292. Nouveau worktree isolé,
aucune modification du cumul, du .123 ou stage .125 actif. Test-only RED
d5eb46b63da67e74239608dcdcea1c4844fc775a tree2132888eada0a8e1e026e26e53c14fee4a96f6c0.
Ni publication ni CI distante, ni nouveau npm.

Seules 3 lignes de présentation main.ts et 6 CSS ciblées : les parties
de prix proviennent directement de recipeState, même texte key have/need,
même tooltip, même soulignement .short, même condition/transaction native.
L'icône réutilise les six SVG déjà présents (bois/pierre/fibre/baies/corde/planche),
via engraving, aria-hidden et non focusable. Aucun fichier art supplémentaire,
requête réseau, bouton, mot remplacé par pictogramme, ou opération par frame.
Flex wrap 18px, sans le fond/ombre/marge/grid-row du grand pictogramme produit.
Le grand pictogramme reste distinct et les tests historiques le vérifient
explicitement via enfant SVG direct. Pas de surcharge artificielle du HUD
ni du panneau Camp, aucune donnée moteur/save modifiée.

## TDD CPU
Premier essai du test de référence a identifié coûts à zéro à exclure exactement
comme recipeState ; correction du test, **9 anciens verts / 1 vrai RED**
absence wrapper .recipe-price. Le test vérifie les treize recettes, domaine six
matériaux, exact have/need contre stock, puis assemblage corde natif et
quantités actualisées. Après présentation, 10/10 statiques, 734/734 natifs,
build/typecheck OK, inventaire 545 cas /180 fichiers (list seulement).
Aucune CI ni Chrome dans cette phase.

## Qualification exigée (pas encore jouée)
2 mêmes cas 320×480 et 844×390 sur RED tests seuls puis GREEN, 1w/0r.
Fixture UI explicite (préqualification, pas prétendue récolte) ; prix réels
comparés à recipeState du vrai carnet. Tous les 13 prix, nom, tuple key/have/need,
tooltip, état short, vrai symbole, aria, dimensions et bbox sans chevauchement
ni scroll horizontal, accessibles par scroll vertical, grand produit inchangé.
Captures axe/bench2/pic/bandage et actualisation corde. Consulter/refuser ne
paie rien ; action corde réellement 2 fibres -> 1 corde avec sauvegarde
native, autres stocks intacts. Tester voisins retrait casier + recette
native (pic et cape) si créneau. Aucun nouveau coût ni parcours imposé.
Comparer les captures RED/GREEN sur **même** stage .125 et tailles, inspection
humaine de lisibilité, densité et cohérence. Si lecture encombrée, rupture
de prix ou layout, ne pas intégrer P2 ; conserver réserve et anciens textes.
Pas de revendication de rendu téléphone/temps humain; GO limitée à l'UI
après captures/diagnostic. Aucune intégration production.
