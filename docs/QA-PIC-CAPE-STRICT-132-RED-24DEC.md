# RED transport visuel Pic/Cape I — LAB futur
Parent exact 3e6a06e8271cf74750195cd58a7529643223c0fa (preuve navigateur haches lisibles, source75b1b3f2). Le code initial Pic/Cape utilisait deux promesses sans délai/URL retry distincte et ne validait que Mesh+material.map. Pas de modification monde/mécanique.

Test-first réellement exécuté sur ce parent avec les deux tests initiaux joints ici, Node natif + vrais buffers GLB et géométrie Three. Le chargement des bitmaps est représenté par la dimension réelle en Node, pas de changement des modèles ni de simulation du moteur. Deux vrais assets contrôlés sont suspendus ; horloge des timers Node avancée 11 999 ms (pas de relance) puis 1 ms (doit relancer via retry indépendant). Première cause RED : 2 requêtes au lieu de 4 après relance. Second contrôle altère réellement la scale de PicCarrier à 1.1 et l'atlas CapeDoublee à 128×128 au lieu de 256×128 ; vérification des vrais meshes visibles. Ancien loader accepte ces deux modèles, alors que seule la peau devait rester.

```
node --experimental-strip-types --test tests/hero-base-gear.test.ts
✖ Pic I/Cape I, timeout réel 12s, retry URL distincte, réponse tardive libérée sans montage
  timeout borné : relance indépendante des requêtes initiales
  2 !== 4
✖ modèles réels Pic I ou Cape I altérés : refus strict, aucun proxy, II disponible sans dépendance I
  ne pas monter les véritables assets altérés
  actual ['CapeDoublee','Naufrage','PicCarrier'] ; expected ['Naufrage']
tests 2 · pass 0 · fail 2 · exit 1
```

Le délai est mesuré par vraie sémantique de timers Node de test, non douze secondes de temps réel navigateur. La correction à venir doit réutiliser le slot strict existant, rejeter les actifs altérés, véritable fallback seulement (et geste historique sans outil si absent), distinguer la possession et l'état de transport sans bloquer rendement/thermique/mission. Ce RED n'est pas un candidat de publication.
