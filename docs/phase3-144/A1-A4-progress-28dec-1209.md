# Point 28 décembre 12 h 09 CET — A1 à A4

A0 validé et intégré sur LAB b765bb7c79de71e11b4df26ff97ebfd416680ef8. Main public .144 cd4a17d inchangé. [Réception A0](A0-reception-and-LAB-28dec.md).

## A1 : candidat réparé
Candidat exact a176e78c3ff33936c19d40fd10b13e9c6e8af412, arbre1c3345fa7b4246d06b131709595bd0c93e9dd1ac, src b70465693f0f309ebbf892b27a2253c836242e09, tests14450b5e20dac1330e26cbc27decb976271483ff, branche dot/a1-union-1123-28dec.
- Gestionnaire unique : strict7 + reprise directe/périmée2 et D4e historique5 vérifiés, vrais libellés de lieu, exactes copies indépendantes et annulations avant montage.
- Carte : vrai PC/mobile et union 2/2 (52275893010), aucun chevauchement ni interaction mutante, vraie légende/heading/berth, focus stable.
- Tactile : combiné4/4 (52275796068), rotation, préférence 4 touches, capture relâchée et vraie continuité lors du changement de propriétaire, pause.
- Deux vrais défauts cumulatifs reproduits : lecture catalogue Alpine terminée avant lecture ordinaire, bouton encore interactif (trusted click lançait une nouvelle lecture, RED52279275510 ; correctif ac22cd1d, GREEN réel + Dent8/Massif4, focus natif14) ; sauvegarde passive commence pendant geste tactile réellement maintenu (trusted start3375ms en état actif puis busy4050 et aucun prélèvement, RED52280152423 ; correctif30b0b543, GREEN52280180292 même vrai geste avant release4500 avec paiement, grâce bornée1200ms, no replay). Le test historique mobile est désormais synchronisé sur la vraie disponibilité du contrôle et l'ACK, sans diminuer les assertions physiques.
- Recettes exactes du candidat réparé : native disjointe 398 fichiers/2208 attendus run52281221571, standard historique762 run52281249726, vrais parcours spécifiques historiques + nouveaux69 run52281272352 (pas de déploiement). Toutes en cours. Gate précédent de dbc conservé, erreurs vraies/diagnostiques distinguées. LAB reste A0 jusqu'à preuve exacte A1.

## A2 : corrections indépendamment qualifiées, union et mise à jour layout
- A2a/e 99a4925fd2633e1d3ddc8cf2474f141c4d2ee4b4 : native31/31 et PC/mobile4/4 run52278845499, premier feu possible avant hache (22 graines × quatre routes natives), aube neutre, décès/cargaison/audio vrais, règles/coûts inchangés.
- A2d produit552346aca6f8477860fe278939952947a4de08f9 : native27/27 et vrai navigateur5/5 run52277375205, tendance thermique et vie réelles, couverture voile déjà/future, mesures M5 exactes, aucun changement de simulation.
- A2b/c première source136dc4bb98cc457b024ce18b17743305ce0123ba : native26/26, strict4/4 run52278168207 fire-first sans hache, paiement unique, vraie route libre bloc sans corde et sans duplication. Tests historiques de menu ancien et portage ont démontré le besoin de rendre les familles accessibles avec le Feu compact; correctif additionnel réel de sticky nav sur 320×480, isolé134bee6c60c54f6063e04df7f7b0fd5f2715c145 (scroll offset mesuré et deux callers, aucun changement physique) ; strict J2/menu et parcours identifiés en cours.
- Candidat combiné rebased A1 : 8dad483fcc588beb454f96208b1a9d2ef64b2012, arbreffeac1fff02a3e92466800fe06c1e57b55b9099c, srcf207be6dc5317964863afc24857ae205c960184f/tests9c482137230e9c5afce63f9539bd36ba359fe25d, sole parent A1 a176, native ciblé28/28 et TSC0. Gates natifs 401/2217 attendus52281629835 (RED d'ancienne assertion voile/feu en cours d'arbitrage) et standard76452281648471. Nouveau test thermique standard ajoute 2 cas. Réintégrer correctif sticky après preuve réelle puis requalifier exact candidat. A2 intégration seulement après A1.
 
## A3 et A4
A3 baseline réelle reproduit débit à travers porte fermée et relance divergente (52273178843), native quote privée et UI sur f2003266279c85bc784808c5c130fe5af1b9a549 base50d5 ; ciblé84/84, TSC/build, contrôle source modèle réel et stock/capacité/lot/âge/durée. Durcissement clone à mêmes octets causé réel RED puis native7/7 local, actual compiled en cours. Pas d'intégration ni changement de coûts/queue. A4 isolé démarre sur A2 combiné : vraies observations actuelles Cité, pistes nord/sud indépendantes, conseil Massif vrai et facultatif, rebase ensuite A3. 

Les branches indépendantes permettent d'avancer pendant les campagnes longues ; l'ordre d'intégration A0→A1→A2→A3→A4 reste strict. Les scénarios humains d'expérience sont distincts et ne sont pas déclarés validés par code.
