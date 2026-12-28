# Duskvarn 0.1.145 — réception de production (28 décembre 2026)

Publication explicitement approuvée le 28/12 à 20h16 CET. Déploiement GitHub Pages terminé à 22h19 CET, vérification HTTP indépendante à 22h31 CET. Ce reçu documentaire n'altère ni main ni le jeu.

- Production : `850ff00025255c5277c0992d8e17979f33804e9d`, arbre `d87f2e9ed16260ae7908a6a6666ecac7128c6c25`.
- [Jouer à la .145](https://fabienrosier.github.io/Duskvarn/?v=850ff000)
- [Run officiel 52374870762, tentative 1](https://github.com/FabienROSIER/Duskvarn/actions/runs/52374870762), tous les jobs réussis.
- [Native verify 162006532960](https://github.com/FabienROSIER/Duskvarn/actions/runs/52374870762/job/162006532960) : exactNativeGate=true, 413 fichiers, 2 290/2 290 tests, aucun fail, skip, cancel, todo. Manifest SHA256 `2330d650249c9c4a602f582cf427e5d208250f081f30fb974a16fd32e34c9ba4`; source tree `7cc9323fee368e676a13642b44811cea882a91ae`; tests tree `2a38f769a02f3e02539e1465e003ab98ec001af4`.
- [Verify navigateur 162043833820](https://github.com/FabienROSIER/Duskvarn/actions/runs/52374870762/job/162043833820) : Gate vert 787/787, partitions 147/150/164/158/168, zéro flaky/skip/fail; build vérifié 101 fichiers, 787 tests inventoriés.
- [Prepare Pages 162044097225](https://github.com/FabienROSIER/Duskvarn/actions/runs/52374870762/job/162044097225), VERIFIED_SEAL `3e9800c5c42e4d27462c7e63da9d4644e649979dfacba1bccfcc715e41c291db`.
- [Deploy 162044259825](https://github.com/FabienROSIER/Duskvarn/actions/runs/52374870762/job/162044259825) : déploiement du SHA exact, success.
- Artifacts : build 18083767565 SHA256 `0b8c3f6820d6c4253a00b202c326ef2b3c83d7df4e010c17f85e8a5a434fdc8e`; preuves 18087654164 SHA256 `549c075a5e11645d705e8db648e6025f4ff351c721d5a5da95f0ef1967083d03`; Pages 18086624350 SHA256 `dec101fe5743d05ff65d239b5fa40ac87b986c375f96055d47cdc8619e0b4be8`.
- Requête publique cache-bustée : build.txt exact SHA production, index contient 0.1.145, SHA256SUMS SHA256 `6342adf08cce0692d730586bff6271778607f0a4e81821f4b95aa9793fb1a815`, 102/102 entrées HTTP 200 et SHA256 identiques, 15 292 905 octets, zéro erreur. Les 787 tests Chromium sont ceux du build officiel scellé, pas un nouveau playtest live.

## Incident et périmètre

Run 52367429020 : 2 289/2 290 tests natifs, un montage Massif a rendu recovery/model-preparation après délai, déploiement bloqué. Partition native stricte en 17 groupes isolés dans la nouvelle CI sans modifier jeu, tests, timeout interne, critères d'acceptation ni inventaire; le même test du groupe paid-2 a réussi dans le run officiel final. La .144 est restée en service jusqu'à la recette verte.

Bilan des lots : [phase 3](https://github.com/FabienROSIER/Duskvarn/blob/8b538523c51ff25b39aebe38e99a04de08a9f27b/docs/phase3-144/BILAN-PHASE3-28DEC.md). A8 est documentaire; le nouveau gestionnaire d'aventures identifiées reste derrière le drapeau LAB, non activé en production standard. La compatibilité de l'ancien parcours Massif est préservée; l'activation expérimentale n'est ni revendiquée ni opérée. Critères d'expérience nécessitant un humain (plaisir, intuition, performances physiques smartphone) restent distincts des vérifications automatisées. Aucun autre chantier lancé par cette publication.
