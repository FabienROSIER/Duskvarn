# .118 — statut Mur II temporaire ouvert à horloge pilotée

Source laboratoire exact `fbff70b22e74b698f9e75fd7ebc559ea42eabe0b`, arbre `33655918e7fd500ae098e10275ff20998293c497`. RED GitHub job `158527319291` (log authentique récupéré via le connecteur GitHub Actions) du pilote7 : lane B 23/24 (un voisin historique Mur II ; pas l'une des 35 régressions initiales), le test `construction-blender-browser.spec.ts` ligne 98 attend « Mur II affiché provisoirement en Mur I », reçoit chaîne vide. Les vraies préconditions Mur I Blender, data-mur-i-i-temporaire=1 et resume enabled étaient déjà franchies. 72/73 du pilote total, NO GO publication.

## RED causal indépendamment reproduit

Exact 613 blobs source/test/config/scripts du commit distant vérifiés dans le scratch privé, manifeste du build dist 74 fichiers `1fa76bfb17390c11486bb136099db3ae22d12442f8ac313fd750d0e027b194c3`, aucune modification de produit. Variante diagnostique déterministe de l'ancien scénario : attendre le vrai Rivage valide avant entrée et les vrais refuge+établi avant un toucher natif Pause, aucun FB rAF après le toucher. Même assertion historique échoue en 12,5 s. Observation directe :

`FROZEN PAUSE {"status":"","resume":false,"wall":"1","pause":false}` (resume = disabled, pause = hidden).

Lecture de la source : le bouton Pause ouvre et sauvegarde, mais `modelStatus()` est rempli en fin de frame si menu ouvert (ou lors de certains événements de modèle). L'horloge Playwright figée s'arrête avant cette frame. Le test ne l'avançait plus après le toucher de la ligne 97. En jeu courant le statut est actualisé à la frame suivante ; .123 appelle déjà modelStatus lors de Pause. Pas de régression du garde, du statut calculé ni de la vraie géométrie.

## Correctif minimal de test, jamais runtime

Un seul fichier et sept lignes ajoutées : vérifier que Pause est réellement visible, lire la sauvegarde, donner 34 ms à l'horloge pilotée (deux frames), sauvegarder via pagehide et vérifier le **serialize exact inchangé** avant les mêmes assertions du titre, du vrai retry de GLB Mur II, des matériaux / bâtiments. Aucun force, skip, retry de test ni timeout augmenté, aucune mutation des fixtures, aucun changement à l'action native.

GREEN Chromium cloud **2/2** en 35,4 s, un worker zéro retry :
- parcours historique original + ces sept lignes : 18,5 s ;
- variante diagnostique exactement miroir du RED + ces sept lignes : 12,2 s (variante temporaire exclue du commit final). Le statut explicite attendu est affiché après les deux frames, le temps natif avant=après (498.2999999999997), le carnet sérialisé entier reste exact, puis le GLB authentique Mur II est monté après retry sans débiter.
- Inventaire 534/176 inchangé en identités/titres/fichiers ; trois métadonnées de ligne ajustées uniquement. SHA canonique `ff88a3014379b2f71ee916938dfb6d8021ae2294b41e7493b2092461a7f075ef`. Build identique à fbff70, 74 fichiers. Les 700 natifs/49 contrôles déjà validés sur le même produit ne sont pas rerun dans cette tâche test-only.

Log originel RED SHA256 `f901324cafeb838605827bbd05f6465d964e732ec9a8bd72bf78c702767d4238` ; GREEN `e6afc4f60d498c5416250ab559ccca59ca5db51dce2c036e267fd3b1b5510712`. Trace RED locale SHA `a52f728cd5c612069ca975cf71ed70b2ee98349456a92dee63fe64b165779308` (non téléversée). Aucune production/PR ; le candidat cumul .123 reparenté exact doit être qualifié par pilote et gate intégrale, pas une transposition de résultat navigateur.
