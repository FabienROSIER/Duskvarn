# J3 UI — d6eafb : vrai passage et reprise PC, RED de ciblage avant retrait

Source exacte `d6eafb8057b3fba45fa1ed05c0de38aac749eaa3`, arbre `652e6a38bc8c8623d44ac618a3f870e01e07b62c`, parent exact 3fe8328. Archive codeload isolée SHA256 `ba761104248eaa3cea7486a95ee7fc603f12a954a2dc2e55aae0c5f6f538a9ba`, TypeScript/Vite verts, GLB J3 inchangé SHA256 `be4dc4f9b48359797adf00367c7575ed8152f319c1200902ad890e2cc9471fa5`. Cloud Dot exclusivement, Chromium 158.0.8127.0 / Playwright 1.66.1, SwiftShader ; PC 1280×720. Harnais source révisé par l'agent auteur du test, aucune modification dans cette QA. Fixture synthétique payée J2 par méthodes natives avant boot, vraie sélection et paiement J3 après chargement, aucun setter d'état/position ou temps après boot. Lectures carnet via pagehide comme dans le harnais source.

Commande :

```
FONTCONFIG_PATH=/etc/fonts LD_LIBRARY_PATH=/tmp CHROMIUM_PATH=/tmp/chromium npm exec -- playwright test tests/construction-j3-ui.spec.ts --grep '1280×720|320×480' --workers=1 --retries=0 --forbid-only --max-failures=1 --reporter=list,json
```

**0/1 cas PC exécuté : RED après ~2,2 min**, 320 non exécuté (arrêt au premier RED), zéro retry. Rapport JSON expected 0, unexpected 1, skipped 1, flaky 0, duration 139141,524ms. Les trois autres tests non sélectionnés et la recette complète restent ouverts.

## Ce qui est réellement démontré avant le RED (PC)

1. Aperçu réel, deux packs chargés, stamp et frame, refus/annulation sans débit puis vrai paiement J3 et montage égal à preview `8|2|1`. Capture [ghost original](proofs/j3-ui-d6e-independent-24dec/j3-ghost-real.png), identique byte à la première QA (même capture de visée). Prix 7 bois, 3 pierre, 2 planches, 1 corde ; de 90/97/18/18 avant à 83/94/16/17 après. Extension pose-2 sur pose-1.
2. **Le RED antérieur est résolu** : les pulses clavier en RPC unique, lecture après relâchement, convergent vers approche z=-2,696667 (cible -2,75), x=0,096667 (cible0). Vrai déplacement continu S jusqu'à la suite ramp → deck → extension ; lecture native `on={id:pose-1,part:extension}`, position x=-18,403333, z=9,346667 (local x+.096667,z+1.846667), t524,7667, hauteur native vérifiée dans test. [Acteur haut en vrai rendu](proofs/j3-ui-d6e-independent-24dec/j3-actor-high-real.png). Le long tablier et son garde-corps terminal sont visuellement cohérents ; aucun rail transversal fermé au joint n'est apparent sur cette vue. Pas de preuve latérale des huit appuis.
3. Reload/reprise du vrai carnet haut, Camp : démontage enfant et rampe désactivés pendant l'occupation et message « Redescends avant le démontage. ». Fermeture livre puis vraie descente W extension → deck → ramp → sol ; `j2.on` absent. Retour latéral autour du kit commencé, aucun setter. Aucun remboursement ni suppression effectivement exécutés : l'échec intervient avant le retour au Camp de démontage.

## RED exact : quantification du dernier petit déplacement, pas une défaillance du joint

Échec ligne 75 sur appel ligne 112 (dernier `nav.axis('z',.75)` du retour latéral). Cible x1,35 convergée à x1,271667, suivi du dernier axe z. Il atteint z0,906667 (écart à .75 = .156667, déjà dans la tolérance finale .22), mais le critère de sortie anticipée exige .14. Les impulsions clavier de 16ms demandées continuent et font un pas réel de .391667 m, oscillant entre .906667 (dedans .22) et .515 (dehors .22, écart .235). Après 40 essais, dernier point z=.515, écart .235 > .22 de **0,015 m**. Trace finale x=-17,228333 z8,015, local x1,271667 z.515, angle π, HP100, `j2.on` null, stock 83 bois / 94 pierres / 17 cordes / 16 planches, kit intact. La marche est à côté du module, pas un passage réel bloqué ; vraie descente déjà démontrée.

Proposition test-only pour reprise éventuelle (non implémentée ni réessayée) : accepter de ne plus bouger une fois dans la **tolérance finale déjà établie** (<.22m), plutôt que continuer et sortir de la zone valide en poursuivant un seuil nominal .14 plus étroit que la granularité effective sur ce cloud. Mieux si besoin valider la zone métier d'accès réelle et bornée au lieu d'un point millimétrique. Conserver seuil final et les vrais contrôles de collision, remboursement, inventaire, dépendances, pas de téléportation ou de setter.

## Inspection et preuves

- [Ghost PC](proofs/j3-ui-d6e-independent-24dec/j3-ghost-real.png) SHA256 `62a3ae56ef30d31b91b2d27bcac6669ef6c7b44f34051eba2dd85bd1f73f03ce`. Comme première QA, le grand catalogue droit recouvre une part du HUD ressources/vie, réserve UX PC. 
- [Acteur sur extension PC](proofs/j3-ui-d6e-independent-24dec/j3-actor-high-real.png) SHA256 `b2665d170bc7f1101a45025720f0e8ab0d1317bf33a5aae3054e668f6acbc492`.
- [Journal des pulses et RED](proofs/j3-ui-d6e-independent-24dec/run-red.log) SHA256 original `591e4fd582f84aaee40ebde0342cb13767d47165e34ff2c0e53e8a69c61a6fec` (chemins clones normalisés uniquement).
- [Extrait trace 128 lectures sauvegardées](proofs/j3-ui-d6e-independent-24dec/trace-extrait.json), coordonnées, on, kits, stock ; aucun carnet brut. Trace ZIP locale non publiée SHA256 `b085be8c241f15289120e4cbf3fda14137124481fdaa388da14a593bfab68c96`, rapport JSON original SHA256 `c18cd81e8c8ad600362801409ea0095ff5ebb4fc2d8cb1293ba1f2ffa3fe183a`.

Verdict strict : reprise, achat, vraie montée sur module, vraie recharge et protections de dépendance occupée, descente démontrés sur PC. Le test global est néanmoins **rouge**, démontage/refund par UI non exécuté et portrait non exécuté. Aucune conclusion release/cumul, aucune publication. Aucun retry, Chrome libre. Ne pas poursuivre indéfiniment cette option au détriment des qualifications de versions prioritaires.
