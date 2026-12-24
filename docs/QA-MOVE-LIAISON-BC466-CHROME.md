# Déplacement Libre/Lié : QA navigateur ciblée exacte

Source bc466761a638c6fc940a44d85f2f07c5326cb343 arbre 25649eb5b12acb5eeef839f230de87d06103139c. Build propre cloud réussi. Aucun changement de source pendant l'exécution.

Commande :

    FONTCONFIG_PATH=/etc/fonts LD_LIBRARY_PATH=/tmp CHROMIUM_PATH=/tmp/chromium DUSK_TEST_PORT=49287 npm exec -- playwright test tests/deplacement-etabli.spec.ts -g 'souris:|tactile : la première' --workers=1 --retries=0 --max-failures=1 --trace=on

**2/2 réels**, zéro retry, total 1,4 min :
- Souris1366×768 : 33,8s, hover puis clic terrain restent Libre, l'origine demeure avant bouton, confirmation déplace identité conservée sans coût/serial.
- Tactile844×390 : 44,1s, vraie première visée et suivantes restent Libre ; choix Lié volontaire persiste au tap suivant, retour Libre persiste aussi ; pas de paiement ni changement de bâtiments/serial, annulation. Aucun site n'est injecté après lancement : recherche de vrais hits du canvas.

Quatre cadres JPEG originaux de la trace Playwright, non retouchés, vérifiés visuellement. Les timestamps sont l'horloge monotone interne de la trace en ms (pas des durées de test), sélection au plus proche de la fin de l'assertion :
| Cadre | Fin assertion | Timestamp frame |
|---|---:|---:|
| tactile-libre.jpeg |72056.908|72065.486|
| tactile-lie.jpeg |74772.914|74782.654|
| tactile-libre-retour.jpeg |77024.711|77034.368|
| souris-libre.jpeg |30632.721|30666.768|

La notation Lié — aucun ancrage dans la capture est honnête : à cet endroit aucun candidat n'est confirmé ; ce test vérifie la persistance du mode, pas un accrochage au mur. L'autre test natif utilise une vraie pose avec ancrage.

Traces locales : /tmp/dusk-move-bc466/*/trace.zip ; [journal](proofs/move-liaison-bc466/green.log). Chrome libéré après les deux cas. Pas de qualification exhaustive ni publication du cumul.
acb8805c80558990934d81bdd4a695c271e2839800ef9d9dec71ca6806ad0541  docs/proofs/move-liaison-bc466/green.log
b28958f45a14d9a95679191531250cd7620632a73155cb3b2374b5ed7b9f3e9a  docs/proofs/move-liaison-bc466/souris-libre.jpeg
aeccf58f9cd8f6640ebd12c3dd104235783e896515ad009ce94a0e143277b712  docs/proofs/move-liaison-bc466/tactile-libre-retour.jpeg
d525c99631385ff3d834828609544a56c6c99fa4620f5c3b81eb0031207776dc  docs/proofs/move-liaison-bc466/tactile-libre.jpeg
41e334c6ca86eb00c41d908d3a205ed21441c9ed9cdf75ea081d660e90bd0ec2  docs/proofs/move-liaison-bc466/tactile-lie.jpeg
