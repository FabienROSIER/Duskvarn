# Transport Pic/Cape I strict — trois nouveaux parcours navigateur réels
Source runtime f56b4bd8d833bdc53363720d0477dc9ccaa48def, preuve native e645c3b50f7f5f5ef38efc69ab37edae727e02a0 ; test-only **ad99f6e4a1991d38b2e0c5c10cbc5187281ac9c7** parent RED navigateur aed758ea711ce92b8ea84d433f7ff9b88894238c. Une seule assertion mine→pickup, même dist86 vérifié, mêmes délais/gestes/états. [RED causal](QA-PIC-CAPE-STRICT-132-BROWSER-RED-24DEC.md) : geste de secours historique correct, test corrigé avec +3 et bytes gardés. Aucun changement produit.

Chromium cloud CPU5–8, viewport tactile 320×568, 1 worker, 0 retry, maxfail1, commandes usuelles. Délai transport réel standard 12 s (aucune horloge accélérée dans ces trois tests).
| Scénario | Résultat |
|---|---|
| Pic/Cape I abort : vraie récolte, Pause, retry et acquis | 17,032 s PASS |
| Pic/Cape I held : échéance réelle, vraie récolte, late release et retry | 22,330 s PASS |
| Pic/Veste II vraiment montés, zéro demande I, statut Pause | 4,909 s PASS |

**3/3 PASS 47,438 s**. Pour abort et held, vrai bouton Miner, geste de secours pickup, Pic invisible, stock sauvegardé +3 pierre, Pic/Cape possédés ; deux statuts indisponible, bouton Recharger visible, vrai tap de retry, deux nouvelles URLs ?retry=2, versions base réelles montées, réponses tardives libérées dans le scénario held, quatre requêtes au total. Bytes sauvegardés exactement égaux avant/après retry tant que Pause. Reprise contrôlée. Pour II, modèles Pic/Veste réels et statut Blender, zéro requête des deux anciens GLB I. [Résultat compact](proofs/pic-cape-strict-132-browser-24dec/result.json) et [log réel](proofs/pic-cape-strict-132-browser-24dec/run.log), originaux raw SHA conservés.

Captures Pause authentiques : [abort avant retry](proofs/pic-cape-strict-132-browser-24dec/abort-pause-panne.png), [abort après](proofs/pic-cape-strict-132-browser-24dec/abort-pause-monte.png), [held avant](proofs/pic-cape-strict-132-browser-24dec/held-pause-panne.png), [held après](proofs/pic-cape-strict-132-browser-24dec/held-pause-monte.png). Les deux paires ont effectivement les mêmes SHA de pixels (fixture synthétique/écran Pause déterministes). Le bouton Recharger est **visiblement présent** après échec et absent après montage. Le détail « Modèles 3D » est replié par défaut : les assertions texte vérifient son contenu DOM, pas sa visibilité avant ouverture. Pour qualifier la lecture explicite, ouvrir le vrai détail via geste utilisateur dans un test complémentaire, pas prétendre que ces PNG montrent le texte détaillé. Aucun changement layout apporté.

Pas de qualification 632/632, ni de changement de version, PR, art, sauvegarde ou public. Les contrôles historiques ciblés et A/B haches restent distincts.
