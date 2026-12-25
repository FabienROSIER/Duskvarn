# Duskvarn .129 — vérification publique 25 décembre

Public : https://fabienrosier.github.io/Duskvarn/?v=77034708

Main 770347086cb5279ba61ccead99b871efb752a9dc, arbre 95dcfa9bcf91431ca6890a7f18bab598cb69e305. Run production 51609813783 #234, tentative 2 complète (pas de mélange des tentatives). Build 159562533941 : 971/971 natifs, 60 CI. Gate 159591311857 : 612/612, [215,190,207], durées [3041,3036,2154]s, 0 flaky/skip/fail. Prepare 159591522603 et deploy 159591657972 réussis. La première tentative avait échoué uniquement sur le délai global de J3 PC ; le contrôle a bloqué sa publication.

Artifact github-pages-2 ID 17786397620 ZIP 5 334 206 octets, SHA256 0a233ee642971bf29c47579716f0af72df52587442c40b06a975ebbd97100d1d, réellement téléchargé et vérifié. Manifeste HTTP byte-identique à celui de l'archive CI, SHA256 1f15a8612a0a31e57bc501fb7ee347423309519d4b3eb8b28812dd51d79a6b52. 83/83 fichiers publics vérifiés par SHA256, 10 793 896 octets hors manifeste ; build.txt exact et marqueur 0.1.129. Après smoke, manifeste et build.txt HTTP contrôlés à nouveau avec mêmes octets.

## Smoke réel du contenu HTTP

Checkout exact du commit main, lock identique au cache de dépendances local. Dist servi à Playwright est exclusivement le contenu réellement téléchargé via HTTP, pas un rebuild. Chromium cloud, 1 worker, zéro retry, dates 25/12 06:54:29Z à environ 06:58:35Z. 6/6 PASS, 0 skip/unexpected/flaky, 245622.827ms.

- Appoint local portrait, ticket et paiement unique : 44431ms.
- Chronomètre réel débit II sous auvent : 69537ms.
- Canot GLB verrouillage : 3249ms.
- HUD stocks et refus sans débit 844 : 22965ms.
- J2 palier payé, vraie rampe, ascension et reprise 320 : 39438ms.
- J3 terrasse payée, joint traversé, reprise et démontage 320 : 61990ms.

Rapport JSON SHA256 6b06df20aa1fa6aab693e7f0481abe373f5ac6f4e317d51d6bec6ab2b0d5f15e ; log SHA256 dc9cf8e50483d77f7dd28930f9beb38a051b0b5d9516f85d44eae9f355e4838c. Rapport conservé localement cloud. Aucun test utilisateur ni changement de main après déploiement. Ce commit est documentaire, sur une branche distincte, sans nouvelle publication.
