# J6 C — fixed42 ensemble natif complet, trois ensembles encore distincts

Noyau C `84ddbb32919d241eccbe41f8c3045fbec1632405`, harnais corrigé chunk0 `49f40bfc1d28bdc9272a871b5541c72c6e0c2450`, calibration distincte `42aca41a932dd797c551b9738b2f9dbbc6af2812`, précédent checkpoint `bc291eeb7413f6e5122f9d8c5831b052da208ab5`. A/B et oracle inchangés, aucune nouvelle géométrie ni garde. **Un ensemble complet sur quatre** : fixed seed42 uniquement. Seed233 fixed chunk85 reste calibration partielle distincte; pas de donnée toe C complète. Pas de claim global.

## Preuve exacte

163/163 reçus individuels vérifiés par agrégateur (chunk0, archives 1–8/9–40/41–72/73–104/105–136/137–162). Tous préservés lossless en archives déterministes avec chaque nom, raw SHA, SHA payload, compte/temps dans summary à côté. [Résumé complet](proofs/j6-foundation-c-native-24dec/fixed-42-complete-summary.json), [agrégat complet compressé](proofs/j6-foundation-c-native-24dec/fixed-42-complete.json.gz) 226575 octets SHA256 `a99ceb295887a7e512c7ab664af36f8959a725c69cc99857f46c266dd34dd62b`, décompressé 1753778 octets SHA `bbd286fba5cf2148acf4e034d2cb4f6630a2d166139d6c65bbcd0c8929047715`. Inclut 163 hashes payload, chaque pose acceptée/certificat, comparaisons exactes par identité aux JSON A/B/baseline de référence vérifiés par SHA. Dernier lot [137–162](proofs/j6-foundation-c-native-24dec/fixed-42-137-162-summary.json) archive 75476 octets SHA8b877a9a7749ac9c0576015d035aba1b9a266154b1682b6324e508b19c9c9309, données originelles. Aucun timeout / receipt invalide après correctif preflight. CPU0, nice10, timeout120 par tranche, lots séquentiels max32/5min. 

## Résultat complet fixed42

20 808/20 808 poses exactes, **2086 admises (10.025%)**, 18 315 plan refus, 406 réserve protection, 1 refus trajectoire X par vrai contact deck-slab. 420.834374 s inner cumulé des chunks (outer cumulé environ 534 s, calcul des temps observés par lots). Toutes les acceptations ont certificat 637 probes, 24+24 portails réellement franchis, center routes, marge≥2.782, visual plan ok, sol/serialize inchangé. Meilleure (9,5,225°) G2.8966492234 clair2.9187642475 (marge .1867642475); plus faible (-6,-10,180°) G2.9895986203 clair2.7862149141 (marge .0542149141 sur2.732, seulement .0042149141 au-dessus de la cible2.782). Ce minimum valide la règle d'étude échantillonnée; petite réserve au-dessus de cible à ne pas extrapoler en preuve animation. Modules86–105 par ouvrage, pas prix. 

| Référence même graine | Admis référence | Commun C | Nouveau C | Référence perdue |
|---|---:|---:|---:|---:|
| Uwide baseline |88|88|1998|0|
| A fixed |552|552|1534|0|
| B toe (autre G explicite) |1052|493|1593|559|

Aucune perte des A fixed existantes dans cette graine par adoption de la vraie garde C; B est autre mode G conservé, pas un remplacement forcé. Aucun de ces résultats n'est un taux joueur ni autre graine. Causes précises: appui dalle intervalle vide5404, longueur indisponible3926; terrain palier111 vraie pénétration; approche basse7082 écart portail; appui palier longueur indispo1297, intervalle vide494; réserve protection406; volée haute/appui longueur indispo1; trajet X contact deck-slab1. Enlève la garde blanket+.04 mais ne supprime collisions ni géométrie; cert C réel fait ce vrai refus contact. Assises et joints modélisation visuelle, outils et hors axe restent non qualifiés. Aucun art, runtime, économie/menus/sauvegarde/PR/production. 

