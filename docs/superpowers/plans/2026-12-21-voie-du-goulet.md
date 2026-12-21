# Voie du Goulet : plan d’implémentation

> Exécuter avec le skill subagent-driven-development ou executing-plans, dans la branche laboratoire.

**Objectif :** prouver la traversée facultative et la persistance du carrelet sans hache ni stèle.
**Architecture :** dissocier les conditions de voyage, les conditions physiques d'une action à quai et les règles historiques de lecture. Enveloppe explicite pour les états incompatibles.
**Socle :** TypeScript, tests Node et Playwright existants.
**Conception :** docs/superpowers/specs/2026-12-21-voie-du-goulet-design.md.

- [x] En RED, prouver qu’une vraie aube permet le départ sans outil ni stèle, que le canot est inaccessible avant, et que la route déjà ouverte reste valide.
- [x] En RED, prouver l’installation manuelle, la prise et la persistance en mer, sur les deux quais et après retour ; le lecteur .101 ne doit pas écraser le nouveau carnet.
- [x] Modifier au minimum les actions dans src/world.ts ; la carte conserve son appel commun à navigationUnlocked(s) ; ne pas créer un accès spécial dans le lecteur qui ne survivrait pas au premier tick.
- [x] Vérifier les règles carte/objectif dans src/main.ts : pas de nouvelle consigne obligatoire et pas d’action proposée que le moteur refuse.
- [x] Jouer l’aller, la prise, le retour et la réouverture sur deux seeds, clavier et tactile émulé ; tester les carnets historiques et la non-régression pré-aube.
- [x] Statuer séparément sur le poisson préparé à emporter, selon le problème attesté à pleine vie ; ne pas élargir le lot de traversée en aveugle.

### Preuves de la tranche A (laboratoire uniquement)

1. Sur le socle .101, les cinq scénarios moteur et les deux tests d’interface ajoutés échouaient avant modification : le canot refusait le départ, les deux témoins navigateur ne voyaient que le choix de voile.
2. `npm test` : 369 tests, aucun échec. `npm run build` : TypeScript et Vite validés. 26 parcours Chromium ciblés réussis (environ six minutes, dont les trois contournements du refuge, les priorités caisse et production, les carnets futurs et les deux nouveaux départs). Pour rejouer un sous-ensemble dans le dépôt : `npm run e2e -- tests/voie-du-goulet.spec.ts tests/cale-contrepoids.spec.ts tests/stele-refuge.spec.ts`. Les sauvegardes des deux graines sont préparées par les vraies marches, récoltes et nuits du moteur, pas par l’attribution d’une hache ou d’une visite.
3. Contre-épreuve indépendante sur le paquet compilé : 12 jalons par graine (42 et 233), 24 sauvegardes de la voie libre et 24 historiques relues à l’octet près, 116 incohérences rejetées. À l’ancienne version .101, le v5 demeure intact même si un secours plus ancien reste lisible. Ce contrôle ne garantit pas le comportement des lecteurs antérieurs à la protection des carnets futurs.
4. Traversées réelles de Chromium, commandes clavier sur 42 et joystick 320 × 480 sur 233, avec fermeture/reprise en mer. Depuis les vrais carnets de parcours, le toucher relève un filet au passage du banc, une seule prise subsiste après fermeture ; le contrepoids reste porté après reprise. Le quai laisse repartir sans le soulever. Essais de navigateur et moteur, **pas** de mesure sur téléphone physique.
5. Le montage et la prise n’exigent ni basalte, ni hache, ni stèle. Le poisson ne se consomme toujours qu’au foyer si des PV manquent. La pêche récurrente à pleine vie, une ration à emporter et la publication ne font **pas** partie de ce lot.
