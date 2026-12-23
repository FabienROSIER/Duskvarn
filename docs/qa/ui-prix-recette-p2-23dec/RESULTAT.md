# P2 UI prix recettes — recette LAB ciblée, 23 décembre 2026
**PASS ciblé 4/4 et lisibilité raisonnable aux deux tailles.** Aucun merge,
PR, CI distante ni activation dans le vrai candidat .125.
Parent stage non qualifié 97e0a58261ef83e0824a5b7f6ff21c5ae986cb37.
Voir [contrat et CPU](../../QA-UI-PRIX-RECETTE-P2-23DEC.md).
- RED tests-seuls d5eb46b63da67e74239608dcdcea1c4844fc775a,
  tree2132888eada0a8e1e026e26e53c14fee4a96f6c0 : 2/2 échecs attendus,
  tous les 13 prix n'ont pas de wrapper/icône, vraie recette corde et
  consultation sans débit réussies avant assertion finale. 78,799s,
  12:00:18.461Z.
- Premier GREEN produit 15c9b9570e978c1f38f09887a8bd53b90277f75d,
  tree2a3702fecf72366c6928a072574e7ae32819370c : **2/2 timeout**,
  221,319s, 12:01:50.409Z. Portrait contrôles 13 recettes passés et
  vraie transaction corde effectuée, timeout à dernière observation
  géométrique post-achat. Paysage timeout au contrôle ingrédient pick2,
  aucune assertion prix/aria/layout contredite jusque-là. Ne pas les
  transformer en passes. Raw logs et JSON préservés, traces locales
  empreintes ci-jointes.
- Correctif **test-only** 35638e8b3f0cc90e07068de1d6103ed1c2149451,
  treeb4b57aebdc24b4d1d7f5338ab0349a3b6a97c8ae : regroupement observations
  DOM en une lecture par carte, mêmes assertions (ajout unicité explicite),
  timeout100s inchangé, vrai clic/scroll/transaction conservé. Le produit
  et son build sont strictement identiques à 15c9b957, seule la spec change.
  **4/4 PASS premier essai sur patch**, 142,086s, 12:07:40.422Z,
  dont 320×480 40,446s, 844×390 65,416s, voisins pic 17,875s et cape15,187s.
  0 fail/flaky/retry/skip. Ne pas confondre optimisation de l'observation
  de test avec preuve de latence utilisateur ou gain de FPS.
Toutes les exécutions Chrome cloud 158, 1 worker, 0 retry, ports distincts,
TMPDIR/PWcache privés, vrai build Vite avant recette. 734/734 natifs,
10/10 statiques, build/typecheck, inventaire545/180 ; pas suite browser entière.
RED et premier GREEN : npm run e2e -- --workers=1 --retries=0 --reporter=list,json tests/ui-prix-recette.spec.ts
GREEN groupé : npm run e2e -- --workers=1 --retries=0 --reporter=list,json tests/ui-prix-recette.spec.ts tests/recette-casier.spec.ts --grep 'prix illustrés|un pic sans pierre|une cape à une fibre'

## Observation et comparatif
- 2× treize recettes : le tuple du vrai recipeState (nom+have/need), short,
  tooltip, symbole de chacune des six ressources, aria-hidden et focusable
  false, unicité produit et 18×18px décor, titre et quantité exacte ;
  toute puce dans article et scroll-list, géométrie texte/icône séparée,
  puces sans recouvrement, pas de débordement horizontal, prix entier
  atteint par défilement vertical. Consultation de toutes recettes
  n'altère pas le carnet ; corde réelle = -2 fibre, +1 corde, bois/pierre
  inchangés, affichage post-achat revalidé. La fixture est préqualifiée
  d'UI, pas prétendue récolte complète. Native voisins : casier→pic,
  retrait trois pierres, vraie recette et stock exact ; casier→cape,
  retrait fibre, vraie recette et autre stock conservé, bouton réel
  et focus, lecture de sauvegarde.
- Les PNG originaux ci-joints, sans recomposition, comparés RED/GREEN
  sur même stage .125. Portrait 3 ingrédients passe de 1 ligne à 2 pour
  pic/Établi II, la troisième carte est moins visible avant scroll.
  En contrepartie bois/pierre/corde sont identifiables par symboles, leurs
  noms/chiffres et soulignement de manque restent entièrement lisibles.
  Pas de masquage de prix, scroll horizontal ni obstruction du bouton
  Fabriquer après corde ; voisin pic 320×568, vrai bouton Voir le casier
  visible et fonctionne. Le scroll vertical reste celui déjà prévu,
  et les 13 prix sont atteints, y compris dernières recettes.
- Paysage pic et Établi II gardent une ligne de trois coûts et la même
  densité pratique, bouton Fabriquer visible, voisin cape action claire.
  Évaluation humaine d'images seulement, pas test neutre d'attention,
  téléphone physique ou durée humaine. Si l'utilisateur préfère la
  compacité texte, P2 peut rester indépendant. Aucun ajout de symbole
  dans la carte, HUD ou autres panneaux : réutilisation vraie gravure.

**GO de recette ciblée UI seulement**, sans intégrer automatiquement le
candidat .125, et sans affirmer gain humain de temps. 12 PNG bruts
représentatifs, trois logs et JSON ; SHA256 traces RED/timeout conservées
localement. Les autres captures originales restent dans worktree.
