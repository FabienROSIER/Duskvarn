# QA LAB — auvent, lecture du travail après correction

**Commit testé** `a4cf1ba6c272766f76f5da8514f9d4f15a584669`, arbre `b27872b81caa394cd6867d87e9fca8f0433aa9e2` ; branche future non publiée `lab/auvent-visible-24dec`. Checkout détaché propre, build TypeScript/Vite réussi, 812/812 tests CPU verts. Chromium cloud Sparticuz 158 `/tmp/chromium`, SwiftShader, `FONTCONFIG_PATH=/etc/fonts LD_LIBRARY_PATH=/tmp CHROMIUM_PATH=/tmp/chromium DUSK_TEST_PORT=49276`, `npx playwright test tests/auvent-render.spec.ts --workers=1`. Aucun ordinateur personnel, aucun appareil physique simulé comme preuve réelle, aucun carnet utilisateur. Seed synthétique 118.

## Résultat exact : 4/4 dans le même lancement

| Scénario tactile | Résultat |
| --- | --- |
| 320×480, auvent puis scierie alignée, production active et reprise | PASS 25.6 s |
| 844×390, scierie puis auvent, production active, vue frontale + latérale, sortie de portée | PASS 43.6 s |
| Auvent neuf, transport refusé : sans paiement puis retry distinct et vrai achat | PASS 17.4 s |
| Auvent possédé, ancien carnet : transport suspendu, timeout, pause sûre, retry et réponse tardive | PASS 5.9 s |

Total 4 passed (1.6m). L'ancien défaut de harnais `hasTouch` des deux scénarios de panne est corrigé ; pas de configuration de test temporaire lors de ce run. Les tests de construction vérifient les deux ordres (sac 88 bois / 96 pierre / 94 fibres), socket exact, puis vrai joystick, débit avec lame active, 85 bois, et reprise du même ouvrage. Le test de panne neuf vérifie que le sac et la capacité ne changent pas avant vrai chargement ; l'ouvrage possédé est protégé devant les pieds invisibles pendant la panne, sans mutation du carnet, puis remonté une seule fois après retry #2.

## Captures originales, avant / après

| Lecture | Avant : 8045d57 | Après : a4cf1ba |
| --- | --- | --- |
| Portrait, débit sous auvent | [PNG opaque](proofs/auvent-8045-24dec/debit-sous-auvent-auvent.png) | [PNG translucide](proofs/auvent-a4cf-24dec/debit-sous-auvent-auvent.png) |
| Paysage, débit sous auvent | [PNG opaque](proofs/auvent-8045-24dec/debit-sous-auvent-scierie.png) | [PNG translucide](proofs/auvent-a4cf-24dec/debit-sous-auvent-scierie.png) |
| Paysage, côté E (deux vrais clics de caméra) | — | [PNG vue latérale](proofs/auvent-a4cf-24dec/debit-sous-auvent-vue-laterale.png) |
| Paysage, recul réel hors portée par joystick | — | [PNG toile redevenue opaque](proofs/auvent-a4cf-24dec/auvent-opaque-hors-portee.png) |

Les PNG n'ont pas été retouchés ; la position initiale est un carnet synthétique, puis seuls les contrôles du jeu sont employés (clic/tap/joystick). Les deux captures avant montraient le toit opaque alors que le débit natif était actif. Après, le rayon orthographique vers la vraie lame ou le plateau confirme que la toile masque la scierie **alignée** lorsque le joueur est à portée native (3.5 m). Seul le matériau de la toile Blender est voilé, les poteaux/charpente gardent le vrai maillage et l'opacité. En s'éloignant, `data-auvent-scierie-voiles=0` et `data-auvent-voiles=0`, la toile redevient opaque. Aucun toit géométriquement caché, aucun proxy, aucune nouvelle protection thermique/bonus de vitesse. La couleur et l'alpha sont purement visuels ; pas de modification des règles ou du GLB.

Historique traçable : [QA de référence 8045d57](QA-AUVENT-8045-24DEC.md). Ce sont des preuves de navigateur cloud, pas un déploiement, ni une validation de nouveau bonus, ni une validation sur téléphone physique.

## Empreintes PNG

b42e413aa7dbcf6c97cfe2b5efb290a23739073f92136629a001ef25b736c2be  auvent-opaque-hors-portee.png
69130419482817d1c687953fe8da058cf58d37efc173a351381ce313eaa5a661  debit-sous-auvent-auvent.png
59464e7615ddb5b80a7152645bb1b0a0cf1235969a1a022faa788fa464c74868  debit-sous-auvent-scierie.png
78596356b509ff51753dabc36d473a3a462047943a03a85b3d276194bc496fb8  debit-sous-auvent-vue-laterale.png
