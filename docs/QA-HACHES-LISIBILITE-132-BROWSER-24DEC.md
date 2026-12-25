# Haches lisibles .132 LAB — quatre parcours navigateur réellement rejoués
Source GREEN 75b1b3f272d6ff9f8bed00290eeee21b5109ac0f tree6611993afe7390eee9032b3f1237e3c1a03fab72, proof parent b64e9a7327998a0ca76e2e167567e9f976df7491. Avant le lancement : sources suivies identiques, local dist exactement 86 chemins/hashes du manifeste QA. Chromium cloud, CPU5–8, un seul worker, retries0, maxfail1. Aucun changement de source, caméra, état après init des fixtures existantes, délai, sauvegarde d'utilisateur ou code de production. Aucun test complet 629 revendiqué.

```
FONTCONFIG_PATH=/etc/fonts LD_LIBRARY_PATH=/tmp CHROMIUM_PATH=/tmp/chromium
playwright test tests/hero-upgrade-native.spec.ts --workers=1 --retries=0 --max-failures=1
4 passed (1.8m)
```
| Parcours tactile réel 844×390 | Résultat |
|---|---|
| Base → tranchant I → hache II, achat Pic/Veste II, persistance, URL du seul nouveau pack | PASS 51,389 s |
| Pack refusé, acquis et gestes préservés, seul nouvel achat visuel attend, retry unique | PASS 26,227 s |
| Ancienne possession Hache I, transport base abort, reprise et vraie coupe/frappe | PASS 14,579 s |
| Ancienne possession Hache II, base suspendue, reprise et vraie coupe/frappe, réponse tardive | PASS 15,109 s |

[Résultat JSON compact](proofs/haches-lisibilite-132-browser-24dec/result.json) (empreintes raw JSON et log originaux, non publiés avec chemins locaux) ; [extrait réel du log](proofs/haches-lisibilite-132-browser-24dec/run.log). Aucun échec/skip/flaky/retry.

## Captures originales
- [Base](proofs/haches-lisibilite-132-browser-24dec/equipement-base-mobile.png)
- [Tranchant I](proofs/haches-lisibilite-132-browser-24dec/tranchant-renforce-mobile.png)
- [II](proofs/haches-lisibilite-132-browser-24dec/equipement-II-mobile.png)
- [I possédée, base abort](proofs/haches-lisibilite-132-browser-24dec/hache-amelioree-abort.png)
- [II possédée, base held](proofs/haches-lisibilite-132-browser-24dec/hache-amelioree-held.png)

Les captures base/I/II proviennent de la même position et du même cap, caméra normale, actions terminées ; temps indiqué 18:01/18:05/18:10 dans la même tranche visuelle de jour. Aucune marche artificielle ou zoom. **Le personnage reste partiellement occulté par son établi**, la tête de hache ne peut pas être distinguée de façon fiable dans ces captures. Les deux acquisitions d'I et II donnent exactement les mêmes SHA de PNG que leurs homologues du run historique 3a543 (animation réduite, seed/pose/fixture déterministes), tandis que les trois autres SHA diffèrent. C'est une observation du nouveau run, pas une réutilisation de screenshots pour prétendre à un test. Les reprises montrent aussi l'arbre occultant une partie du corps. La preuve actuelle est fonctionnelle (achat, montages, états, gestes, garde transport), **pas** une preuve perception en clairière. La comparaison CPU en poses appariées et sa limite restent dans [audit](QA-EQUIPEMENTS-131-132-24DEC.md). 
Aucune transition J6 ni port au dos requalifiés. Voir [preuve native 1122/1122 et build](QA-HACHES-LISIBILITE-132-GREEN-24DEC.md). Version .132 LAB inchangée, aucune décision de publication.
