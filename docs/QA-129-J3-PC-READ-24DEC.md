# QA J3 PC : lectures de sauvegarde redondantes (.129, LAB)

**Base exacte** : main `770347086cb5279ba61ccead99b871efb752a9dc`, arbre `95dcfa9bcf91431ca6890a7f18bab598cb69e305`. Le lot ne change ni produit, ni version, ni workflow, ni budget de 180 s. Aucune publication ou recette exhaustive revendiquée.

## Diagnostic des deux vrais RED CI

Run production #234 [51609813783](https://github.com/FabienROSIER/Duskvarn/actions/runs/51609813783), job 159519934113, artifact 17783305863 (87 487 015 octets, SHA256 `08a3586b8992cd6986f0de33a61e323e2f125ee252d44d4861d674fe97106c7f`). Les deux traces sont authentiques :
- première SHA256 `54945c6702b4101ea2b853f8cd9b01efe3f7e84c7b723ca2b603e9dfd02e2da3`, achat/hauteur/reprise/blocage en hauteur OK, retrait réel et attributs du modèle confirmés à 180,07 s, expiration avant lecture finale ;
- retry SHA256 `63cf41ca21d8e75a53a5a822ec6ba66b0a6c8f8a84bb45efab0097fd4af909c4`, extension absente et remboursement intégral sac / atelier contrôlés à 180,00 s, capture finale interrompue.

Chaque trace a 31 impulsions clavier réelles, pas d'oscillation, et **29 paires de lectures adjacentes du carnet sans aucun input entre elles, avec x/z strictement identiques dans 29/29**. Les secondes lectures cumulent 20,581 et 20,663 secondes de RPC. PR125 #233 même .129 : PC vert 1,4 min, 31 impulsions, intervalle médian 1,110 s ; production #234 : 2x31 impulsions, médiane 2,432 s, échecs au timeout. PR126 #235 .130 (spec byte-identique, runtime différent) : PC vert 2,2 min, 31 impulsions, médiane 1,731 s. La variabilité de temps est démontrée, pas un bénéfice causal de .130.

## Correction limitée au test

Dans la boucle `axis`, le clavier réemploie la dernière vraie position **lue dans le carnet après la libération de la touche**, seulement à l'itération suivante du même axe. Lecture initiale de chaque axe et après chaque véritable impulsion inchangées. Aucun setter, téléportation ou lecture live pendant une touche tenue. Tactile strictement inchangé ; aucune réduction du seuil .22, des impulsions 16–100 ms, de la limite 40, des preuves de traversée, de l'achat, du reload, du démontage, du remboursement, des captures ou des délais.

## Résultats locaux réels (cloud)

- 2 CPU (6–7), trace always-on : RED réel conservé (180,002 s), 32 impulsions natives, 5 lectures initiales + 32 post-release, aucune lecture doublée. Toutes positions finales atteintes mais délai au clic Camp avant remboursement. Trace SHA `0dc6a5806fb074e46552be4a969f9336fdd37b0017dcccceceaf3f69d7b269fb`. Ce stress plus lent n'est pas masqué.
- CPU5–8, Chromium réel, paramètres CI, worker 1, retry 0, trace retain-on-failure, délai 180 s : **PC 150,894 s vert, portrait 80,150 s vert, paysage 124,872 s vert**, 0 fail/skip/flaky/retry. Les trois captures de chacun sont attestées par SHA dans le rapport synthétique. Pas de garantie de durée sur tous runners.
- Build local : 82/82 fichiers, manifeste canonique `bff5448ce7763b13c80463ae741c6cbf9e374b8bfa6ff91f029abf85521b8eaa` exactement égal au manifeste scellé de .129 dans `docs/proofs/candidat-129-lab-24dec/dist-manifest.json`. Inventaires Playwright réels 612/197 avant et après : mêmes 612 identités, titres, fichiers et colonnes ; seuls 5 numéros de ligne du spec déplacés. Canon avant `33e2750c8db7ac6f5af7950f1af2adee8f663257a12d1b722a3df18384ec4462`, après `e43862de283a9a329065d3915f46f96b242564e5bc980bd0ffa1375450addd6e`.

Tout autre changement est exclu de ce lot. La recette exhaustive exacte et la publication demeurent la décision du responsable, indépendantes de ces 3 contrôles ciblés.
