# A9 — consolidation des preuves intermédiaires (28 décembre 2026)

**État : en qualification, pas un verdict de publication.** Aucun changement LAB/main ni publication de version. Le code candidat cumulé exact `9044eca0a2e5d31e9fb3c2f408c45409216c7df1` (arbre `1dee026638bde37bd57ab2a599d33f305df51f94`, parent `497bbcee0ed6370c9e26af42189c54534ea8dde4`, src `d13d5dae1ff0f3e9a62f990cb56e80ebc4ae4a1d`, tests `c9a8a8075506c99a5b8c078700cab8f55f149133`) inclut A2 CSS et le delta A9. La différence vérifiée localement depuis A9 `57da5545073377c471e38d29faffc7f22c8fa9a0` est uniquement `src/hud.css`.

## Implémentation
- Quantités natives typées, singulier/pluriel exacts des matériaux; coûts, clé `data-material`, achats, reçus, stocks, paiement, règles des ressources et production inchangés. La commande de son expose initialement son état réel, sans nouvelle persistance.
- Blocages de déplacement visibles et liés à la commande par `aria-describedby`, sans remplacer le garde d'autorité/du modèle/physique. Ligne du plancher séparée du détail technique, état provisoire/absent/prêt et réessai conservés.
- Détails de structure T6 facultatifs, fermés par défaut, attachés à la pose/au véritable propriétaire; ancrages existants, appuis réellement observés, sortie de rampe native, raisons de refus, et aucun second solveur ni nouveau coût.
- Carnets identifiés : façade humaine, détails techniques accessibles, actions explicites de reprise/export/copie/préservation et import intactes. Le diagnostic technique de Pause reste volontairement détaillé.
- Les chemins exceptionnels de chargement/erreur encore libellés « Blender » ne sont pas présentés comme intégralement réécrits. Huit nouveaux cas natifs et un nouveau cas navigateur; vrais tests humains H8 restant distincts.

## Témoins natifs
Le premier essai complet local préliminaire s'est terminé à 2281 cas, 2267 réussis, 14 échecs. Il ne représente pas le candidat final. Les 14 sont traçables : regex du renderer A6 obsolète (1, correction indépendante `ada97c879e12dc14c609d7a8da267fe424a54552`), ports DOM manquants des fixtures casier/déplacement/CHS/scierie (9), trois reçus littéraux singulier/pluriel obsolètes (3), et un témoin statique prix/pictos (1). Tous sont corrigés sans perte de vérifications de propriété, sauvegarde, géométrie ni prix; contrôle ciblé couvrant les 12 fichiers natifs concernés **59/59**, TSC 0. Les 7 anciens cas de la première contribution A9 sont devenus 8; inventaire final 411 fichiers natifs, 786 cas Playwright /245 fichiers. Le gate natif complet final appartient à l'orchestrateur; ne pas déduire son résultat de l'ancien essai.

## Navigateurs réels, preuves vérifiées
- Diagnostic ancien v2 `929726a8db77d9116d9f722460eb349d1e5a52e3`, [run 52305056483](https://github.com/FabienROSIER/Duskvarn/actions/runs/52305056483). Structure7 vert, prix11/12 (ancienne assertion façade du plancher, pas de régression fonctionnelle), alpine5 vert, déplacement6 vert, plans17 en cours à la rédaction. Le diagnostic initial `88dc5319...` avait une profondeur de checkout insuffisante et garde RED, aucune preuve navigateur. Artifact structure 18053853368 SHA-256 `d46ceb4b4e887ed58b3656815f4af3fd16ac578580b658bdff0d737a964b6441`, vérifié. Capture 320×480 rampe `f7bb68d10fa425c58fdbe592fb3ed0e6dc8591386bf4dea1924bef3ee000adcc`, texte appuis/sortie visible, puis commandes fixes. Capture J6 `6ef3d29039039abc24c8af4c29adc1bfdb1c41ad92154cb3e951dee06d0f0bcb`, huit appuis et route/quantités réelles. La preuve précédente ne vérifiait pas intégralement l'aire de la cible; le nouveau test exige intersectionRatio exactement 1, cinq points physiques et 44×44 après scroll volontaire, fermé/ouvert.
- Artifact RED prix 18055970985 SHA-256 `f2fc3a3c9211395f1cc16bd83bd1f9c31a2c6bf9243428e81e3533de73b732d9`, vérifié. Test historique attendait « ancien modèle Blender provisoire » sur façade, reçut « Porteur actif · ancien modèle provisoire », data-visual provisoire. La photographie vraie 320×480 montre ligne naturelle et détail distinct, retry local et déclassement. Correction de test stricte + cible CSS du seul détail modèle `src/atelier.css`, puis les deux anciens scénarios réels requalifiés.
- [Run 52308510318](https://github.com/FabienROSIER/Duskvarn/actions/runs/52308510318) local floor2 **2/2** sur exact `57da...`: vraie panne du GLB, modèle provisoire, activation gratuite, casier natif et réessai, paiement exact, détail replié, ratio 1/cinq points/44px, sauvegarde brute identique lors de consultation du carnet. Artifact 18056670125 SHA-256 `74b569101ba61f14918e520001a23eb9725488c60c33ec7c9a112330a65b37ba`, vérifié.
- [Run 52305850206](https://github.com/FabienROSIER/Duskvarn/actions/runs/52305850206) identifié6 **6/6** sur exact `3327...` (même sources de gestionnaire). 4 titre PC/mobile vrai Goulet, monde indépendant de même graine, copie indépendante; 2 historique préservé / fichier original non-UTF8/BOM. Artefacts 18055856187 SHA-256 `7b330652595a7bed24326bed8db1f7f6d9684af02acb9117ebc133a4067243f9`, 18053464382 SHA-256 `eb0c3e7336291f58b369bf7d323b6070da185581ac0344c4987d2aa1a6fa6f12`, vérifiés. Mobile screenshot `1d9ad0d1b363ac4b46f39ba92672cfa9a6185e6915edfcde9f3d6b482866d2b2`, façade claire « Monde 42 · Goulet noir » puis « Carnet Massif · Goulet noir »; détails secondaires et reprise/action immédiates.
- [Run exact final 52308958464](https://github.com/FabienROSIER/Duskvarn/actions/runs/52308958464), diagnostic `3132a01771638532724a2f696548b7ee59e5810c`, sole parent `9044eca0a2e5d31e9fb3c2f408c45409216c7df1`, 15 cas attendus. **6/6 identifié verts** à ce checkpoint; structure7 et floor2 en cours. Aucun retrait de cas, retries 0, comptage par ancestry/id/project, aucune confusion entre preuve d'interface et expérience subjective humaine.

## Reprise
Vérifier le run final et l'ancien lot plans17, analyser toute nouvelle anomalie à partir des traces réelles avant correction source. Archiver les artefacts finaux, noter le commit final du produit et le bilan natif/browser complet, et distinguer les cas humains H8 et FPS des checks Chromium logiciel. Ne pas fusionner dans main sans l'autorisation explicite du propriétaire.

## Mise à jour après clôture du scoped gate 9044 et complément T9

Le run exact final `52308958464` est **15/15 vert**, quatre jobs SUCCESS. Aucun retry, skip, flaky, erreur ou doublon. Artéfacts originaux tous téléchargés et SHA-256 vérifiés au lieu d'inférer à partir d'un statut :
- structure 7, job 161774391667, artifact 18056136728, `5fb97cf961c47f490f4420dac8bafc75d51578712bc2ed9cb0db1b62569cbf13` ; scénarios anciens réels + ouverture et fermeture facultative, ratio d'intersection 1, cinq points et 44×44 réellement atteignables, prévisualisation native, choix d'ancrage exact, aucun changement de paiement/stock.
- floor 2, job 161774391640, artifact 18053864658, `0fe1709ee9e20725749a79b2b8c2a3753f1303ae13919ce513e3cfcd437f94c7` ; réel 320×480 et 844×390, état provisoire, détail exact 44px, octets bruts stables, reçu et réessai.
- titre 4, job 161774391379, artifact 18056381046, `27a1b04852a4d18e73a40325eff8db255e1cd264892d92f1e9991d91d68a0a9d`.
- historique 2, job 161774391619, artifact 18056381134, `aed5209aa8adf750a66baf0c845d80fdf610698f2c5c60dfa30c76f3df9dfc15`.
Vérification des rapports : identifiant de spec, chemin complet/ancestry, project, résultat unique retry 0 et attendu.

Ancienne matrice v2 52305056483 **46/47**, seul RED prix=état visuel attendu obsolète, résolu par floor 2/2 ci-dessus. Plans17 strict artifact 18055257542 `8d1999f169e9b42f850b5c7ebefbcfa2cb968bdfd98ccb2c912b7d3b7f704fd6`, moves6 18054288276 `2e8da4be877284d61b2159907dce8b112b0686dcbd87e3f5c7c5da2afd506d8b`, alpine5 18054198446 `2a121b9d5cd60e13635ff8e1505d51dafe94aaef5339e90c250475d17c9be856`; les fichiers originaux ont été téléchargés, SHA et identités uniques contrôlés. Ne pas qualifier l'ancien workflow global de vert.

### Complément T9 exceptionnel après le scoped gate

Le responsable a demandé d'appliquer strictement « Pas de Blender/révision en gameplay ordinaire », y compris les refus/chargements rares. Nouveau delta **b87699c30e7098a1007149e2c37e9ec987701777**, sole 9044, arbre `aa7257f50667941eab0f4f8855f78dd6b983f4ad`, src `b145799233728cd31c2fb9c700529fd78e5b95d5`, tests `c114ae553f9a6bd8bbc448790b22e9302f1ba707`, branche `dot/a9-t9-visible-copy-28dec`. 
- Messages effectivement affichés : canot suspendu, câble et contrepoids, appuis/chargement J2/J3, attente exacte de pose/déplacement de la scierie/casier/établi, refuge, J6 et refus de rendu alpin. Les états et gardes restent identiques; la Pause et les détails conservent les informations techniques.
- Comparateurs optionnels : « Aperçus en studio des modèles 3D · pas un ouvrage posé ni une preuve de disponibilité. » (même studio et même limite probatoire). Aucun nom d'asset, modèle, logs, statut développeur, seuil ou paiement modifié.
- Le **chemin historique de production**, distinct du gestionnaire identifié candidat, affichait encore ID/révision dans une ligne et le retour d'import. La ligne présente maintenant l'état réellement qualifié (prêt à reprendre, reprise indisponible, à préserver, suite au Massif); ID/révision exacts dans un détail fermé, 44px; mêmes actions Importer/Reprendre/Exporter, mêmes lecteurs et conditions. L'import annonce le succès réel sans jargon, l'ID reste dans le détail.
- Cas de **confirmation de copie identifiée** : ancien texte de confirmation reprenait le label technique brut. Maintenant confirmation par titre naturel du carnet et détail exact de la source dans un repli dédié consultable, fermé initialement, 44px; token/réservation de copie et source exacte inchangés. Aucun masque ni activation arbitraire.
- 4 nouveaux cas natifs RED→GREEN, contrôle concerné 17/17 après conservation du caractère studio de l'ancien test, TSC0. Inventaire exact 412 fichiers natifs (+1 et +4 cas, attendu 2286 avant autres deltas), 786 tests Playwright /245 fichiers inchangés.
- Qualification réelle ciblée **15 cas** [52312425508](https://github.com/FabienROSIER/Duskvarn/actions/runs/52312425508), diagnostic `dd934a5b6a22ea43bf4c74a782c4fb36442dc687` sole b87699 : 2 legacy reprise/import, 7 chargements/refus canot/refuge/contrepoids, 5 comparateurs, 1 copie identifiée réelle avec contrôle du repli, source technique et octets. En cours à cette mise à jour. A3 travaille en parallèle les autres anomalies, hors de cette qualification.

Ne pas extrapoler le verdict strict des sources 9044 sur ce nouveau delta ni déclarer publication avant les nouvelles preuves et l'intégration cumulative.

## Clôture de la qualification ciblée T9 et raccord du candidat final

Le diagnostic `dd934a5b6a22ea43bf4c74a782c4fb36442dc687` sole `b87699c30e7098a1007149e2c37e9ec987701777`, [run 52312425508](https://github.com/FabienROSIER/Duskvarn/actions/runs/52312425508), est **15/15 vert** (quatre jobs SUCCESS). Les quatre fichiers ZIP d'origine ont été matérialisés et leur SHA-256 vérifié; pour chaque rapport JSON, 1 seul résultat attendu/passé par cas, retry0, 0 flaky/skip/unexpected/erreur, inventaire par fichier/ancestry/spec ID/projet, aucune répétition comptée comme succès.

| Cas réels | Job | Artifact | SHA-256 vérifié |
|---|---|---|---|
| 7 chargement/refus : canot3/refuge3/contrepoids1 | 161786087636 | 18057406769 | `8edbf5fb1382346eadb2552aba574bd2cb318ff6759f05e763ababb4313267a1` |
| 2 carnets historiques reprise/import | 161786088016 | 18056833619 | `f84fbe3c38d651be24a17ee38b6789ecda4f70314ddedd97cf78a88db67276e7` |
| 1 copie identifiée avec vraie réservation et source secondaire | 161786087983 | 18058115656 | `8b52bdcf19d61614f8455f3a4c2f0713b73b34127ea1f180f0d778e8c176f238` |
| 5 comparateurs Mur paysage, Établi 320/844, Potager/Scierie 320/844 | 161786088360 | 18057217144 | `d820190674c53345e8d70ee38de9a29f3a24c2225476bd2b5870343de1ed9b9e` |

Les conditions de vraie disponibilité, lecture, transaction/réessai, source, stock, octets et comparateurs restent présentes dans les tests. Le détail historique 320×480 et le détail de confirmation de copie passent intersectionRatio exactement 1, cinq points physiques et cible 44×44, ouverts/fermés, en vraie interface. La copie conserve token, identité de source accessible et originale inchangée; l'import historique conserve le pair original et le slot ordinaire. Il n'y a pas de claim de validation humaine H8 ni de FPS smartphone.

Le candidat cumulatif final fourni par l'orchestrateur est `cb105852e01b857f2316513d30a54222e3476c80`, arbre `3109ae447212c83a13304411e998f5130538f242`, parent unique `11ce6f725d1e889bb8810b223aa1882ad3347bae`, src `9b2e867490bc0ade0b4c670320f9593e2297b512`, tests `c7f4247a530d2cabe081186a821b767386c5b1d6`. Vérification cloud git : diff depuis b87699 exactement `src/atelier.css` (ajout 2px de scroll-margin aux boutons Camp pour dégager l'arête fractionnaire ; règle du détail modèle 44px conservée mot pour mot) et `tests/ui-pictos.spec.ts` (vrais quatre bâtiments payés serial=4, ancien serial=0 reste refusé, stocks finaux/positions identiques, débit II réellement 22,5 s et confirmation native une fois). Aucune perte du delta de texte/détails A9. L'orchestrateur a attesté build des deux variantes et inventaire standard 786/245; il mène les suites cumulatives natives et navigateur.

Qualification non-default finale préparée sur cb105, diagnostic `77b7d3c82e54e8e0122c8cd17ab254ba173031c9`, branche `dot/final-cb105-identified-smoke-28dec`, 7 cas attendus (4 titre, dont une seule copie enrichie combinant les deux preuves, 2 historique, 1 véritable voyage WebGL A0 Massif→Dent→Goulet avec trois CAS/compte d'écritures exact et lease conservée). Les 8 fichiers de diagnostic sont gardés par leur hash exact, source/tests et parent par hash exact. Aucun duplicata de suite standard générale. Run en attente de registration à cet instant.

## Final cb105 — qualification non-default clôturée

[Run 52314046710](https://github.com/FabienROSIER/Duskvarn/actions/runs/52314046710) **7/7 vert**, trois jobs SUCCESS, branche diagnostic `dot/final-cb105-identified-smoke-28dec`, commit `77b7d3c82e54e8e0122c8cd17ab254ba173031c9`, sole parent produit `cb105852e01b857f2316513d30a54222e3476c80`. Guards exacts src/tests, parent et hashes des 8 fichiers diagnostics. Production identifiée spéciale pour titre/historique ; scénario A0 réel en mode diagnostic Vite alpine-lab, fixture/config byte-identiques à la preuve historique. Aucun test standard dupliqué.

Rapports et archives d'origine téléchargés, SHA-256 et inventaire entièrement vérifiés :

| Cas | Job | Artifact | SHA-256 |
|---|---|---|---|
| Titre 4 (vrai Goulet PC/mobile, même graine aventures distinctes, copie identifiée une seule fois avec détail source) | 161791594399 | 18058356780 | `e3575d4bb7eeab733682d25ecf9ba62a68ca07f11ccc664e180e4f1e59f8fbd7` |
| Historique 2 (Dent/Massif distincts, capture/export exacts et archive originale non-UTF8/BOM) | 161791593870 | 18058346596 | `18a8f1b32fbd75ba7299e455091f85dc41545bb61368583f136e3bb7e1c46dd3` |
| Voyage WebGL Massif→Dent→Goulet réel | 161791594461 | 18058626015 | `54561a60546aad1894d83e7beea9ed6109d358499f7beb3332630a536945bffe` |

Résultats JSON 4+2+1, tous uniques par chemin/suite/spec/projet, une exécution passée retry0 par cas, aucun skip/flaky/unexpected/error. Le reportage brut du voyage confirme publications réelles après les 3 CAS :
- `dock-massif`, frame `massif`, révision 2, à terre, 12 appels WebGL / 12 drawCalls ;
- `dock-dent`, frame `dent`, révision 3, à terre, 8 appels / 8 drawCalls ;
- `return-goulet`, frame `goulet`, révision 4, à terre, 16 appels / 16 drawCalls.

Le test vérifie le même lease et identité d'aventure, nouveau propriétaire courant, ancien propriétaire réellement révoqué, 3 écritures Massif seulement, zéro écriture Dent, source Dent originale encore identique, paire cible actuelle, reprise ordinaire native, et aucun verrou restant après clôture. Ce sont des nombres de drawCalls, **pas une mesure FPS**. Le bilan complet standard/natif reste à compiler par l'orchestrateur sur le commit exact cb105 ; ceci ferme les preuves ciblées A9/T9 et non-default demandées sans allégation d'une publication.
