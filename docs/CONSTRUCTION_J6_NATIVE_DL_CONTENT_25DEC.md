# J6 LAB — sceau exact de contenu D/L au moment CAS (25 décembre)

Source final `8c8db05159334ce954198e9968f1a38ab2cc59a4`, arbre `82a73cddc33483cc5a988c6b7ff1e7da428bfb0f` recalculé localement, parent intermédiaire `59feb8b559c42569eadea59fe2914e77fb9813de`, base bridge réel `fe5c531655c56a637a10c74df2a479af68a4e067`. Quatre chemins par rapport à la base : nouveau helper content blob final `86f16b8fbef9fad8318ea8bf993c42843efcd0f6`, raccord bridge `120ff2aabf0285452ba46a7c4d122ae7401ed4aa`, nouveaux tests `7cb431f858fc7f070c63432b89b8ae1599ffd18f`, plan `587aba9138ef91d82db23309d24ff2c2338575e6`. Aucun changement world, chargeurs, Blender/GLB, rendu, main, codec, paiement ou version.

## Contrat et preuves réelles
- Le bridge possède le vrai pack D/L strict du loader (GLB auteur e4f450… byte exact). À l'acquisition, nouveau helper copie une fois les octets exacts privés de POSITION, NORMAL, UV et index de 13 meshes; capture références et métadonnées attributs, drawRange, groupes, état morph. Vérifie valeurs/identités pertinentes du MeshStandardMaterial, maps et paramètres texture, Source et ImageBitmap. Un seul material et texture, source de pixels ImageBitmap exclusivement; objet mutable ou dimensions incorrectes refuse. Aucun flag ou reçu fourni par UI. Comparaison exacte byte à byte **seulement** aux bornes present, requirements et registry CAS, pas en boucle frame. Mémoire observée 179760 octets de copies d'attribut/index. Loaded pack, root/stage/owner/pose et génération vérifiés par bridge préalable.
- **RED10/10**: avec ancien bridge identité seule, mêmes références et mutation réelle en place de position, normal, UV, index, drawRange/groupes, color/roughness matériau, texture offset, dimensions du même bitmap CPU, remplacement image sous même texture/source : confirmation candidate pure acceptée à tort; image mutable simple acceptée aussi. Tous attendent false, réel true. Nouveau helper détermine contenu altéré et refuse chaque cas avant tout candidat réel, State/carnet exacts; une fois contenu original restauré, nouvelle présentation/confirmation authentique candidate pure réussit. Aucun débit natif. 11 nouveaux tests incluent CPU métrique, 28/28 combinés avec 8 bridge + 9 loader historiques.
- Vrai CPU GLTFLoader, véritable GLB et atlas encodé, shim transparent ImageBitmap vérifie PNG digest/dimensions. Mesure ciblée 32 vérifications 9,345 ms (~0,292 ms chacune, non FPS), final full32/9,604ms. ImageBitmap réel expose source immutable et dimensions; la preuve ne lit pas les pixels décodés GPU, ne prouve pas l'upload texture ni un rendu navigateur. Source image arbitraire mutable refuse; vérifier disponibilité ImageBitmap et gestes/rendu réels dans future étape navigateur. Un changement transitoire en place restauré exactement avant contrôle peut rester invisible : égalité de contenu aux bornes prouvée, pas l'historique de chaque image; future renderer/owner/visibilité et génération complètes toujours nécessaires.

## Qualification exacte
- 0/10 RED causal, 10/10 premier GREEN, 28/28 ciblés avec métrique. Première suite source intermédiaire **1221/1221** native et CI60, TypeScript strict a refusé `Texture.image.width/height` typé `{}`: erreur de typage propriété, pas de test fonctionnel cassé. Correction unique annotation/cast `ImageBitmap|undefined` sur les expressions existantes, source final; aucune expression JS changée. Typage strict vert, Vite build exit0, replay full final TAP strict/concurrency1 CPU0 **1221/1221**, 0 fail/skip/cancel, 250198.096ms. CI final60/60. Build **83/83 bit-identiques** à l'union et au bridge précédente, aucun JS de jeu ajouté. Ancien lecteur .131 exact 4 blobs, v6–9, 16 permutations, zéro écriture, preuve bit-identique à P1c. TMPDIR workspace, aucun PC user.

| sortie | SHA256 |
|---|---|
| RED | 8d54ac1ba1a4cbc833a01fad4f74c7912433777421326c08b4144178d3eddec3 |
| premier GREEN10 | f04467c5d738ee18ce3f706aa1f205fcc47df0afa5fc73483e98474faf525696 |
| ciblés28 | eaae0fdd3d50c22b0e62d0c7e26ec01c9a3423881182b87125d1941aada4d396 |
| full intermédiaire | a8e2e41c593e71aa4b6f35c88590e8a6e62f34e85a4bbf69965d7108430da8e6 |
| TS intermédiaire RED | 78a6cbca3a0267be51006f8b60ddd9babd143e92efb8491eef48444df074ec2c |
| TS final | 459b5d10b23a18fa007fb51b8dd1281a38ed33a47d9642af476a41cbf529a820 |
| Vite final | c4fd2edc77839fb748ad13eb62a67c358d780e30c4d07aa12f25403d239a7982 |
| full final | 62a67620a7a23d044147d1a338664ad8405f7ee70572b305295b80e4636ea992 |
| CI final | 723081107b16edc2c9bba47cf0d7ef5571e9e1b9ee43567abdc955b767b56a19 |
| ancien lecteur | 930437e1d9ff79294ba3ee3361b4d8d469d47a030cea7b49f10e6e56a355819f |

Aucun Chrome/main/PR/version/production, pas de débit/pose native J6, pas B/H authority, pas de montage dans vraie scène de jeu. Prochaine décision orchestrateur: présentation LAB dans vrai stage puis contrôle navigateur et activation transactionnelle uniquement quand physique/sauvegarde/interface/gardes complètes.
