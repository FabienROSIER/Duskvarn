# QA auvent de travail — LAB 24 décembre, avant amélioration de lecture

**Version testée, non publiée** : `8045d573e293584e46e79828390ac64e47b3609e`, arbre `6a2a736f681f205c480943bcc95ae480da2e3df4`. Checkout détaché et propre, build `npm run build` vert. Chromium cloud `/tmp/chromium` (Sparticuz 158), SwiftShader, `FONTCONFIG_PATH=/etc/fonts LD_LIBRARY_PATH=/tmp`, 1 worker, port 49276. Ni appareil personnel ni compte de jeu utilisé. Sauvegardes synthétiques seed 118 exclusivement.

## Résultat exact

Première commande `CHROMIUM_PATH=/tmp/chromium DUSK_TEST_PORT=49276 npx playwright test tests/auvent-render.spec.ts --workers=1` : 2 PASS, 2 RED de **harnais** (erreur `locator.tap: The page does not support tap` avant interaction de jeu, les deux tests avec fixture `page` ne déclaraient pas `hasTouch`). Les deux scénarios de placement qui créent leur propre contexte tactile ont passé :

- Auvent → scierie, 320×480, 25.1 s.
- Scierie → auvent, 844×390, 53.3 s.

Les deux scénarios de panne ont été rejoués sans changement des sources suivies ni du build, avec une copie temporaire de `playwright.config.ts` ajoutant uniquement `viewport:{width:844,height:390},hasTouch:true,isMobile:true` dans `use`, même navigateur et port, `--grep='GLB auvent refusé|auvent possédé'`, 1 worker. Résultat 2/2 :

- GLB neuf refusé : garde d'achat, sac et capacité inchangés, vrai retry `?retry=2`, dépense correcte (33.6 s).
- Ouvrage possédé, transport suspendu, timeout 12.5 s, pause et reprise gardées, réponse tardive ignorée, même carnet et vrais quatre pieds remontés (6.3 s).

**4 scénarios fonctionnels vérifiés sur le même build exact, mais pas un run originel 4/4** : le défaut de contexte des deux tests reste à corriger. Aucune affirmation d'un test appareil physique. Les tests CPU de ce lot étaient 811/811.

## Captures réelles de coexistence

Les PNG ci-dessous sont les captures non retouchées du navigateur lors des deux scénarios verts, sans changement de caméra par injection, sans déplacement artificiel après la création du carnet, sans mutation cachée du jeu. Les deux bâtis ont été payés et posés depuis le menu : 100/100/100 → 88 bois, 96 pierres, 94 fibres. L'ancrage confirmé par le moteur est exact dans les deux ordres. Le passage est parcouru par le vrai joystick tactile ; le lot de scierie est lancé dans le Camp, débite 3 bois supplémentaires (85), lame active ; rechargement du carnet vérifié. Aucun bonus météo ou production nouveau n'est annoncé.

| Ordre | Aperçu et ancrage confirmé | Deux bâtis posés | Débit actif |
| --- | --- | --- | --- |
| 320×480, auvent puis scierie | [PNG](proofs/auvent-8045-24dec/apercu-ancrage-auvent.png) | [PNG](proofs/auvent-8045-24dec/pose-auvent-auvent.png) | [PNG](proofs/auvent-8045-24dec/debit-sous-auvent-auvent.png) |
| 844×390, scierie puis auvent | [PNG](proofs/auvent-8045-24dec/apercu-ancrage-scierie.png) | [PNG](proofs/auvent-8045-24dec/pose-auvent-scierie.png) | [PNG](proofs/auvent-8045-24dec/debit-sous-auvent-scierie.png) |

## Limite visuelle constatée

Les deux PNG de débit actif montrent la toile opaque depuis la caméra frontale : l'ouvrage est bien monté et le moteur débite effectivement le bois, mais la scierie est visuellement masquée sous la toile. C'est une limite de lecture en jeu, pas une collision ou une preuve de mauvais placement. Correction future prévue : rendre seulement la toile translucide quand le joueur est à portée de la vraie scierie alignée et que celle-ci est réellement masquée par la toile, cadre et pieds toujours opaques ; contrôle réel avant toute nouvelle version. Aucun changement de jeu dans ce document.

## Empreintes PNG

07817b34205b13c8c0d8a4f10dfc5ecd6a265f4e770f9c1eaeabe8016a624c04  apercu-ancrage-auvent.png
692d6169c63b0ad6df3de9c425aa0126d118c1a34930c5496f909e81ad88195a  apercu-ancrage-scierie.png
f52699473f01eb98fc39617c9349336aa9ec450a499eb286d46b7ffea945a2fb  debit-sous-auvent-auvent.png
5ec67a0a5a13bd959d77779f023fbbb1e6d02e84715b68296b128185c4b37109  debit-sous-auvent-scierie.png
c9dfdb0e5514a1e7e33a6ddceb4fa8904565a33df49a16a9b71b16f8a1a060a2  pose-auvent-auvent.png
191169c74a62606eccf9cf247e3609fc727e25205fa683b7bed0de6005f0bf17  pose-auvent-scierie.png
