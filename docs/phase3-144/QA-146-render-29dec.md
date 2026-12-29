# .146 — correction du coût de la finition graphique

Base publique préservée : 0.1.145 `850ff00025255c5277c0992d8e17979f33804e9d`.
Base .146 : `f3f24cd920fae2725cb348cd51183b40e08f681c`.

Le run [52478446184](https://github.com/FabienROSIER/Duskvarn/actions/runs/52478446184) a refusé la production : 2290/2290 moteur, groupe navigateur 5 : 164/168, quatre dépassements de délai reproduits à la relance ; les quatre autres groupes annulés. Le même groupe en 0.1.145 réussissait 168/168 en 32.1 minutes (contre 1.2 h en .146). Aucun contournement de la recette.

## Expérience causale

[Run 52515076782](https://github.com/FabienROSIER/Duskvarn/actions/runs/52515076782) : six variantes, mêmes quatre tests, un worker, mêmes délais 120/64/50/50 s, aucun retry, checkout exact de référence. Les variantes sont indépendantes ; les temps sont ceux de runners CI, pas une mesure de FPS sur smartphone ni un comparatif sur un seul matériel.

| Variante | Ancrage 1280 | Foyer pluie | Foyer refus | Abri refus |
|---|---:|---:|---:|---:|
| .145 originale | OK 84 s | OK 51.1 s | OK 35.8 s | OK 41.7 s |
| .146 originale | échec | échec | échec | échec |
| Sans flou bloom | échec | échec | échec | échec |
| Sans ombres | échec | échec | échec | échec |
| Sans MSAA ET sans ombres | OK 114 s | échec | échec | échec |
| **Sans MSAA seulement** | **OK 90 s** | **OK 60 s** | **OK 47 s** | **OK 43.8 s** |

Le résultat le plus probant est le passage des quatre cas réels sans MSAA, avec ombres et post-traitement conservés. Les marges de temps restent modestes; une recette intégrale est indispensable. Le coût exact de chaque composant varie selon le runner et la désactivation des ombres n'apporte pas de preuve de gain. Le correctif ne change que le nombre d'échantillons du render target de scène (0), avec le même depth texture, contours, bloom, postérisation, ombres, textures, animation, caméra et moteur.

Preuve native de la variante sans MSAA : [artifact 18142950540](https://github.com/FabienROSIER/Duskvarn/actions/runs/52515076782/artifacts/18142950540), SHA256 `f0e1f486eaf2e324ee07fda5db683123759bd33862ecd28b875864737b85a663`, JSON 4 expected/0 unexpected/0 flaky/0 skipped, capture 1280×720 de l'ancrage et foyer avant/après, regardées pour vérifier contours noirs, lisibilité du panneau, éclairage et pluie. Pas de preuve de fidélité pixel à pixel ni de FPS matériel. Le coût optique potentiel est un bord de géométrie légèrement moins lissé : la passe de contours reste active.

La branche proposée ne contient aucune modification des tests, de leur délai, des règles de placement, des assets ou du workflow. Le manifeste moteur est actualisé uniquement pour la nouvelle empreinte source. Les 787 parcours historiques et 2290 tests moteur doivent tous être verts avant toute fusion.

## Deuxième expérience : budget de rendu et matière neigeuse (29 décembre)

La première proposition sans MSAA n'a pas franchi la recette intégrale ([run 52518998321](https://github.com/FabienROSIER/Duskvarn/actions/runs/52518998321)). Moteur 2290/2290, groupes navigateur 3 et 5 verts (164/164 et 168/168), groupe 4 : 157/158 (texture enneigée hors contrat), groupes 1 et 2 annulés avec plusieurs délais dépassés. Aucune publication.

[Run 52534373644](https://github.com/FabienROSIER/Duskvarn/actions/runs/52534373644), six parcours d'origine, délais inchangés :

| Variante | Validés | Neige (luminance / détail HF) | A6 PC | Chronomètre scierie couvert | Canot retardé | Ancrage PC | Départ PC |
|---|---:|---|---:|---:|---:|---:|---:|
| .145 | 6/6 | 202.96 / 2.052 | 56.5s | 91s | 23.3s | 57.2s | 27.2s |
| Sans MSAA | 0/6 | 222.85 / 1.517 | échec | échec | échec | échec | échec |
| Bloom atténué sur le diffus clair | 0/6 | 209.23 / 1.591 | échec | échec | échec | échec | échec |
| Budget 320k + bloom simplifié | 5/6 | 209.40 / 1.546 | 60s | 84s | 23.8s | 55.6s | 24.7s |
| Budget 180k + bloom simplifié | 5/6 | 209.40 / 1.546 | 49.9s | 67s | 20.3s | 45.8s | 21.5s |
| Rendu direct (référence diagnostique, sans ombres dynamiques) | 6/6 | 201.78 / 2.042 | 60s | 96s | 25.3s | 60s | 29.4s |

Le rendu direct confirme l'ordre de grandeur du coût de la finition ; ce n'est pas une solution de publication. Les budgets réduits gardent les contours noirs, les vraies ombres, le terrain peint, le bloom gaussien et les contrôles non filtrés, avec une perte de finesse visible à 180k sur écran large. L'atténuation du bloom corrige la luminance de la neige mais pas encore son détail : la postérisation et la courbe de contraste peuvent lisser ses nuances. Captures vérifiées (archives SHA-256 : .145 `f405cb7b9e632c9ef848f468aaa89bd448c47867920cc80043f73f658ae0f12e`, 320k `81fbae0d542e19033d19d2b3dacabe3d36f0084dc4345924c3a856dfaa2e33fd`, 180k `caa78eecbdb544ccc6a27fb7857bd0be6942f1c63042e815d2560ed705f4e464`, direct `bd4544ac606ebfe56c362e681fcb48e0fbfb40684fddc5c68bb53b516233b0a3`). Ce sont des mesures CI sur runners distincts, pas des FPS mesurés sur téléphone.

Candidat suivant : budget interne adaptatif à partir des intervalles réellement observés entre rendus, avec hystérésis, 180k/320k/720k/4,2M ; le canvas et les coordonnées de visée demeurent natifs. La finition conserve les nuances continues sur les surfaces diffuses claires et atténue leur propre halo, sans exception liée au Massif, au navigateur ou aux tests. Un nouveau test moteur couvre la baisse, la reprise progressive, la suspension et l'aspect de l'image. Le seul changement de recette est l'ajout de ce test, donc 2291 tests attendus ; les 787 historiques, toutes leurs exigences et leurs délais restent intacts. Candidat à valider sur navigateurs avant décision de fusion.

## Validation ciblée du candidat adaptatif et correction des tons clairs

[Run 52539883988](https://github.com/FabienROSIER/Duskvarn/actions/runs/52539883988) sur le candidat adaptatif exact `1185db0292bf4d9b05b218597f68de9c66497872` : construction **7/7**, contrôles **5/5**, Massif **3/4**. Les sept temps construction (42,5 / 55 / 56,5 / 38,7 / 27,4 / 18,4 / 19,4 s) restent sous les délais historiques ; les cinq contrôles (47,8 / 19,4 / 11,1 / 32,1 / 21,6 s) passent eux aussi. Le seul échec ciblé restant est le détail de la neige (203,71 / 1,196 HF).

[Run 52540419515](https://github.com/FabienROSIER/Duskvarn/actions/runs/52540419515) : quatre variantes, même scène de reprise/réparation réelle, 1/1 chacune. L'affichage linéaire converti sans finition donne 201,779 / 2,0419 HF ; rendu direct avec ombres 201,783 / 2,0425. Le matériau existant n'est donc pas la cause du lissage ; c'est la réponse non linéaire du traitement final. Les essais de compensation de contraste de la matière 160% et 190% réussissent (204,077 / 1,909 et 204,266 / 2,248), mais ils sont rejetés : ils modifieraient inutilement le matériau Blender pour compenser une passe graphique défectueuse. Les quatre captures ont été comparées, archives SHA-256 vérifiées.

La correction retenue conserve la réponse continue des surfaces claires en réduisant progressivement la coloration, le bloom propre et le vignettage lorsqu'elles réfléchissent déjà beaucoup de lumière. L'effet de halo demeure sur leur entourage plus sombre, les contours noirs et vraies ombres sont conservés. [Run 52540952715](https://github.com/FabienROSIER/Duskvarn/actions/runs/52540952715) : **2/2** (Massif 60 s, foyer réel pluie/toit 38,2 s), zéro inattendu, flaky ou skip. Neige 201,7788 / 2,041924 HF / gradient 5,0722, toutes exigences historiques respectées, identique au résultat de référence couleur brute dans cette région. Captures Massif portrait/paysage et foyer vérifiées ; [archive 18151763493](https://github.com/FabienROSIER/Duskvarn/actions/runs/52540952715/artifacts/18151763493) SHA256 `aeed07e01b0f0129a4bfa8a93e7f7cac5a5b71346c7fe20e1d7c54786c1a3691`. Aucun changement de texture, de géométrie, de sauvegarde ou de délai. La recette cumulative officielle reste obligatoire : 2291 tests moteur et 787 historiques, zéro échec, skip ou flaky.

## Dernier échec de synchronisation Cité et régression permanente

[Run officiel 52541699149](https://github.com/FabienROSIER/Duskvarn/actions/runs/52541699149) : moteur 2291/2291 ; navigateur 786 parcours au premier essai, un seul flaky puis réussi à la relance. Les cinq groupes ont terminé, mais le contrôle strict a refusé la publication. Le seul flaky est `tests/l03-map-gestes.spec.ts:57` (« L02 observer les toits ne manipule aucun mécanisme distant ») : les deux modèles signalent `blender`, pourtant le bouton de l'observation reste désactivé lorsque l'horloge du test est arrêtée. Trace [18159047086](https://github.com/FabienROSIER/Duskvarn/actions/runs/52541699149/artifacts/18159047086) SHA256 `3c2b7598f1f0a42a5ea14ef5c2587b4a030e6914933304eac9666661a3a82b1a` vérifiée ; le test a réussi à la relance, donc pas de changement arbitraire de délais.

Cause : la cadence HUD de 130 ms lit les statuts **avant** le rendu `scene.draw()` qui monte effectivement les modèles. Le bouton n'est mis à jour qu'au prochain HUD. [Run 52556903226](https://github.com/FabienROSIER/Duskvarn/actions/runs/52556903226) : 12/12 à la fois sur le candidat précédent et le correctif, ce qui ne suffit pas à démontrer la cause. [Run causal 52557785862](https://github.com/FabienROSIER/Duskvarn/actions/runs/52557785862) : après avoir suspendu uniquement le vrai GLB Cité jusqu'au montage de la Halle, l'observateur lit le bouton à la fin de la première image réelle. Ancienne source, image 576ms : `disabled:true`, puis HUD suivant `enabled:true` ; **RED**. Correctif, même instant simulé 576ms : `disabled:false`, HUD suivant toujours `enabled:true`, vraie observation sans mouvement distant et sauvegarde inchangée avant action ; **GREEN**. Aucune mutation artificielle des statuts ou du monde.

Correctif minimal : rafraîchir le HUD après le vrai rendu si l'état combiné d'admission des deux modèles a changé, sans changer l'autorité du modèle, l'économie, la cadence normale du HUD, le rendu ou la simulation. Le scénario causal est désormais ajouté comme **788e** parcours (787 historiques intégralement conservés, délais et assertions inchangés). Les 2291 tests moteur sur 413 fichiers restent obligatoires ; l'empreinte du registre de tests change uniquement pour cette protection additionnelle. Validation complète obligatoire avant fusion.

## Isolation du test moteur massif payé (planification CI uniquement)

[Run 52558574566](https://github.com/FabienROSIER/Duskvarn/actions/runs/52558574566) : 16/17 groupes natifs verts, seul `identified-massif-target-commit-paid.test.ts` a échoué avant montage dans le groupe paid-4, avec récupération sûre (`model-preparation`). Groupe précédent sur le même moteur : 91/91 en 517,6 s (run 52541699149), groupe défaillant 684 s. Le dernier changement fonctionnel concerne exclusivement le HUD de `main.ts`, absent de ce test natif ; l'échec n'établit pas une nouvelle régression moteur. Aucun dépassement précis de délai n'a été démontré à ce stade.

[Diagnostic 52561982083](https://github.com/FabienROSIER/Duskvarn/actions/runs/52561982083), instrumentation de mesure uniquement : le vrai parcours natif payé isolé passe intégralement, 14 138 étapes, les deux préparations Dent donnent leurs deux preuves à 2065 et 2041 ms, les GLB authentiques sont chargés en 5–60 ms, durée 138 s. Les contrôles de révocation et les octets historiques sont intacts. Le groupe d'origine est également en diagnostic. Pour réduire le temps cumulé du runner et rendre ce cas lourd indépendamment observable, déplacer ce fichier seul vers le groupe `paid-15` (18 groupes). Cette répartition conserve exactement les 413 fichiers, tests attendus 2291, concurrence un worker et délais existants ; aucune mutation du code du jeu, des fixtures, des exigences, des mécanismes de sauvegarde ou de la recette navigateur. Une nouvelle recette complète dans une même tentative doit démontrer son résultat ; l'isolation seule ne prouve pas une correction produit.
