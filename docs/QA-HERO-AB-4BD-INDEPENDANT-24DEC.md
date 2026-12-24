# A/B haches indépendant — 4bd87dce RED non concluant

24 décembre 2026, recette cloud Dot exclusivement ; Chromium 158.0.8127.0 / Playwright 1.66.1 / SwiftShader, viewport 844×390 tactile émulé DPR1, caméra normale sans zoom. Deux archives isolées : nouveau commit exact `4bd87dce6bfab70f9996829fa8710eeefc8b3ad4` (arbre `903d54b4deaba4493ebda9fb52556b80005f0b4c`, runtime 3a543e0) ; ancien exact `414e4109f1f2ed6a258739100ba2869849040ac6` avec seul fichier de harnais greffé. Blob du test identique localement pour les deux : `aec17a393f530dccbb62d1962841471309204ff8`. TypeScript/Vite réussis pour chaque archive. Seul le nouveau build est lancé (arrêt au premier RED, aucune répétition). 

Commande du test source, 1 worker et 0 retry, rapport JSON et list, nouveau pack :

```
HERO_AB_PACK=heros-lisibilite npm exec -- playwright test tests/hero-lisibilite-ab.spec.ts --workers=1 --retries=0 --forbid-only --reporter=list,json
```

Vraies acquisitions par l'atelier et pulses tactiles adaptatives du protocole, pauses/remises en mouvement réelles, lecture des coordonnées du carnet ; état initial de fixture déclaré par ce test seulement avant boot, pas de setter d'état ni horloge virtuelle après. Aucun changement de code/art.

**Résultat 0/1, timeout global 240 000ms** ; rapport 250,774s pour runner, unexpected 1, flaky 0. Base et I ont atteint leur cible et terminé leurs assertions avant le contexte suivant. II a passé les acquisitions et contrôles de version de hache précédant la marche, puis réalisé cinq impulsions réellement observées, sans parvenir à la capture avant la fin du délai global. L'exception de fermeture de contexte rapportée intervient après annulation du test par le timeout. Position cible x = 5,610516, z initial constant ; angle visé π/2.

| Niveau nouveau | Pulses achevées et lues | Dernier x lu avant capture/arrêt | t lu après pulse | Image native |
|---|---:|---:|---:|---|
| Base | 7 | 5,522961 | 468,4333 | Oui |
| I | 7 | 5,477572 | 469,0500 | Oui |
| II | 5 | 5,038698 | 464,8167 | Non |

Les temps ci-dessus sont ceux de la dernière lecture affichée dans le journal, **pas** les temps précis de capture. Pas de comparaison A/B : le lot nouveau n'est pas entièrement vert, le lot ancien n'a pas été joué et aucune conclusion de visibilité I/II ou ancien/nouveau ne peut être tirée. Les deux images partielles sont conservées sans retouche comme preuve du trajet, pas comme démonstration de meilleure lisibilité.

- [Base nouveau](proofs/hero-ab-4bd-independent-24dec/heros-lisibilite-base-normal-est.png) — SHA-256 `9c3040b857f4ae7f90adf35f36ceba085775f65faf6b0f25099f9cad0688fe38`.
- [Niveau I nouveau](proofs/hero-ab-4bd-independent-24dec/heros-lisibilite-I-normal-est.png) — SHA-256 `91049ddbc4edd2bde0df7c2306642873907b9195a4236edd5649a4967eff0ab0`.
- [Journal des impulsions et RED](proofs/hero-ab-4bd-independent-24dec/run-red.log), chemins cloud normalisés uniquement. Original SHA-256 `42721fdfb5dcd305bb3d37ccccb73032f541b19d91f82c0413d47c9a3ca2280b`.
- Trace brute locale non publiée, SHA-256 `2de729b8b5e437b05fdf36d95c4e20a331639cd53a1438bb2e92485663b4d39d`.

Conclusion technique limitée : une limite du harnais global sur machine cloud ralentie, et non un défaut d'acquisition produit ou une preuve de manque de lisibilité. Les deux premiers parcours ont effectivement convergé avec les petites impulsions. Au cas où une reprise ultérieure serait justifiée : un test isolé par niveau et par build, même fixture et mêmes contraintes de position/angle/temps/caméra, rapport final de comparabilité croisée explicite, afin qu'un contexte lent ne consomme pas le budget des autres. Conserver un plafond réel par parcours et n'accepter aucune série incomplète comme A/B. Pas de nouvelle tentative, pas de modification du test ici, Chrome relâché, aucune publication.
