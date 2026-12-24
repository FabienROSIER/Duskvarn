# J6 fondations B — scan natif datum portail bas (LAB)

Parent preuve A `f7c2aa42cdfaf216a50992e6819dfa5d9af41c25` arbre `f6c0fb7415b7b536cdac1b0c9a722169beb502b9` (1133/41616). Calcul A/B source exacte `46177b436ce8917a59c96085b260210b5d3bf831` arbre `46e6fc514ca86e5650e446031608aa1c1d46cb67` descendant oracle Uwide `d6ab108d3abd93393edc5456490920a07c4b8e44` (191/41616). Aucun changement de source analytique ni scanner depuis A, seul test de rejeu B et documents. **2/2 fixtures natives A/B** (8 poses meilleures/pires réellement rejouées, monde intact), 0 échec/skip. `node --experimental-strip-types scripts/qa/j6-foundation-ab-native-scan.ts --toe`; `node --experimental-strip-types --test tests/construction-foundation-ab-native.test.ts`.

## Preuve et méthode

[Résumé B](proofs/j6-foundation-ab-native-24dec/toe-summary.json), [données complètes compressées lossless](proofs/j6-foundation-ab-native-24dec/toe.json.gz) 219389 octets SHA256 `25f959648fa56addd6384f95b3b3b8ed00596c156dac90f14071b72269489b2d`; décompressé 1603883 octets SHA256 `1c71249bb15234b8019e1204306bcfa2644b8d9d9f643426a133ec96e1e191ad` vérifié. Même grille finie 41616 (20808/graine), mêmes gardes blanket+.04, terrain sec et vrai, protection, pads, rayon.29, 2.732 et cible2.782, même géométrie wide et catalogue. **Seul G** est pris à la vraie entrée basse locale(-1.37,-2.22), sans optimisation ni fallback, ±.027 préservé. Aucun déplacement administré du monde, serialize égale, vraies trajectoires dans module pur. 637 probes, 24+24 ordonnés, gardes .177/.28, X centré réel, marge visuelle du plan analytique, vrai clair mesuré rez/approche. Diagnostic premier refus terrain, même grille de sample, distingue pénétration, sec, conservative +.04; pas de preuve de ce qui aurait suivi un refus anticipé.

| Graine | Poses | Acceptées | Plan refus | Réserve refus | Trajet/clair/visuel refus |
|---|---:|---:|---:|---:|---:|
|42|20808|1052 (5.0557%)|19350|406|0|
|233|20808|1074 (5.1615%)|19379|355|0|
|Total|41616|2126 (5.1086%)|38729|761|0|

Causes exactes 42/233: terrain sous dalle12928/13007; terrain palier4064/3890; appui dalle intervalle vide1270/1402; appui dalle longueur indisponible966/897; appui palier intervalle vide3/9; appui palier longueur indisponible13/86; approche basse96/86; réserve sèche/protection406/355; volée haute/appui10/2. Détail du premier point de terrain : conservative+.04 **16986/16883** (dont dalle/palier/volée selon cause), vraie pénétration volume16/16, écart portail96/86, autres raisons appui/protection inchangées. Aucune sec/refus trajet/clair/visuel après plan+réserve dans ces résultats. Durée réelle wall167.287357s (83.955378 /83.056411s). 

| Graine | Pose | Datum G | Clair min | Marge au-dessus 2.732 | Modules |
|---|---|---:|---:|---:|---:|
|42 meilleur|(-20,6),135°|3.1453438490|2.9190341258|.1870341258|96|
|42 pire|(6,24),135°|3.1135468996|2.8728100408|.1408100408|93|
|233 meilleur|(-21,17),270°|3.6064231133|2.9183890217|.1863890217|96|
|233 pire|(5,25),90°|3.0988802716|2.8733279940|.1413279940|93|

2126/2126 vrais trajets 637 probes 24+24 et garde, encore 88–102 modules (base/coiffe incluses), longueur max parmi poses3.25 (catalogue au cap), pas de coût gameplay spécifié. 

Comparaison exacte des poses par identités JSON :
| Graine | A | B | A∩B | B uniquement | A uniquement | Baseline Uwide∩B |
|---|---:|---:|---:|---:|---:|---:|
|42|552|1052|438|614|114|74/88|
|233|581|1074|489|585|92|88/103|
|Total|1133|2126|927|1199|206|162/191|

B donne 5.1086% d'admission contre A2.7225% et baseline.4590%, soit ×1.876 A / ×11.13 baseline; cependant **206 poses A perdues** dont 29 baseline, jamais effacer ces choix. Union théorique A∪B2332 poses, pas une règle automatique de jeu: chaque variante est un contrat fixe et l'entrée détermine G, pas une optimisation dissimulée. Modules B ont des limites réelles : 2672 appuis dalle intervalle vide (relief local >.07), 1863 longueur indisponible et quelques appuis palier; ne pas inventer longueur/tolérance ou hauteur. 

**Verdict numérique B positif sur deux graines, mais trade-off de modes et coût d'assemblage, pas GO art/jeu.** La garde conservative+.04 reste la cause dominante. Étape C éventuelle uniquement sur décision orchestrateur : remplacer garde par vraie non-pénétration/real passage et vraie cible de clair≥2.782 conservée, aucune modification d'anciennes mesures ou de terrain/rayon/embed. Aucun runtime, GLB/Blender, UI, sauvegarde, prix, PR/production. 

