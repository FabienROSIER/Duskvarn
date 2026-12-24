# J4 débit couvert reparent — 7/7 auvent, chronométrages réels

Source LAB exacte `dd600d623d1f87c758911884b35893ca7fc10836`, arbre
`6e1b5f48fcd49655f6576438d3e28066388766ea`, parent b0e475ff.
[Provenance/contrat et qualification CPU/lecteur](CONSTRUCTION_J4_REPARENT_129_24DEC.md).
949/949 natifs, 60/60 gardes CI, type/build OK, 604 identités listées,
196 fichiers, 601 historiques +3 nouveaux conservés. Pas de
changement source pendant les tests, pas de publication ni lot .128.

## Trois nouveaux cas J4 — vrai temps

Chromium cloud, 1 worker, 0 retry, trace on, source exacte. Le
mode chronométrage ne simule ni ne modifie l'horloge ou la position
après boot; mesure le vrai geste de collecte disponible, sauvegarde
explicitement, contrôle le stock et le lot avant et après. Le scénario
transport coupe réellement le GLB puis retry distinct sans débit
prématuré.

| Cas | Résultat | Durée contractuelle simulation | Temps simulation sauvegardé | Temps réel jusqu'au vrai geste |
|---|---|---:|---:|---:|
| Transport du GLB interrompu, ancien stock puis vrai retry | GREEN 14.410s | I40,5s annoncés | — | — |
| Scierie II alignée sous auvent | GREEN 81.965s | 20.25s | 21.45s | 49.29s |
| Scierie II extérieure historique | GREEN 81.337s | 22.5s | 23.85s | 50.05s |

**3/3 GREEN**, durée totale184.834s (3.1m).
[Journal original](proofs/j4-reparent-129-24dec/j4-reparent-129-critical.log);
[40,5 s annoncés](proofs/j4-reparent-129-24dec/debit-40-5.png),
[lot II couvert arrivé à maturité](proofs/j4-reparent-129-24dec/debit-mur-couvert.png),
[lot II extérieur arrivé à maturité](proofs/j4-reparent-129-24dec/debit-mur-exterieur.png).
Les deux durées de simulation observées incluent la marge normale
du geste réellement disponible puis de la sauvegarde vérifiée.
Le facteur −10% est une règle de durée du **lot simulé**, pas un gain
mesuré de temps réel sur cette machine; le temps réel dépend du
rendu/cloud et de la charge. Aucun extrapolation téléphone physique,
ni gain matière, ni mesure de performance démontrée. Chaque lot
prélève 3 bois, produit 3 planches une seule fois. Les assertions
vérifient au démarrage le reste exact20.25/22.5, à maturité la même
date de lot, marker correct, reste0 et aucun stock supplémentaire
avant le geste, puis +3 et suppression du lot.

## Quatre historiques auvent — même source

| Cas | Résultat |
|---|---|
| Tactile844, auvent d'abord, ancrage natif et vraie scierie active | GREEN27.4s |
| Tactile844, scierie d'abord, auvent ancré, passage et débit actif | GREEN45.6s |
| GLB première construction refusé : pas de dépense, retry distinct | GREEN18.4s |
| Auvent déjà possédé, pieds jamais invisibles, timeout et reprise carnet | GREEN6.2s |

**4/4 GREEN**, total1.8m, [journal](proofs/j4-reparent-129-24dec/j4-reparent-129-historical.log).
Les deux ordres gardent pose/stock/socket/joystick véritables et
annonce40,5s verrouillée. Les tests de panne historiques conservent
leurs horloges de transport déjà prévues; ils ne sont pas les
chronomètres de durée native ci-dessus.
[Auvent puis scierie](proofs/j4-reparent-129-24dec/pose-auvent-auvent.png),
[débit auvent d'abord](proofs/j4-reparent-129-24dec/debit-sous-auvent-auvent.png),
[scierie puis auvent](proofs/j4-reparent-129-24dec/pose-auvent-scierie.png),
[débit scierie d'abord](proofs/j4-reparent-129-24dec/debit-sous-auvent-scierie.png),
[vue latérale vraie](proofs/j4-reparent-129-24dec/debit-sous-auvent-vue-laterale.png).

## Carnet exact précédent et preuves

Le [journal du lecteur b0e exact](proofs/j4-reparent-129-24dec/j4-reparent-129-reader.log)
confirme les 12 contrôles (v6–v9, avec/sans auvent, J2/J3 mixte,
100 payés + voile101, old/new unmarked stable, marked old refuses,
forgeries rejetées, collecte rend l'ancien format lisible).
[Rapports compacts exacts](proofs/j4-reparent-129-24dec/report-summary.json)
sans chemins privés, durées, annotations et statuts/retries extraits des
deux reporters JSON; 7 ZIP de traces vérifiés intègres et SHA256
conservés. Traces volumineuses brutes conservées localement.

**Verdict : 7/7 auvent/J4 ciblés, sur source combinée exacte.**
Ne vaut pas recette cumulative 604/604, qui reste à faire, ni
autorisation de publication. Aucun changement de .128, main ou PR124.
