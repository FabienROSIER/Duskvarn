# Moulin des relais — verdict moteur uniquement, 22 décembre 2026

**GO pour option d'automatisation volontaire non dominante ; NO-GO pour une fin de campagne basée sur le moulin seul.** Aucun changement de jeu public, aucun rendu ni testeur humain/physique. Le laboratoire reste volontairement isolé de l'APP, version .109 de base. L'atelier manuel parallèle reste pleinement viable et nettement plus rapide ; le joueur n'a aucune obligation d'installer ce service.

## Rejouer

`node --experimental-strip-types experiments/moulin-relais-bench/compare.ts > resultats.jsonl`

Huit expériences (42/233 × quatre configurations), deux cycles complets par expérience. Le premier accostage est vraiment joué par la fixture native du premier matin, pas un déplacement direct. Un stock de départ explicitement préqualifié **identique** (120 bois,100 pierres,80 fibres,30 planches,30 cordes, hache et cape) isole la comparaison ; cette réserve n'est pas revendiquée comme récoltée. Chaque construction, amélioration, transmission et recette est effectivement payée avec les API natives. Le meilleur manuel n'a pas besoin du casier, donc on a retiré le casier de ses dépenses. Les quatre scieries II tiennent légalement à portée du même quai, et les retours réussissent avec la cale utilisable. Implantation du moulin, vraie position et altitude de chaque ouvrage figurent dans les JSONL.

Chaque cycle commence au Goulet. 12 bois produisent exactement 12 planches ; vraie navigation aller Goulet→Rivage, foyer utile payé là-bas au cycle 1, toit payé au cycle 2, retour au Goulet. Sauvegarde/lecture pendant **chaque trajet** à 175 frames, bytes égaux et pose continue (déplacement maximum ~.094m/frame). Auto : le lot avance réellement en mer, au Rivage la dose est non nulle et charge/retrait/assemblage à distance refusés sans altérer la sauvegarde ; retour avec au moins 3 planches et un autre lot déjà entamé. Les 12 planches de chaque cycle sont ensuite disponibles au même coût/débit productif ; Établi II coûte 4 planches, pic coûte 1, seuls les 19 restants rejoignent effectivement le stock portable (les 5 sont consommés directement au rack pour auto). 100 PV au départ et retour, pas de réanimation, aucune téléportation après préqualification. Aucun calcul offline.

## Mesures

Capital : bois/pierre/fibre/planche/corde. Les temps sont des secondes de simulation native et incluent la vraie traversée, mais pas la réflexion humaine ni les animations UI. Gestes = transactions actives atelier et usage final (pas un nombre de taps promis), puis capital + deux cycles ; la pose du foyer/toit et les actions mer sont identiques et exclues de ce compteur comparatif.

| Variante | Capital payé | Gestes capital | Gestes par cycle | Total (2 sorties) | Jeu par cycle seed42 / 233 | Attente après retour 42 / 233 |
|---|---:|---:|---:|---:|---:|---:|
| Manuel 1×II | 11/6/4/2/1 | 3 | 9 | 21 | 102.47 / 103.68 | 67.50 / 67.50 |
| Moulin 1×II | 16/8/5/4/2 | 6 | 3 | 12 | 90.22 / 90.18 | 55.25 / 54.00 |
| Manuel 2×II | 17/10/6/4/2 | 5 | 9 | 23 | 57.47 / 58.68 | 22.50 / 22.50 |
| Manuel 4×II | 29/18/10/8/4 | 9 | 9 | 27 | 34.97 / 36.18 | 0 / 0 |

Deux sorties : 24 bois productifs réels, 24 planches, 5 consommées pour les deux recettes natives et 19 retirées, aucune duplication. Charge/reprise/usage auto : 3 gestes/cycle contre 4 lancements + 4 récoltes + recette manuelle. Sur deux cycles 9 gestes nets de moins que le meilleur capital manuel1, 11/15 de moins que 2/4 parallèles. Capital supplémentaire de l'auto versus 1×II : 5 bois,2 pierres,1 fibre,2 planches,1 corde ; +3 gestes de fondation mais –6 gestes par première sortie et suivantes, amortissement **en gestes seulement** dès la première sortie. Aucun temps de récolte de capital ou économie monétaire inventé. Un joueur qui possède déjà beaucoup de scieries ou préfère attendre à l'atelier a raison de choisir le manuel parallèle. Un joueur qui veut construire ou explorer sans revenir à chaque lot a un service distinct et utile. La machine ne donne ni rendement supplémentaire, ni bois gratuit ni vitesse supérieure à II ; elle enchaîne et collecte seule dans le monde en train d'avancer.

## Énergie, géométrie, reprises

Vent nord natif Goulet, rotor Ø.70 à sol+2.55 (bâti Blender haut2.174), trois rayons du relief x±.35/0. Grain42 exposé rotorY3.1854, grain233 rotorY3.1642, q=1; terrains naturels ombragés des deux graines q=0 même par vent de pluie .78. Puissance plafonnée 1, unités de dose normalisées, pas m/s. 4 lots II 90 unités par cycle; 8 lots,180 unités cumulées. Le rack max12, le casier natif max12 partagées, lot 3/3, arrêt si plein/source vide/ombre/liaison interrompue. Liaison droite max3.5m, largeur .24m, pas de saut de relief, échantillons secs .20m, vraie collision mobilier et troncs/roches, porte réservée hors liaison. Un nouvel établi réellement posé en travers après 10 unités interrompt le lot ; 40 s, aucun débit/progrès, sauvegarde intacte, retrait natif débloque et 2 lots se terminent. Aucune poutre/convoyeur rendu dans ce banc : le couloir est une condition d'implantation conservatrice, une future représentation ne doit pas ajouter un obstacle fictif. Le joueur peut encore retirer ses matériaux du casier à portée.

Enveloppe LAB120 + token distinct, sans migration publique ; principal/secours incompatibles protégés pour les anciens lecteurs, lecture v10 identique avant activation. Démontage/remontage exact sans second remboursement, rejet sauvegarde dose/rack/ID incohérents. Aucun accès hors rive ou offline. Moteur existant non modifié ; aucune fonctionnalité n'est présentée active avant vraie APP/rendu/carnet sécurisé.

## Recette et suite

- Tests ciblés 13/13, full natifs 617/617 (604 historiques +13), typecheck et build Vite verts, inventaire historique 460 scénarios browser /163 fichiers inchangé (listé seulement, pas Chrome). Banc 8/8, chacun deux vraies sorties.
- Avant publication : Blender original avec planche préalable, inspection réelle rotor/visuel rack, interaction locale Agir/charge/arrêt/retrait, retour accueil/menu, sauvegardes principal/secours et migration volontaire, test humain neutre sur écran étroit, validation complète. Pas de second consommateur juste pour ajouter un embranchement : d'abord observer le choix auto/manuelle. Évaluer seulement après un besoin distinct (outil ou pompage qui produit un effet natif réellement nouveau) et un bilan d'énergie/matière comparatif. Le moulin seul ne constitue pas un terme de quête.
