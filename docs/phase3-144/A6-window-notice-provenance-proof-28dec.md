# Fenêtre I 320×480 — avis de modèle obsolète après réessai A6

**Cause et correction ciblée vérifiées.** Produit `496ab7382c1e09392bfcec29f6e89587559a8d77`, sole `cb105852e01b857f2316513d30a54222e3476c80`, arbre `38a5e8452f166974eb079bdc518aa4fbff8e66d6`, src `d1306b01e4ac18a8431774d7b4e288f8aa873b25`, tests `4311e98da75bcbfec0e5045cb027c7eb7ed08693`.

## Signal initial
Run standard 9044 `52309120382`, shard4 job `161775448440`. Ancien rouge **deux tentatives** de l'original `construction-window-wall-browser.spec.ts` à 320×480 : avis « Mur à fenêtre I : modèle indisponible · réessaie depuis Pause. » à la première vraie prévision valide. Les deux autres viewports 844×390/1280×720 passent. L'ancien rapport rouge est conservé : artifact `18059235502`, SHA-256 `93d0ce66b924ce9d6bf98b4427245d9849c471c63e7c70e3c74371dfdafcb873`, téléchargé et vérifié. Les deux traces raw `resources/788527d67917ae7071d7fcce55232189f35c3f29.zip` et `resources/080970edc04b1c3a51d3bbc37f178f9577b0b187.zip` attestent :
- première requête `mur-fenetre-i-B2NJJPmh.glb` abort volontaire (status -1) ; même asset réellement retenté `?retry=2` status 200, réception 11.431 ms et 52.152 ms respectivement ;
- assertions réelles `data-fenetre=blender`, `data-fenetre-preview=blender`, `#build-placement-status[data-valid=true]` passent, avant l'observation de l'ancien avis ;
- refus initial vérifie sac et bâtiments identiques. L'assertion rouge précède le geste de paiement et la pose. Pas de panne persistante du transport ni preuve d'un modèle inventé.

## Cause
A6 `applyBuild` précontrôle d'assistance avant la voie libre. Lorsque l'inspection native a réussi mais le modèle fenêtre est indisponible, cette voie appelle `feedback(buildModelMessage(...),false)` sans la provenance `fenetre-model` ; voie libre historique fournit `false,false,'fenetre-model'`. Or `hud` utilise strictement `obsoleteWindowModelNotice` qui exige source exacte + ton warn + texte exact + vraie prévision native prête. Le modèle récupérait normalement ; seul le champ provenance manquait.

## Correctif
Un seul hunk `src/main.ts` précontrôle A6. Garde initiale, vérification du ticket et rendu, priorités stale/refus physique/attente modèle/aperçu exact, exits avant paiement inchangés. Pour la branche *vrai refus de modèle* seulement, fenêtre reçoit source `fenetre-model`. Autre objet, pose physique refusée, ancrage périmé, modèle prêt mais rendu absent : pas de tag. La logique `obsoleteWindowModelNotice` et la fenêtre temporelle d'avis restent inchangées. Aucun modèle, asset, coût, règle physique ni sauvegarde modifiés.

Test natif nouveau dans `tests/construction-window-wall-visual.test.ts`: extraction et exécution du vrai `applyBuild`; inspection native réelle sur monde payant, ports UI/rendu explicitement isolés, refus avant tout paiement, serrure de provenance. Rouge d'abord sur champ manquant, vert après correction. Contrôles tag correct pour indisponible/chargement A6 avec et sans ticket et voie libre ; pas de purge pour preview invalide ni message non pertinent, stale, collision native, autre objet ou attente de rendu. Octets natifs identiques. TSC 0, **36/36** natifs ciblés (fenêtre, A6 rendu/assistance, déplacement casier/scierie et CHS, anciennes gardes). Un nouveau cas natif, aucun ajout/suppression de cas navigateur.

## Preuve navigateur exacte
[Run 52316872314](https://github.com/FabienROSIER/Duskvarn/actions/runs/52316872314), job161801258271, diagnostic `db8b6fa6419f9d516d65b8aca0cbcd0c7537f99d` sole produit `496ab7382c1e09392bfcec29f6e89587559a8d77`, guards exacts src/tests et test browser original inchangé blob `4a457c1ca788059b987ea696b837ed19a8716a02`. **3/3 SUCCESS**, 320×480, 844×390, 1280×720, original refus→réessai→pose/démontage/refund, aucune relaxation et retry0. Raw artifact18058453849 SHA-256 `aba1fa28482a1a68e765092cf808ec8b4517255d4dfce103eb5e439dfef6a1a5` téléchargé et verifies; rapports JSON 3 identités uniques fichier/ancestry/spec ID/project, une seule exécution passée chacun, zéro unexpected/skip/flaky/error. Capture réelle 320×480 SHA-256 `ee755e2fcb3dc2c31406c9f9f8fca5d4fb5615b63cf213b356a213394b7d8e02`: vrai aperçu vert, prix `4 bois · 1 fibre · Pose possible`, commandes accessibles, ancien refus absent.

Le lot d'origine A6 pourra recevoir ce hunk par l'orchestrateur. Aucun push LAB/main ni publication réalisé ici.

## Propagation contrôlée par l'orchestrateur

Comparaison git vérifiée en lecture seule dans le clone cloud :

- A6 `54c992479f3e69cc9304f6c5099f13c7d3eb44a2`, arbre `31d4632966fbea9e2198858dce915d02cc02da0f`, sole `e6797d5e49fdc23ef8e49d8998f59fc8d88d24d5`. Diff de l'ancien A6 `8f9b042c9e0d731afad40edc8be22b32e26faffe` : uniquement même hunk exact `src/main.ts` (blob `b349de1043a359738d760be98196e5234097b971`) et nouveau test.
- A7 `6e1cb8eeeb35e858a0c3fa33fa37d8a476d0382c`, arbre `0cb16e4e157fa03922ee527e79ac2a61e253ba4c`, sole A6 précédent. Diff de l'ancien A7 `11ce6f725d1e889bb8810b223aa1882ad3347bae` : uniquement même hunk exact `src/main.ts` (blob `461eb95a30fbc7eb113905e460d3aeba53d6dca7`) et nouveau test.
- A9 final `22ab1009c075d8a058127e79cb321e0e0e288c18`, arbre `38a5e8452f166974eb079bdc518aa4fbff8e66d6` strictement identique au candidat testé `496ab7382c1e09392bfcec29f6e89587559a8d77`, sole A7 corrigé précédent. Diff de cb105 : seulement même hunk exact (blob `80caade36b9618de6d97435083c1e664c4d0e49d`) et nouveau test.

Blob exact du test natif `776ad3bf6c39ca54e3b973269e2976c3a27c6c07` sur A6, A7 et A9. Deux copies de travail amont séparées, exécution native réelle `construction-window-wall-visual.test.ts`, `a6-construction-presentation.test.ts`, `a6-construction-quote.test.ts` : **15/15 sur A6 exact** et **15/15 sur A7 exact**. Aucun autre test supprimé ni garde altéré. Pas de rerun navigateur identifié distinct : la modification ne change ni données ni autorité de l'aventure identifiée et concerne uniquement l'avis d'un refus ordinaire de construction.
