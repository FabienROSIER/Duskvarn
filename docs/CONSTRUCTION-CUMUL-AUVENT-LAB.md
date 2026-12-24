# Cumul construction + auvent — LAB futur, non publié

- Base construction intégrée : d0606478951f60bec571bf57e145be9250dcb476 (tree bb8be47d2f47ac2eaebc7e894f52baa608cf98ec).
- Source auvent : a4cf1ba6c272766f76f5da8514f9d4f15a584669 (tree b27872b81caa394cd6867d87e9fca8f0433aa9e2). Preuve navigateur isolée : 54d485171243ec95e4fb1388a42f8c83eb428d57, **pas** preuve de ce cumul.
- Ancêtre commun ab4afac4534d4607b5eb271489e7220c21d93963. Fixture recette-casier : cfe5ab639074b4434c22175d69dc79f113561ca5, seule correction de coordonnée -15 cm, tous les tests historiques inchangés.
- Résolution trois voies : index.html (catalogue compact + plan auvent), main.ts (sélection surface/déplacement/Libre/Lié/socket modèle et statut exact), render.ts (contour plancher + deux vrais maillages auvent), world.ts (support, collisions, accès, paiement et choix de mission), cloches-session.ts (capacités combinées). GLB et sources d'art auvent copiés à l'identique.
- Carnets : ordre canonique côtier éventuel, angle, plancher, auvent ; wrappers v7–9 conservent préfixes propres. Trois jetons simultanés testés. Un angle non marqué n'est migré que dans l'ancien format (sans plancher/auvent). Lecture réelle d060647, a4cf1ba6, ab4afac sur le nouveau carnet à trois jetons : restore null et futureCarnet true, pas de transformation silencieuse. Anciens carnets neutres v7–9 byte-exacts.

## Défauts reproduits avant correction

1. Graine 1 : auvent à (-12.655417403485625, 11.585199123527854), voile à (-9.155417403485625, 13.485199123527854). Avec la source initiale, place auvent true, choose('toit') true, restore null. Réserve prospective précise de l'emprise de la future voile uniquement si choix non résolu ; vrai choix treuil libère l'emprise sans dépense. Si ancien auvent déjà présent avant la voile gratuite exacte, le lecteur accepte cette seule relation (ID auvent antérieur), sans changer les anciens octets ni le choix mission. Voile non solide, démolition toujours sans remboursement, aucune exception pour nouveau toit payé. Quatre anciens cas à 45° de la suite auvent font désormais le vrai choix treuil avant leurs poses (refus initial explicite, mêmes positions et assertions de construction).
2. Graine 42 : plancher/casier (-21,6.5), trois murs décalés -0.4 m, auvent (-19.3,9.4). Ancien guard limité à buildingFootprint omettait les quatre pieds de l'auvent : canPlace true malgré disparition du dernier accès. Nouveau guard utilise la route native et les quatre pieds physiques ; refus sans changement d'octets. Retrait d'un mur libère l'accès ; même auvent payé 6 bois/4 fibre et retrait réel d'un bois au casier. Aucun blocage généralisé par la toile.
3. Suppression du marqueur angle dans un carnet comportant déjà plancher et auvent initialement acceptée (migration ancienne trop large). Nouveau contrat refuse le marqueur manquant uniquement dans les formats récents. Tests de trois jetons et tests historiques anciens maintenus.
4. Déplacement établi : obstacle du vrai auvent refusé sans mutation ; déplacement court hors emprise conserve ID, serial, coût nul et support du casier.

## Limites

Le cumul ne reçoit pas de qualification navigateur par ce lot. Restent à rejouer : auvent/scierie tactile dans les deux ordres, retour au carnet après rechargement, panne/retry GLB, compact 320×480 et autres portraits, casier supporté avec accès du poteau, déplacement via bouton dédié et missions. Aucune production, aucune activation de l'élévation J2, aucune prime de production. Pas de modification des maillages d'auteur ni des coûts.

## Vérification locale cloud

- 859/859 tests natifs, 60/60 tests de garde CI (31+7+22), TypeScript et build réussis.
- Inventaire Playwright uniquement : 573 tests/189 fichiers. Comparaison des identités fichier + titre, sans numéros de lignes, avec ab4 : 555 anciennes présentes, 0 supprimée, 18 nouvelles. Aucune exécution navigateur dans ce lot.
- Tests ciblés cumul/auvent : 28/28. RED du pied vérifié par rétablissement temporaire de l'ancien garde dans le clone puis correction restaurée ; pas d'assouplissement du moteur pour une fixture.
