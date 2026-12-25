# LAB .132 — réserve haute : qualification navigateur dédiée (récupération du 25 décembre)

Source exacte `d62d4d3bf26a9c5a6a4a999bf1e58061fe4e8099`, arbre `6647fa07ec5e640cec3f32d994d3320621b63bdf`. Les 2 020 blobs de cet arbre ont été revérifiés byte à byte avec leur empreinte Git; aucune différence. Les 86 fichiers du dist réellement conservé correspondent au manifeste scellé du lot précédent (SHA256 `3e375bc40e7b9b0af4de9f8ed6df06961f6891caf56c903209b70d0ca6a77eec`), sans reconstruction ni substitution. [Preuve CPU historique](../reserve-basalte-sync-132-24dec/README.md) et ses 21 empreintes vérifiées; 1124/1124 natifs, 60 unités CI, TypeScript, Vite et inventaire 629/200. Aucun changement de code ou de version dans le présent dépôt de preuve.

## Exécution réelle du 24 décembre

Premier essai : échec **infrastructure**, `/usr/bin/chromium` wrapper vers un exécutable absent (exit127), 1 cas n'a pas démarré, 2 non joués. Le fichier `browser-infra-unavailable.redacted.log` est l'original dont le seul préfixe de chemin d'exécution privé a été remplacé, SHA256 de l'original `871a62b47d31087514739fd89c6556ae6af7c265d6f920cc72c08dae8ea21662`; ce n'est pas un échec en jeu. Puis exécutable Chromium cloud fonctionnel (Sparticuz), un worker sans retry, exécution intégrale des trois cas. Les fichiers de résultat ont été retrouvés le 25 au matin, non recréés. Aucun trace.zip de réussite avec `trace: retain-on-failure`; le journal brut, le résultat final Playwright et les captures réelles sont joints. [Journal brut](browser-reserve.log), [statut final](browser-last-run.json) : **3/3**, zéro échec, zéro retry. Durée totale 1,3 min. Les heures de modification figeaient la fin au 24/12 18:09:10 CET, après la préparation CI/source du même dist.

| Scénario | Durée | Assertions principales |
|---|---:|---|
| Sec, seed 233, Accoster → réserve | 35,1 s | Modèle réseau authentifié réellement monté, dessin indexé 816, position/ID native identique, 4 prélèvements, stock nul masqué, rechargement du même carnet. |
| Pluie, seed 233, Accoster → réserve | 37,8 s | Idem, caméra tournée/reculée et action à portée, voile de pluie, collecte 4, rechargement. |
| Transport réellement refusé, seed 317 | 5,8 s | Une requête abort, statut transport indisponible, modèle dédié synchrone, JPEG décodé dans le vrai Chromium en RGBA SHA256 `2ef8262ab5870ad33eb5dd8387c2b844832cccc60d8e498f139a630fe8ebbf94`, 288×192, tirage indexé de 816 indices, récolte 4 pierres puis disparition. |

Captures réellement issues du premier et du second scénario, revues visuellement : [sec](apres-sec.png) (320×568, héros à côté de deux blocs sombres détaillés et poteau, action Ramasser), [pluie](apres-pluie.png) (mêmes objets visibles sous pluie), [pluie reculée](apres-pluie-recule.png) (rotation/recul, pierre +1 et 3 restantes, action encore à portée). Le scénario abort n'a pas produit de screenshot selon le test exact; il vérifie réellement la géométrie dessinée et la texture décodée, ne prouve pas une comparaison pixel à pixel du cadre complet. Les captures n'ont jamais été synthétisées hors du navigateur.

Les 4 parcours Pic historiques restent à rejouer sur ce dist avant qualification cumulative. Aucun gate intégral 629, changement de gameplay, nouveau modèle, PR, fusion ou publication n'est revendiqué.
