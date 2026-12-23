# .118 — bac proche LP, vrai toit et chargements localisés

Laboratoire test-only après fixB, parent de source `b65c608ea53da48096ac2bacfacca882937704a4`, tree `8dfcb1b3fb504f9c9ff3037096d0e450a1af6fe8`. Les trois specs Mur synchronisées précédentes sont un commit distinct. Aucun code de production modifié.

## RED CI authentique

[Job GitHub shard 3](https://github.com/FabienROSIER/Duskvarn/actions/runs/51301537793/job/158478280481), commit PR #118 84776f61. Trois échecs identiques avec retry :

- Dalle témoin occupée : #cable-collect hidden au lieu de visible (ligne 127).
- Trois pierres pour le foyer : #objective « Bac chargé à la cale » au lieu de « Bac · pierres pour le foyer » (ligne 140).
- Après vraie pose de toile : helper waitRefugeReady, attendu blender, reçu attente (ligne 33 du helper appelant/ligne 5 de l'attente).
- Les deux premières fixtures ont placé un vrai potager à 1,3454466578422881 ou 3,503537021423419 m du joueur ; `productionAssetBarrier` le bloque dans 6 m sans vrai GLB. Pendant cette attente `drawCablePanel` ne fournit pas de contrôle interactif (`!blocked()`), donc le titre est neutre. Dans l'horloge virtuelle figée après 190 ms aucune nouvelle frame HUD ne rafraîchit les contrôles même si le chargement réseau se termine. Attendre le vrai potager et donner une frame de HUD à la simulation permet la reprise conforme, sans changer le moteur du câble.
- Le troisième scénario commence au rack natif, à 71,66460403700697 m du refuge. `syncSites` n'exige le refuge que dans les 38 m de la rive home. Une attente inconditionnelle d'un asset volontairement hors de portée est invalide. On conserve l'attente du vrai refuge dans les deux autres scénarios (proches), et atteste « attente » correct loin du refuge. Dans la fixture du rack, le vrai GLB du quai de même graine est requis avant le geste voile ; les vrais boutons sont activables.

## GREEN local et contrat

Binaire Chromium cloud, un seul worker, zéro retry, build strictement identique à fixB (74 fichiers, manifeste canonique `1fa76bfb17390c11486bb136099db3ae22d12442f8ac313fd750d0e027b194c3`). **3/3** en 25,5 s.

- ✓  1 tests/titre-bac-cale.spec.ts:124:1 › si la dalle témoin est occupée, le titre reste descriptif sans annoncer une pose (9.1s)
- ✓  2 tests/titre-bac-cale.spec.ts:139:1 › un foyer peut prendre les trois dernières pierres sans retrait et le bac remonte vide (6.8s)
- ✓  3 tests/toile-cap-froid.spec.ts:93:1 › après la vraie pose de toile, le toit garde son cap même à froid (5.5s)

SHA256 log `8743dfd7408b10e1864d90474638e7749f5213b8ef18d0b74fbd8200335c3875`. Les assertions historiques (titre descriptif/utile, vraie jauge, activation de récupération, dalle réelle, 3 pierres réellement payées, remontée vide, vraie pose de toile, cap réel, état du carnet) sont intactes. Aucun force, retry de test, modification de seuils de production, pseudo-modèle ni suppression.

Inventaire final après les deux lots test-only : 534/176 identités intègres (titre, fichier, identifiant) contre fixB. 14 lignes déplacées par Mur, 7 par les deux présents fichiers. SHA compact canonique UTF-8 : `e47ffc1fda92ec64b5ac331f67cd41d76641ebbcbf036edcd4f1d4304b8069f7`. Pas de gate complet sur ce nouvel arbre de tests ; seule la sélection 7 + 3 passée est attestée.

- Capture locale (non jointe) `titre-bac-cale-un-foyer-pe-1953c-rait-et-le-bac-remonte-vide/apres-derniere-charge.png` : SHA256 `776760ac3afa700941678bed3f5aee843457097d69ec694c7415739e9b3c675d`.
- Capture locale (non jointe) `toile-cap-froid-après-la-v-8f246--garde-son-cap-même-à-froid/01-cap-du-vrai-toit.png` : SHA256 `545ea7eacf542eaa13435314dd04be2175cb115fb3d92516247a013c210417e2`.
