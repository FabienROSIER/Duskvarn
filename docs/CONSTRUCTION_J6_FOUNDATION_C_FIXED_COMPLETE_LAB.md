# J6 C — fixed233 complet et bilan fixed 42/233 (LAB)

Parent checkpoint `24100deda5f1906a6e43739b6ca0a8f5fa46d227`, noyau C `84ddbb32919d241eccbe41f8c3045fbec1632405` inchangé, fixed42 complet `0d15660f9abb38511c8f61838da373c17d41cea2`. **Deux ensembles sur quatre**, mode G centre (fixed) sur graines42 et233. Modes G seuil (toe) C pas encore scannés dans ce commit; ne pas inférer leur résultat. 

## Preuves

Fixed233 : 163/163 receipts vérifiés, pose indexes 0…20807 uniques, calibration85 réelle préexistante réutilisée par harnais (hash égal, aucune duplication). Archives lossless 0–31/32–63/64–95 (incl calibration85)/96–127/128–159/160–162 et leurs manifestes individuels. [Agrégat complet gzip](proofs/j6-foundation-c-native-24dec/fixed-233-complete.json.gz) 209942 bytes SHA `df78eab4895a70d296047ed54f03c016303bbf0686f67a64843d2e6cbe033f81`; raw 1639111 octets SHA `8ec8c3fd243268400153b228f0ba3d66016f9ed44cde67e1c2c3d69cbc67e483`; [résumé complet](proofs/j6-foundation-c-native-24dec/fixed-233-complete-summary.json) y compris 163 hashes payload, comparaisons exacte identité et sensibilité. Last batch [160–162](proofs/j6-foundation-c-native-24dec/fixed-233-160-162-summary.json). No timeout/invalid receipts après préflight corrigé. CPU0 seul, nice10, timeout120, batches max32/5m. Fixed42 inner420.834374s, somme des outer batches réellement relevée524.995s (hors upload/agrégation). Fixed233 inner359.391289s, somme outer des lots+calibration446.312s. 

## Résultats exacts

|Graine fixed C|Poses|Acceptées|Plan refus|Réserve refus|Trajet refus|
|---|---:|---:|---:|---:|---:|
|42|20808|2086|18315|406|1|
|233|20808|1949|18415|444|0|
|Ensemble fixed uniquement|41616|**4035 (9.6958%)**|36730|850|1|

Toutes 4035 acceptations : 637 probes, 24+24 vrais portails, centered route, target2.782 et certificat visuel plan, terrain/état world inchangés. G fixe et appuis modulaires; seule règle blanket+.04 remplacée par t<volume réel et 2.782 certificats stricts, aucunetolérance baissée. Comparaison identités exactes dans ce mode :
|Référence|42 référence/commun|233 référence/commun|Total C nouvelles|Total référence perdue|
|---|---:|---:|---:|---:|
| Uwide baseline |88/88|103/103|3844|0|
| A fixed |552/552|581/581|2902|0|
| B toe (autre G explicite) |1052/493|1074/536|3006|1097|

**C fixed préserve toutes les 1133 poses A et les 191 wide d'origine.** B autre mode G n'est pas remplacé automatiquement; C toe futur scan distinct. Fixed233 causes refus: appui dalle intervalle vide5961, longueur indispo3437; appui palier intervalle vide547, longueur indispo1426; vraie terrain palier pénétration117; approche basse écart portail6927; réserve protection444. 

|Graine|Meilleure pose/clair|Plus faible admise/clair|Marge min au-dessus 2.732|
|---|---|---|---:|
|42|(9,5,225°) 2.9187642475|(-6,-10,180°) 2.7862149141|.0542149141m|
|233|(-5,-3,45°) 2.9184948125|(-12,0,225°) 2.7820226269|.0500226269m|

Le pire233 n'a que **0.0000226269m** au-dessus de 2.782 (0.0226mm) dans le calcul échantillonné. Ne pas interpréter comme marge supplémentaire robuste; ce n'est pas un clair garanti entre probes ou animation.

## Sensibilité descriptive (pas nouvelle acceptation ni reclassification)

| Minimum de clair observé | 42 |233 | Total fixed |
|---|---:|---:|---:|
|≥2.782 (critère actuel)|2086|1949|4035|
|≥2.792 (+1cm)|2084|1948|4032|
|≥2.802 (+2cm)|2081|1946|4027|

Calcul sur les certificats déjà admis, aucun nouveau scan, aucune modification du critère. Références et hypothèses distinctes. La preuve géométrique C fixed est positive sur deux graines, pas preuve du plaisir, animation pieds/rails/attaque, model authoring, économie ou jeu réel, pas de GO art/runtime. Suite explicitement toe42/233. Aucun source/terrain/rayon/cap/uprade/save/PR/production modifié. 

