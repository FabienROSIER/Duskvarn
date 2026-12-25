# LAB .134 — ancrage du mobilier sur une couture de deux parois fixes

Base réelle ad1528e4625755090ab43bb021efa95a315c2d3f ; code jonctions.ts blob 5bb22a4fe54f5e640a08f653068e52dd7f69c41b, solides.ts 0a97fb5…, world.ts d86d4ad…, main.ts 1e1c848…, render.ts 7299298… relus GitHub exacts à la source locale. Branche laboratoire, pas candidat/production.

## Vrai défaut reproductible avant correction

Graine42, hache et récoltes réellement jouées (fixture hacheEtMateriaux(true), marche/gather supplémentaires), stock initial bois15 pierre6 fibre6. Deux murs obliques 45° payés à (-28,27) et (-29.838477631085023,25.161522368914977), vrai trajet à la face opposée (joueur -27.18769588175663,24.477258468285573), stock après bois9 pierre6 fibre4,100PV/0 mort. Visée exactement à la couture, distance de façade correcte, rotation brute 0 ; resolveJoint ne propose aucune ancre pour établi/scierie/jardin car chaque mur est considéré seul, le centre est rabattu à >.94m. Le fantôme est rouge « Emplacement occupé ». Même centre orienté 135° validé nativement, aucun conflit avec les deux parois, chacune réellement payée/reprise exacte (coûts 5/2/2, 6/4/2, 3/1/2). Casier obtient une ancre unique décalée ~0.56m, alors que couture exacte valide. Aucun setter ni crédit synthétique dans cette reproduction.

## Choix retenu

Corriger uniquement `resolveJoint` pour mobilier ajustable rectangulaire (établi, scierie, jardin, casier ; pas caillebotis). Une paire de parois **fixes** mur/fenêtre d'orientation identique (même direction et même face, pas mur retourné), axes colinéaires et extrémités natives coïncidentes à la tolérance existante <1mm, offre un simple intervalle de façade continu de deux morceaux. La longueur d'ancrage native est 2.6m, pivots exacts ; les GLB mur/murII/fenêtreI/fenêtreII ont enveloppe locale x±1.385 z[-.195,.265], réel partage au poteau existant. Ne jamais déduire une façade continue d'un espace vide, d'une porte ouverte/fermée, d'un angle ou de faces inversées.

Proposer une candidate au x visé borné à l'intervalle de la paire **seulement si l'emprise du mobilier franchit réellement sa couture**. Garder offset normal de l'enveloppe et yaw historique, ids des deux parois réellement touchées, même limite de snap .94m, même contrôle `conflit` sur tous bâtiments, même `canPlace/place` world, aucun nouveau coût ni permission. Une pièce tient sur moins de 2.6m en largeur (max 2.29m) : elle ne peut franchir qu'une seule couture à la fois. Une chaîne >2 est donc résolue par paires locales immédiates, jamais par faux ancrage sur trois murs ou saut. Le cas simple à un mur continue son clamp/offset. Si aucune candidate admissible à la couture, conserver comportement historique ; Libre inchangé.

Alternative rejetée : modifier seulement la rotation brute, élargir seuil de snap, ignorer collisions, ou fusionner parois distantes/angles/portes ; masquerait un refus réel ou inventerait un support.

## Tests RED-first et revue

- Refaire exactement route/ressources/poses réelles seed42 ; test quatre types, couture/angle/ancre ids, actual canPlace + place paid + exact reload/refus doublon/cost. Vraie marche devant chaque station, atelier craft, scierie débit/collect, jardin lin/récolte, casier dépôt/retrait natif. Libre et garde paiements inchangés.
- Réemploi GLB existants, pas de nouveau modèle. GLTFLoader CPU sur vrais octets pour mesurer enveloppes/vertices face incl. variantes II ; vérifier arrière de mobilier non en pénétration et marge réelle ≤1cm (tailles historiques conservatrices), continuité réelle du mur, fenêtre fixe même face. Bitmap shim de dimensions seulement, pas preuve visuelle GPU. Vérifier chain >2 payée, choix local de paire, porte/gap/reverse/angle négatifs payés si faisables (fixture financer uniquement ce qui est nécessaire et signaler toute limite réellement observée).
- RED reproduit avant changement, GREEN ciblé puis suite native entière, CI/type/build et E2E inventaire sans Chrome. Modèles/états/mission protégés et anciens tests inchangés, aucune branche stable.
