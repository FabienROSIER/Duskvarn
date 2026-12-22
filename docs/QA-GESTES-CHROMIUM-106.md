# Recette tactile 0.1.106 · horloge virtuelle et geste natif

Les jobs GitHub 157417642270 et 157433161256 reproduisent un appui
tactile de Pause qui n'ouvre pas le menu (Reprendre reste masqué).
Dans le diagnostic du second job, le joystick reçoit down à 7965 ms,
up à 8290 ms, puis l'icône SVG de Pause reçoit down et up à 8940 ms,
sans aucun click. Le hit-test de Pause est valide. Le repos de 650 ms
est issu de l'horloge virtuelle de la page, pas de l'horloge native
de reconnaissance des gestes de Chromium.

Banc indépendant, Chromium réel, une page DOM minimale reproduisant
la capture du pointeur et preventDefault du joystick, touch-action:none,
et un bouton touch-action:manipulation (SVG interne). Aucune scène
WebGL ni code Duskvarn chargé. Le bouton reçoit un vrai tap Playwright,
et le joystick des gestes CDP :

- Maintien de 325 ms et repos de 650 ms via l'horloge virtuelle,
  aucun délai réel pendant le maintien : 30/30 appuis suivants
  sans click. Au départ, un tap simple sans drag fonctionnait.
- Délai réel ajouté **après** touchEnd : 0–500 ms, 8/8 appuis
  supprimés pour chaque condition ; 700 ms, 7/8 supprimés.
- Même durée simulée, maintien réel de 180 ms **avant** touchEnd :
  30/30 nouveaux taps activent le bouton. Tests à 50/100/200/350 ms
  aussi positifs (5/5 chacun). Avec horloge réelle non patchée,
  180 ms maintenus, 12/12 activations.

Le correctif de recette garantit un maintien natif de 180 ms au
minimum dans les deux parcours instables, tout en conservant
strictement la durée simulée de chacun des gestes et le repos simulé
déjà testé. Le délai natif complémentaire n'avance pas l'horloge
de jeu. Aucune action DOM synthétique, clic forcé, suppression
d'assertion ni relance automatique pour contourner l'échec. Pas de
modification du produit, ni diminution du nombre de scénarios.

Preuve du helper directement utilisé : horloge virtuelle maintenue
au repos, 12 gestes de 32 ms et 12 de 325 ms. Pour chaque geste le
delta de performance.now() dans la page égale exactement la durée
simulée demandée, et la durée native est ≥180 ms. 24/24 activations
réelles suivantes. npm test : 576/576. Build avant/après recette :
57/57 fichiers de dist, SHA-256 strictement identiques.

Recette complète locale des deux fichiers : 10/10 Chromium, les
Fours 320×480/844×390 (fabriquer la paire, décider de l'abri,
construction, démontage, protection de sauvegardes divergentes) et
les Ouvrages Goulet sur les deux graines (caisson, digue et claie),
sans nouvelle tentative. Durée 3 min 30. L'ensemble CI reste à
exécuter avant publication ; aucune conclusion sur téléphone réel.
