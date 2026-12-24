# QA indépendante renderer J3 — 597b44a (LAB)

Source exacte `597b44aa2da9e6a7e7e0635369756dfd4a8b3a56`, arbre `60a83a0e11445d9bf05b936e91e2e853d014f037`, copie Git archive isolée. Cloud Dot exclusivement ; Chromium 158.0.8127.0 / Playwright 1.66.1 / SwiftShader. Aucun appareil utilisateur, aucune modification du code ou du test. Build TypeScript/Vite réussi ; GLB J3 vérifié SHA-256 `be4dc4f9b48359797adf00367c7575ed8152f319c1200902ad890e2cc9471fa5`. Recette du **renderer uniquement** : aucun catalogue J3 actif, aucune pose ou dépense J3 par le joueur après démarrage.

Commande exécutable dans clone exact :

```
FONTCONFIG_PATH=/etc/fonts LD_LIBRARY_PATH=/tmp CHROMIUM_PATH=/tmp/chromium npm exec -- playwright test tests/construction-j3-render.spec.ts --workers=1 --retries=0 --forbid-only --max-failures=1 --reporter=list,json
```

**5/5 réussis**, un worker, zéro retry, zéro skip et zéro flaky. Rapport JSON stats expected 5, unexpected 0, duration 60389,48ms. Pas de deuxième tentative. Le scénario crée un carnet synthétique et paie réellement J2/ramp/J3 par les méthodes natives **avant le chargement**, vérifie le roundtrip et, lorsque nécessaire, atteint l'enfant par la marche native avant le boot. Après boot, seules actions UI, lectures, contrôle réseau prescrit ; aucun setter de position ou stock. La fixture initiale n'est pas une partie gagnée par le joueur.

| Cas | Durée Playwright | Vérification |
|---|---:|---|
| 320×480 reprise sur extension + descente vraie au joystick | 8,7 s | 8 appuis/2 dalles/1 rampe, noms et poses exactes, Y acteur natif + rendu, séquence extension → deck → ramp → sol, stock/kit conservés, zéro erreur JS |
| 1280×720 même cas au clavier | 15,6 s | Même assertions, vraie touche W |
| Transport J3 avorté, retry distinct | 17,3 s | Absence J3 monté et ancien J2 de secours, Pause bloquée, tentative sauvegarde byte-exacte, URL retry=2 et vrai remontage intégral, reprise sur extension |
| Vieux J2 sans enfant | 6,0 s | 4 appuis, 1 plateau fermé, 1 rampe ; pas de requête asset J3 |
| J3 éloigné en panne, J2 local | 9,2 s | Seul J2 local monté, vrai jeu et commandes disponibles, aucun J3 de remplacement, kit/stock conservés |

## Inspection indépendante des huit captures originales

- [PC, acteur repris sur extension](proofs/j3-render-597-independent-24dec/pc-j3-owned-extension.png) et [retour au sol](proofs/j3-render-597-independent-24dec/pc-j3-native-back-ground.png) : tablier longitudinal continu, garde-corps terminal, pas de rail transversal visible au raccord et pas de vieille dalle fermée supplémentaire apparente. Acteur visible sur le module enfant puis hors ouvrage. Aspect cohérent à cette caméra ; les deux dalles ne sont pas facilement distinguables en termes de texture et l'ensemble des huit appuis n'est pas visible latéralement. Les affirmations sur l'instance exacte proviennent des assertions noms/poses du renderer, pas du comptage des poteaux sur cette image. Aucun test de rendu à caméra oblique supplémentaire ni FPS mobile.
- [Portrait, acteur sur extension](proofs/j3-render-597-independent-24dec/portrait-j3-owned-extension.png), [descente](proofs/j3-render-597-independent-24dec/portrait-j3-native-back-ground.png) : acteur réellement repris/déplacé selon les assertions, mais deux notifications (« Partie reprise… », « Explore le littoral… ») masquent une grande partie du tablier à ce format. Recommandation UX séparée : libérer l'ouvrage/acteur de la surimpression des notifications près des modules hauts en gardant les messages accessibles et les contrôles, vérifier portrait après reprise. Pas un défaut de collision ou une preuve que la géométrie est manquante.
- [Échec transport, carnet conservé](proofs/j3-render-597-independent-24dec/j3-abort-original-conserve.png), [vraie reprise](proofs/j3-render-597-independent-24dec/j3-retry-real-pair.png) : avertissement explicite et reprise inactive au premier état, tablier réel et acteur haut au second. Le bouton Sauvegarder peut être tapé mais la garde ne modifie pas le carnet, assertion byte-exacte verte.
- [J2 seul fermé](proofs/j3-render-597-independent-24dec/old-j2-closed.png) : petit plateau fermé par un vrai garde-corps terminal ; [J2 local lors de la panne J3 distante](proofs/j3-render-597-independent-24dec/j3-distant-j2-local.png) : ouvrage local conservé. Pas de prétention de preuve visuelle du J3 distant hors caméra ; les assertions contrôlent absence du groupe de remplacement.

**Verdict** : renderer de reprise J3 et protections testées verts sur cet arbre, avec réserve de lisibilité portrait pendant les toasts. Il reste à valider la preview effective, pose payée, démontage, remboursements et liaison à la future UI par le joueur sur un cumul exact. Pas de recette exhaustive, ni promotion, ni publication. Les images sont de véritables captures navigateur émulé, non retouchées. Aucun carnet brut/trace privé publié. Des chemins isolés éventuels sont normalisés dans le journal seulement.

## Empreintes et journaux

[Journal](proofs/j3-render-597-independent-24dec/run.log) original SHA-256 `3fb24b8b2f2b501577b1831e7a52f71561984bf58019d25178a6376e3a1452be` ; [stats extraites](proofs/j3-render-597-independent-24dec/stats.json) du JSON original SHA-256 `80d03bb727b6cbc6783b25fa3caa286d2a5ae6f148f445f2328b11490cd33b73`.

```text
0a9f3e3e42d62cab04ccad079de442055f38b9fbba7a68c8eecf9f6847076d2f  j3-distant-j2-local.png
3fbf530d82bc721431b8e64141de10da451e1ef1517092a27608fed1cbbc759a  j3-abort-original-conserve.png
ffc6230fbdfa471e35c17d274815923860f1b89b724549e0b2c88e5859bdcbfb  j3-retry-real-pair.png
7d0ee80e1dbbcbdbf41263cd6d8443ae4c2208fc72bd5fd44070d2aa759d0344  portrait-j3-native-back-ground.png
86da2af518e27643d9d6c662c2edd2c613ff184ed635e85771bf786894523708  portrait-j3-owned-extension.png
d0bfc7cdb953a2bf8a3fdf9db3a74760e69d52be2c066f9da3222052bba206af  pc-j3-native-back-ground.png
df3461b78792f422962d6e3ab74ea6d3d96eb4f77ac8492c3c636cca08f0a38d  pc-j3-owned-extension.png
aa96c157a9ba3060ba5a81ea0bd01d540e3327902ed4dac9329861732567beda  old-j2-closed.png
```
