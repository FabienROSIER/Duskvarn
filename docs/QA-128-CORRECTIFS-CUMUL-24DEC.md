# Correctifs cumulés .128 — lecture catalogue + liaison déplacement (LAB)

Parent exact staging : 46e5952258e8f4a3cf8b4d270a37213017ba5a10, arbre 3cc8b5f4b8251977d335a3dfb037b1648932a1d8. Deux deltas indépendants depuis ce parent :
- Menu : 3b8c6bc602cefff2f59f6976bb081e1761ff8688, arbre 71093783fd634f38035efc04fe900119ac7e062b, preuve [7/7 sur source menu exacte](https://github.com/FabienROSIER/Duskvarn/tree/1f885975db87707da97a10b18d07d5566645dd2b/docs/QA-CATALOGUE-128-LECTURE-GREEN-24DEC.md).
- Déplacement : bc466761a638c6fc940a44d85f2f07c5326cb343, arbre 25649eb5b12acb5eeef839f230de87d06103139c, preuve [2/2 sur source déplacement exacte](https://github.com/FabienROSIER/Duskvarn/tree/735fa8db90124ad43b31cccec30a6cdc006ae4d9/docs/QA-MOVE-LIAISON-BC466-CHROME.md).

Application trois voies de main.ts **sans conflit**. Le garde catalogueBrowsing reste vrai uniquement en catalogue compact ouvert hors déplacement. Il suspend visée/confirmation/pivot/aperçu pendant lecture. Le mode moveLinked éphémère reste indépendant ; pendant déplacement le garde catalogue est faux et la visée n'altère jamais Libre/Lié. Rotation manuelle d'une pose liée passe volontairement Libre, exclusivement pour ce déplacement. Aucun changement du moteur world.ts, des placements/collisions, du renderer, du marqueur de carnet, du package 0.1.128, des workflows ou de la politique CI. Harnais prix .127 140f conservé blob 9eacc04214fbbbb0cc36589ba9173bc08b34366d exact.

Le harnais natif qui extrait les vrais handlers main.ts est adapté au garde ajouté : véritable module createConstructionCatalogue et véritable expression catalogueBrowsing, port compact actif. Il teste lecture catalogue ouverte bloquant aim/mouseup, raccourci atelier compact permettant pose, déplacement contournant le garde même si catalogue interne ouvert, mode Libre stable, Lié persistant puis pivot explicite, invalid hors portée sans confirmation et préférence normale inchangée. Première tentative d’intégration du harnais : port select manquant (TypeError du double, non défaut produit). Remplacé par le vrai module avant validation. 8/8 ciblés.

Les deux flux historiques arpenteur et Cité sont inchangés dans leurs assertions ; ajout du vrai geste Réduire en 320×480 avant d’aligner/poser. Aucun scénario supprimé. Tests de lecture de catalogue et raccourci Établi nouveaux, test tactile Libre/Lié nouveau. Les sources art/GLB de l'auvent et les autres modèles ne sont pas touchées.

## Validation locale cloud du cumul exact

- 863/863 natifs, 60/60 gardes CI (31+7+22), typecheck/build OK.
- 583 Playwright / 192 fichiers LIST ONLY. Les 580 identités du staging (fichier+titre, sans lignes) conservées ; trois nouvelles (catalogue lecture, raccourci Établi portrait, déplacement tactile Libre/Lié), zéro supprimée. Les 555 historiques .127 restent donc présents.
- Dist 80 fichiers, manifeste SHA256 trié des sha256sum : 70ea26f8438fbfd5a5edaa887e55bad64730b3245c31ba2cd7eafdc195d599b1.

## À rejouer avant qualification de ce cumul

1. Tests déplacement souris et nouveau tactile (ainsi que pivot/coût et reprise 390×844, 844×390).
2. Lecture catalogue 320×480 seed42, portrait compact, famille320/844/PC et Établi II verrouillé, raccourci Établi portrait.
3. Tests historiques portatifs arpenteur 320 (aligner un vrai projet) et Cité (halle, retour et pose), avec geste de réduction réel.
4. Contrôles auvent/casier/mission, P1 et annulation après navigation, déjà qualifiés sur arbre antérieur (preuves cumul 18/18) mais pas sur ce nouvel arbre.

Pas de Chrome ni dispatch dans cette fusion, aucune PR ou main modifiée. Les preuves des deux correctifs séparés ne remplacent pas la qualification cumulative. La .127 reste le candidat parent dans ce staging ; publication/reparent et CI intégrale sous contrôle du responsable.
