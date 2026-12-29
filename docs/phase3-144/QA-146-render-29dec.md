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
