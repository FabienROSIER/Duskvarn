# QA neutre F — reprise à partir des deux carnets réels

**Protocole évaluateur seulement**, pas de solution, ni objectif donné au joueur. Aucun changement de jeu. Version de test gelée distante `3ef8800b306685987e5d7971ceed472d08abf2ab`, arbre `e04e2d4a494b8cdff71331da248cfefb185b0180`. Ne pas démarrer en concurrence avec la QA en cours. Les bytes de l'archive synthétique du testeur restent dans le stockage de QA privé, pas versionnés ici.

## Préflight exact (CPU)

- Source archive F `.qa-massif-neutre/F/evaluator-only-save.json`, SHA256 `20cfeb1b2e97bfb2fe97a1087b1be8ae3d6bb090ad017843a67c3b5b95abd383`.
- `duskvarn-v1-1` SHA256 `dba8d0ba08ca353a7139e8d9f7829ec9ce44de42f2aa81b7c03ffd5fcee1e7f6`, `duskvarn-v1-1-backup` SHA256 `bb3df8524443b392d72e8de3e3d556037f34147c95f0656661c3cc947bd576ec`.
- Les deux chaînes sont LAB105 seed317, lues et resérialisées **octet identiques** par le lecteur natif de l'arbre de jeu gelé ; aucune manipulation d'inventaire, pose, découverte, météo, temps ou statut. Archive finale F porte zéro erreur de page. Syntaxe node --check et mode `--verify-only` verts. Aucune exécution Chromium de ce protocole au scellement.

Dans le dossier racine cloud, avec l'arbre de jeu gelé déjà construit :

```sh
C=/tmp/dusk-chromium-npm/native
export CHROMIUM_PATH="$C/chromium" LD_LIBRARY_PATH="$C:$C/lib" FONTCONFIG_PATH=/etc/fonts
node duskvarn-massif-reprise-f-qa/experiments/massif-recovery/neutral-resume/runner-f.cjs \
  duskvarn-massif-lisibilite .qa-massif-neutre/F/evaluator-only-save.json \
  .qa-massif-neutre/F-continuation 49974
```

Le mode `--verify-only` ajouté en dernier argument vérifie arbre/source non modifiée et les 3 SHA, sans créer de dossier ni lancer Chromium. Le runner réel refuse tout dossier déjà présent, copie l'archive de départ intacte en `evaluator-only-initial.json`, initialise un **nouveau contexte** 844×390 tactile (mêmes flags LAB101-105 qu'au premier essai F) et vérifie les deux clés avant la reprise. Injection initiale exclusivement, empêchée au rechargement par sentinelle. Il attend les vrais assets disponibles, capture l'accueil pour l'évaluateur, tape le vrai bouton **Reprendre**, attend le vrai rendu prêt et affiche la première capture de jeu `001.png`. Pas de modification ou lecture d'état pendant le jeu (seulement gestes et captures), pas d'horloge accélérée ou virtuelle. Une défaillance de préparation doit arrêter l'essai, jamais générer de nouveau carnet.

## Message unique au même testeur F

« Tu peux reprendre là où tu t’es arrêté, ou arrêter si tu préfères. »

Les commandes habituelles ne changent pas : `tap x y`, `drag x1 y1 x2 y2 ms`, `wait ms`, `shot`, `key Touche`, `hold Touche ms`, `reload`, `finish`. Pas de nouvelle mission, pas d'obligation de traverser ou d'explorer davantage, pas d'annonce de ce qui a changé. Le testeur ne doit voir que les images et ses commandes; il ne doit pas inspecter les fichiers d'évaluation. Le parent ne communique aucun rapport des autres essais.

## Évaluation après finish seulement

Traces horodatées, durée réelle de gestes, captures et `evaluator-only-save.json` distinct. La trace enregistre le SHA des deux copies initiales et des clés finales et contrôle que l'archive originale demeure intacte. Aucune sauvegarde artificielle : si le joueur finit avant l'autosave, l'état final sur disque peut précéder la dernière capture ; on le note au lieu de parler de progrès prouvé. Évaluer ce que F décide librement, les éventuels obstacles et motifs de découverte/reprise, pas la longueur artificielle, pas de déductions de température d'un vrai téléphone (latence entre gestes réelle mais amplifiée par outils). Si problème technique avant ou pendant partie, distinguer interruption de choix spontané. Ne pas supprimer l'archive originale.
