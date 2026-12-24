# QA — chargeur strict Mur à fenêtre I (LAB)

Base plan UI `bc6039456f7186dd152cfec52879c4294670cd79`. Art validé `236744b6792f119266387753d72750338a04dd95`. Aucun import dans main/render/world/catalogue ; aucune disponibilité visuelle en jeu annoncée.

- RED `b9b59de0b7c98fa0bf7819f7beb7a1a57c63f644` : tests et asset seulement, 27 tests, 1 contrôle d'asset passé, 26 échecs intentionnels « Contrat Blender Fenêtre I absent », exit 1. Le GLB de runtime est identique octet pour octet au GLB art (blob Git `047790f85b6546e2d9e7403432bee34dd8b2c3c7`, SHA256 `2f19a8213053f99e72ac38d6b34413bcfcdaaecd6375eaa0ab301c8f40640252`).
- GREEN `8d2f771ed274e036ae9d7988b6171d373f0fd68f` : chargeur seul, 27/27, zéro fail/skip/retry, durée 738,009 ms, exit 0. Typecheck source exit 0. Source testée et code GitHub vérifiés à l'identique (blob source `3a23330204606487d4ad79cccafa0251b8042e25`, blob test `25d471df6b744e45f4968c71029163952f134694`). Le compare base→GREEN contient exactement 3 fichiers : asset, chargeur, test.

## Réel GLB, vrai Three, limites

La suite charge les octets du vrai GLB scellé via `GLTFLoader.parseAsync` et le transport data local `makeFenetre`. Node ne réalise pas le décodage de pixels du navigateur : seul le décodeur image de plateforme est remplacé par un shim vérifiant le SOF du vrai JPEG embarqué (dimensions et type réels), puis image/atlas remis au loader. Aucun navigateur utilisé, aucune revendication de rendu ou décodage JPEG navigateur.

Témoins de rejet : nom, pivots racine/enfant, rotation/scale, objet supplémentaire caché, morph, données non finies, AABB, UV absents/hors atlas, normales nulles, indices hors borne, plage de dessin incomplète, transparence, alpha test, mauvais/absent atlas, émission et normal map. Le test modifie un vrai triangle dans l'ouverture, de face **et même de chant**, sans changer le nombre de triangles et l'enveloppe. Le chargeur refuse toute projection de triangle dans le prism libre, même à aire nulle, et vérifie aussi de vrais rayons sur parties solides et appuis. Tests de rayons du vrai Three dans les deux sens, relecture asset vérifiée, refus libérant géométrie/matière/atlas et bitmap, libération valide idempotente, refus animation/scène supplémentaire. Pas de fallback.

Exécutions cloud ciblées, CPU 1–2 : `node --experimental-strip-types --test tests/fenetre-blender.test.ts`, `npm run typecheck`. Pas de navigateur, pas de tests natifs complets, pas de déploiement. Intégration UI/renderer/guard à faire séparément après réception de la branche native exacte.
