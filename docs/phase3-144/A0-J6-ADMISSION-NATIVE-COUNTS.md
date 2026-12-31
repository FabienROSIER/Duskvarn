# A0 J6 : lectures natives redondantes lors de la reprise

Candidat de référence .154 et correction titre V2. Dans le parcours navigateur 53005077751, le vrai clic Reprendre intervient à 16,526s, le titre disparaît à 35,538s : ~19s d'admission avant montage. Le diagnostic natif reprend les octets exacts des deux copies de la trace de marche d'escalier, sans générer un faux carnet (prim. t502,4, secours t502,0). Web Locks réels ; IDB et stockage mécaniques du harnais. Un hook Node de test ne change aucune valeur retournée : incrément des entrées natives serialize/restore/derive seulement.

| Étape | serialize avant→après | restore avant→après | derive avant→après | Temps de ce runner |
|---|---:|---:|---:|---:|
| Admission confirm | 14→12 | 20→14 | 34→26 | 10,375→8,437 s |
| Relecture de reprise | 2→2 | 4→2 | 6→4 | 1,803→1,788 s |
| Première autorité écrivain | 16→14 | 20→14 | 36→28 | 10,476→8,911 s |
| Total | 32→28 | 44→30 | 76→58 | 22,654→19,136 s |

Même nombre de callbacks du fournisseur : 20 à l'admission, 4 à l'autorité écrivain. Exacte paire physique, zéro écriture. Différence de temps indicative, pas garantie appareil. La comparaison ne modifie ni le moteur, ni la scène, ni les délais de test.

Deux changements locaux proposés :

1. Le lecteur identifié avait décodé chaque enveloppe à l'aide du lecteur natif, puis le lecteur ordinaire interne redécodait les mêmes payloads pour classifier la paire. Le helper privé n'accepte jamais un objet fourni par l'appelant public : seulement les lectures natives réussies dans cette invocation, l'identité/horloge valides, les mêmes chaînes physiques et le même indicateur de codec. Le témoin de l'option d'entrée vérifie les descripteurs simples (champs attendus seulement, pas d'accessor ni de propriété héritée) et le graphe exact ; toute forme non prise en charge, mutation ou membre invalide revient au lecteur historique. Dans canRotate, le nouveau candidat est de nouveau décodé ; seule sa classification immédiate évite de le redécoder. Le vrai backup est relu et qualifié, les checks natifs de rotation restent neufs. Les sessions exposées antérieurement ne constituent jamais des décodages réutilisables.
2. Dans le codec de sauvegarde identifié, après le dernier échantillon réel du fournisseur, la comparaison intermédiaire d'un graphe J6 payé pouvait re-sérialiser la même géométrie que le contrôle canonique immédiatement final. Témoin natif exact uniquement pour cette comparaison intermédiaire, retenu seulement dans cette opération. La validation canonique initiale, celle après le premier fournisseur, le véritable décode natif des octets, le contrôle de capacité après dernier fournisseur et la dernière validation canonique intégrale restent. Le témoin refuse en plus un changement de géométrie générée absent des octets ; la voie non prise en charge conserve toutes les sérialisations anciennes.

Aucun changement d'admission, d'autorité de stockage, de relecture physique, de contrôle de propriétaire, de claim ou d'ACK. Aucune cache entre opérations. Les proxies arbitraires transparents ne peuvent pas être détectés en JS navigateur ; le produit fournit des entrées natives plain-data et n'en crée pas. Les cas accessor/inheritance/option change explicites éprouvent la voie historique.

## Contrôle de sauvegarde payée D/L/B/H (deux mutations physiques)

Le test précédent de travail natif a été relancé avec tous les fichiers de tests et fixtures réellement copiés (pas de symlink vers le source de référence). Les scénarios ordinaires non payés conservent exactement leurs nombres de sérialisations/restaurations. Les cas J6 comparés à la correction écrivain précédente :

| Opération | Serialize avant→après | Restore avant→après | Dérivations avant→après |
|---|---:|---:|---:|
| Montage | 16→14 | 20→14 | 36→28 |
| Sauvegarde identique | 13→11 | 11→8 | 24→19 |
| Un vrai pas / primaire | 22→19 | 26→19 | 48→38 |
| Deux écritures physiques / backup puis primaire | 31→27 | 41→30 | 72→57 |

Toutes les assertions du parcours réel sur les anciens octets, le stock, les références J6, le successeur, l'ACK et les deux mutations physiques sont conservées.

## Comparaison Chromium réelle, même runner et ordre inversé

[Run 53006683673](https://github.com/FabienROSIER/Duskvarn/actions/runs/53006683673), référence exacte 6fc7de66, candidat exact a695fe9b. Deux vrais parcours sur un carnet J6 complexe payé, démarrage puis rechargement actif, référence et candidat sur le même runner ; ordre inversé pour la deuxième lane. Quatre parcours réussis, aucune réexécution, omission ni échec.

| Condition | Admission initiale avant→après | Admission après reload avant→après | Parcours entier avant→après |
|---|---:|---:|---:|
| Horloge réelle, ancien puis nouveau | 13,108→10,231s | 12,599→10,222s | 68,239→56,179s |
| Horloge contrôlée, nouveau puis ancien | 14,550→11,540s | 14,895→11,612s | 70,315→56,874s |

Gain constaté ~19–22 % sur l'admission dans ces conditions. Pas de garantie de durée sur smartphone physique. La qualification de sécurité indépendante a donné GO de principe ; analyse réelle des 69 tests natifs, 0 échec/skip/cancel/todo. Référence V2 et candidat optimisé conservés séparément. La recette intégrale candidate [53007206511](https://github.com/FabienROSIER/Duskvarn/actions/runs/53007206511) et les 36 parcours spécifiques [53007211315](https://github.com/FabienROSIER/Duskvarn/actions/runs/53007211315) restent en cours. Aucun déploiement.
