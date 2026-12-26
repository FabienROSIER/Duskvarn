# QA navigateur P1c(i) – vrai verrou canonique, .129 LAB

25 décembre 2026, exécuté sur la source exacte **`ff661486d94058fd8e4bc55e25754def4ab57e9c`**, arbre `6f3b52f60307e626b0c5e2854df36b94854ab5a8`. Qualification CPU associée [1022/1022 + 60 CI](QA-MASSIF-P1C-VERROU-CANONIQUE-129-25DEC.md). Aucun changement source après ce commit. **Aucune activation publique, nouveau monde Dent/Massif, paiement ou modèle de voyage chargé.**

Vrai index/Main .129 via Vite dev séparé, Playwright/Chromium cloud (un worker, zéro retry), 2/2 **PASS**, 24829,674 ms global, 0 échec/skip/flaky. Les fixtures à la passe nord sont obtenues par navigation et step natifs en amont; le jeu normal réellement repris depuis Carnet 1 via le bouton. Le test importe uniquement l'export interne du vrai main dev pour invoquer le protocole P1b (pas de setter, pas de UI de consentement publiée). Transport modèle simulé, refusé ou accepté selon les deux cas, distinct d'une réelle preuve GLB. Les gestes Pause/Échap et autres actions passent par la vraie UI et des frames Chromium; lifecycle/change/asset events explicitement déclenchés par le test. Le 2e onglet de stockage est réellement distinct et inerte, pas un deuxième jeu.

## Mesures

### Portrait 320×480, 12136 ms

![Jeu ordinaire gelé sur la vraie passe](proofs/massif-p1c-129/browser/ordinary-frozen.png)

- Une offre annulée seule ne change ni état, ni génération writer, ni paire.
- Consentement de test, checkpoint unique **génération 2 → 3**, vrai temps live gelé **1141,1999999999807**. Pendant les frames navigateur, actions, pagehide/visible/blur/slot/assets déclenchés, la totalité de la sérialisation live, des paires et de la génération reste exacte, aucun changement de carnet.
- Un import réel ordinaire en Pause avec transport fichier retardé avait été démarré avant le transfert. Après le refus modèle simulé et le dégel exact, le temps reprend réellement **1142,1333333333132**, sauvegarde normale génération **4**. Le vieux import, relâché après réouverture de Pause, est refusé (slots 2 et 3 restent vides). Aucun dépôt Dent créé. **1 contexte WebGL du canvas, 1 callback de jeu `frame`.**
- [Reprise du vrai menu Pause](proofs/massif-p1c-129/browser/ordinary-resumed.png).

### Desktop 1280×720, 8400 ms

![Jeu canonique en quarantaine après changement réel autre onglet](proofs/massif-p1c-129/browser/ordinary-quarantine.png)

- Un vrai autre onglet du même origin modifie puis restaure le secours (ABA). Le premier onglet reçoit les vrais événements `storage` et retire son owner qualifié, même si les octets sont redevenus identiques. Résultat P1b `refused`, aucune copie malgré callback modèle simulé `true`.
- Temps **1140,799999999981 → même valeur**, génération **2 → 2**, paire complète et sérialisation live exactes, pas de write/simulation tardifs après `pagehide` et frames; verrou réellement `locked:true, quarantined:true`. `sourceFrozen:false` du résultat signifie **plus de preuve de gel du owner courant**, et non un relâchement du verrou : le statut réel du host reste gelé/quarantiné. **1 contexte WebGL du canvas, 1 callback de jeu `frame`.**
- Le toast historique propose encore Pause alors que cette quarantaine expérimentale la bloque. L'UI future de récupération (export/reprise explicites) reste nécessaire avant d'exposer le transfert à un joueur; ne pas prendre ce screenshot pour l'UI finale.

## Preuves

- [Journal brut du runner](proofs/massif-p1c-129/browser/run.log), SHA256 `784cf0818857c3f7dcc889020ac5e26ef09bef582fc728088bb4d0394e96d872`.
- [Rapport JSON, uniquement chemins d'environnement anonymisés](proofs/massif-p1c-129/browser/results.json), SHA256 `420b3a866dbed218672cbf06a58967982f6e5cc48bd552e40ec6bf05d01ae84f`; JSON brut local SHA256 `91e197237613fefb47c376983f2f4e91304ca13ae25be2fb92e30f2494b0f6b2`.
- Captures PNG SHA256 : portrait gel `cbeff1d1e1bb9417fa709e0524dca1f42895a1f5134e4e6368e764ce20d924f4`, reprise `981163f8d3c62d0365631a5b83ec67d8bbaba05854494c12450090a291c85248`, quarantaine `3020e19566a01cbd78c6d48f3cbf5ed393723ff9cad93d0ec6bbdd679bc14e80`. Captures synthétiques réelles du jeu ordinaire, aucune scène enneigée prétendue.

Reproduction dans cloud avec Chrome existant, dossier temp propre au checkout :
```
npx playwright test -c experiments/ordinary-transfer-lock/playwright.config.ts --workers=1 --retries=0 --reporter=list,json
```

La suite reste native P1c(ii) : vrai stage/chargeurs Dent & Massif Blender authentiques et reçus de modèle, compatibilité du renderer canonique; revalidation finale row+owner+scene, installation et UI consentement/reprise/quarantaine en un lot ultérieur ; navigateurs de route avec vrais modèles et compatibilité sur le cumul public courant. Rien n'est déployé.
