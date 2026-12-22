# Recette 0.1.106 — notices et historique (22/12/2026)

**Étendue : uniquement tests et cette note.** Base du candidat de secours PR #104 `dfe9d088` (copie locale `ffb7ca9`; arbre exact `81aac11`). Aucun changement de produit, durée de lecture, sauvegarde ou interaction.

## Causes vérifiées

- Les deux recettes GitHub (runs `50989878199` et `50994665776`) reproduisent les erreurs de mode strict dans `lisiere-mobile` et `vestiges-browser` : `feedback()` écrit intentionnellement le même message dans `#notice` (notification de jeu en direct) et dans un `li` de `#recent-feedback-list` pour la relecture. Le résultat de `getByText()` à l'échelle de la page n'est donc plus unique, même si le second élément est dans les détails fermés. Les assertions portent désormais sur l'intersection du texte original et du locateur de la notification en jeu `#notice`. Les trois étapes de la Bête de lisière (menace, contact, retrait) et le texte de la stèle restent vérifiés visiblement ; toutes les assertions de sauvegarde/reprise restent intactes.
- `ressources-rivage-browser` (marques de pins) échoue au run `50994665776` : `#notice` encore visible à l'issue de 8 000 ms, avec précisément « Partie reprise, au moment exact de la sauvegarde. ». Le nouveau `feedbackDuration` retourne **9 000 ms** pour ce message (appel réel du module sur le texte exact). Le défaut de recette dépend du temps déjà écoulé au chargement du modèle ; localement l’ancien test peut réussir malgré cette attente trop courte. Le contrôle reste une vraie assertion `toBeHidden`, avant la capture ; délai autorisé égal à la durée du message plus 2 000 ms de marge de cadence WebGL, pas un effacement forcé. Aucun raccourci de durée produit.

## Preuves

- RED local sur les trois fichiers entiers : 2 échecs strict mode reproduits (Bête de lisière, stèle), **7 voisins verts**, dont pins ; échec pins RED en CI confirmé par 2 tentatives sur run `50994665776`. Aucun autre locateur texte global ciblant ces notifications identifié. Les locateurs d'aide, de construction, de carte et de dialogue ne sont pas modifiés.
- GREEN local : **5/5 Chromium**, 49 s, incluant les trois scénarios corrigés et les deux tests existants de `feedback-lecture` (320×480 et 844×390 : visible à 5,5 s, cachée à 10,5 s, historique relisible dans Pause, reprise). Toutes les assertions originales sont maintenues ; aucun nouveau scénario compté dans cette correction.
- Dépendances locales : lock des packages identique à la base d'installation 0.1.101 hormis les deux champs de version 0.1.106 du paquet racine. Chrome natif cloud en SwiftShader, un worker. Aucun appareil physique testé.
- Une recette CI intégrale reste requise sur le nouveau candidat exact ; les autres défauts de recette tactile sont traités séparément. Pas de publication dans ce correctif.
- Moteur **576/576** et build TypeScript/Vite verts après correction ; **57/57 fichiers** du build initial reconstruits à l'octet (SHA-256 identiques). Aucun changement source ou configuration.
