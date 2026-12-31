# A0: coût de la reprise d'un carnet J6 payé (31 décembre)

## Cause mesurée

Candidat de référence : arbre A0 .152 `8262a1560cc68df06d570d83c9e2df985952b54c` (commit local 2b30c344, GitHub 27b5a770). La migration J6 cède au plafond global de 180 secondes sur certains runners ; les véritables contrôles de paiement/dessin et la reprise initiale aboutissent avant ce plafond. Aucun plafond de temps ni assertion de scénario n'a été changé.

Dans les traces de l'exécution 52992881231 :

| Geste natif | PC, intervalle après « performing click action » | Smartphone, après « performing tap action » |
|---|---:|---:|
| Pause | 26,210 s | 27,303 s |
| Retour au titre | 26,532 s | 27,656 s |

L'actionabilité du contrôle est déjà satisfaite avant ces longs intervalles. La comparaison même runner de screencast (52994171685) a montré des délais semblables pour les deux gestes avec et sans screenshots opportunistes. Il ne faut donc pas supprimer les assertions ou captures obligatoires pour les rendre plus rapides.

Les deux gestes appellent `save()` (main.ts) et l'autorité synchrone `createIdentifiedOrdinaryGate.write`. Avant ce correctif, les observations d'égalité ordinaires réexécutaient `saveClochesPayload`, qui appelle `world.serialize`, qui revalide et redérive toute la géométrie J6 native. Les mêmes fonctions sur un carnet ordinaire sans J6 sont rapides ; le modèle Blender lui-même n'explique pas le coût de ces validations sur données sans rendu.

## Contrôle valant preuve

Le test natif isolé `tests/identified-paid-save-performance.test.ts` paie réellement D/L/B/H, crée le vrai propriétaire et utilise le vrai codec et la vraie autorité. Une instrumentation **uniquement dans le processus de test Node**, sans remplacement de valeur retournée, compte les entrées de serialize, restore, validateJ6NativeRecord et deriveJ6NativeGeometry. Aucun chronomètre maximal arbitraire : le budget est un nombre de validations, pas une latence dépendante de la machine. Les octets de l'ancienne sauvegarde, stock, références J6, génération d'ACK et mutations physiques de la paire restent contrôlés.

| Opération | Serialize avant → après | Restore avant → après | Dérivations J6 avant → après |
|---|---:|---:|---:|
| Première admission de l'autorité écrivain | 31 → 16 | 20 → 20 | 51 → 36 |
| Sauvegarde identique | 28 → 13 | 11 → 11 | 39 → 24 |
| Premier vrai pas natif, seule écriture primaire (ancienne paire identique) | 42 → 22 | 26 → 26 | 68 → 48 |
| Sauvegarde identique après rotation | 28 → 13 | 11 → 11 | 39 → 24 |
| Deuxième vrai pas, deux écritures physiques (ancienne paire distincte) | 56 → 31 | 41 → 41 | 97 → 72 |

Le second pas à deux écritures a réellement mis à jour la sauvegarde de secours puis la primaire, acquitté la quatrième génération et restauré les mêmes données natives. Le code avant modification a passé les assertions d’intégrité et d’écriture mais échoué au budget de travail ; le candidat les passe toutes. Sur cette exécution de diagnostic, les temps (non contractuels, charge cloud simultanée) du deuxième pas étaient 43,068 s avant et 37,910 s après. Le contrôle sans J6 garde les nombres de sérialisations/restaurations d'origine (31/20, 28/11, 42/26, 28/11, 56/41), sans aucune dérivation J6.

### Correction

Seulement l'autorité écrivain ordinaire payée capture pour la durée d'une opération synchrone le même témoin exact de graphe natif que les transitions déjà gelées. Aucun résultat de rendu, autorisation, ACK ou qualification de paire mis en cache. Première sérialisation canonique, codec de sauvegarde intégral, options modèles courantes, vérifications propriétaire/claim/époque/génération, relectures physiques et qualification de paire avant/après mutation conservées. Nouvelle revalidation canonique entière après dernière relecture physique, puis constat de graphe et recontrôle structurel avant publication. Aucun témoin retenu à la fin de l'opération. Graphe non pris en charge : chemin ancien avec re-sérialisation complète. Pas de changement d'attribut d'activation, de rendu, de gameplay, de prix ou de sauvegarde.

La régression native de lecture du fournisseur modifiant un fait de géométrie généré mais absent des octets ordinaires était RED (ancien écrivain acceptait le nouveau graphe), désormais GREEN. Une mutation lors d'une vraie relecture physique est également refusée, et le cas non pris en charge conserve les 28 sérialisations anciennes dans le scénario de sauvegarde identique. Les tests de révocation du modèle après la première écriture, état périmé, erreurs d'écriture partielle et temoin exact des propriétés sont conservés sans changement.

Preuves locales : 27 tests préexistants écrivain/témoin natif et 3 nouveaux tests réussis sur le dernier source structurel (30/30, aucun skip/annulation/todo) ; l’ajout de la deuxième écriture dans le premier des trois tests a ensuite réussi 1/1 sur le candidat final. Le même test complet échoue RED sur l’ancien source, seulement au seuil déterministe du nombre de sérialisations.

Aucune mesure FPS smartphone réel n'est déduite des essais Node ni des runners logiciels.

Candidat exact GitHub après correction : c84baa940e14de06910440658d56f60352f15ca4, arbre 94d3ae33c77ebe38dc2b64147e2d9275abf961cc. [A/B navigateur même runner](https://github.com/FabienROSIER/Duskvarn/actions/runs/52997135146) et [recette native LAB complète](https://github.com/FabienROSIER/Duskvarn/actions/runs/52997229646) lancés ; résultats à confirmer.
