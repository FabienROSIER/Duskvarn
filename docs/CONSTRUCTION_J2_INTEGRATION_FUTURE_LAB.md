# J2 — plan de cumul futur, sans fusion

Base cumul d'étude `98978d5023b6338d5788218e660505d0ee9fae4a`,
J2 isolé corrigé capacité `f69aeeae8699cecd1c0a5adef8af3a15b488f086`.
Ancêtre commun exact `414e4109f1f2ed6a258739100ba2869849040ac6`.
Ce plan ne modifie ni les branches candidates, ni la production. Attendre
la qualification du cumul et du nouveau menu de familles, puis créer
une nouvelle branche LAB de leur tête exacte.

## Delta et tests prêts

Les six fichiers communs à résoudre sont `index.html`,
`src/world.ts`, `src/cloches-session.ts`, `src/main.ts`,
`src/render.ts`, `src/style.css`. Transférer les autres fichiers J2
sources/tests et le GLB Blender exact 71e7c2aa4e3f9adf5f0b58c73dd220306f3434d6bac5fe0aa72e8e50566786d6.
La branche preuve visuelle n'est pas un delta runtime.

Le fichier **prospectif** `tests/construction-j2-cumul.red.ts` reste
hors suite par défaut jusqu'à l'intégration. Premier vrai RED sur f69:
pose payée kit+rampe + triangle natif 90°, ordre [angle,J2], suppression
du seul jeton angle actuellement acceptée à tort. Ancien triangle
non marqué seul migré correctement (GREEN). Ne pas corriger la branche
f69 isolée: le cumul 98978 a déjà le bon garde floor/canopy à étendre
à J2 et futurs jetons. Le test prospectif a été préparé, pas annoncé
comme validé sur un cumul non existant.

Fixtures de terrain réel vérifiées indépendamment sur les arbres exacts:
graine 42, J2 (-20,9,a=3π/2), triangle (-35,4,a=0,angle=90) sur f69;
vrai plancher porteur (-16.5,3.5,a=0) + casier lié, auvent
(-26.5,21,a=0) + scierie au socket (-26.5,20.55), triangle (-35,4)
sur 98978; carnet canonique angle/floor/canopy. Les cinq poses
ordinaires ont réellement été payées via `place`, sans fabrication
de bâtiment ni changement de terrain. Le test prospectif raccordera
J2 dans les deux ordres, exercera le vrai `step`, la surface persistante
et les quatre capacités. Les trois vieux carnets Cloches v7/8/9
graine 42 contiennent seulement un feu au refuge, distinct des sites.
Le test y transpose les ouvrages réellement payés et conserve les
annexes, en remappant leurs IDs et supports, sans modifier les fixtures
historiques. Test côtier utilise la vraie route de navigation existante.

Deux positions d'auvent indépendamment valides sur 98978, terrain réel
graine 42: (-22.5,6.75,0) dont le coin du toit recouvre le palier J2,
et (-25.25,6.25,0) clairement séparé. Les tests prospectifs exigent
refus réciproque du premier sans débit, acceptation des deux ordres
du second. Ne pas les annoncer GREEN avant l'exécution intégrée.

## Seams de résolution

1. **Monde**: J2 kit quatre pilotis+palier, rampe séparée, identité de
   surface, `playerFootHeight` et collisions J2 sans maximum global.
   Conserver exactes les collisions d'auvent, P1, déplacement d'établi,
   protection de voile/mission/docks. Plafond payé 100 inclut auvent
   ordinaire, kit et rampe; 101 uniquement la voile historique canonique
   ajoutée gratuitement à la fin. Aucun changement remboursement.
2. **Conflits réciproques**: `canopyAreas` couverture + couloir de
   travail réel et quatre pieds, contre union des rectangles J2
   palier + rampe + approche réservée, rotations same frame(-a),
   SAT assorti du dégagement de l'acteur, pas de rayon générique
   d'un meuble. Vérifier les deux ordres, attache rampe et démontage.
   `solidHit(s,...,raised=false)` du joueur J2 ne retire aucun pied
   d'auvent ni autre volume historique. La fonction cumulative
   `lastCrateApproachLost` doit aussi être appelée sur la vue
   prospective lors de pose du kit ET de la rampe: préserver la
   dernière approche d'un casier porté avec portes réversibles
   (aucun durcissement des carnets anciens déjà enclavés).
3. **Codec**: ordre unique côtier → angle → floor → canopy → J2.
   Ajouter J2 à toutes les reconnaissances v6/Cloches v7/8/9;
   conserver la stricte présence état/jeton et rejeter absence
   angle dès présence de floor/canopy/J2. Déterminer explicitement
   position future J4 (pas de jeton renommé). Tester suppression
   de chaque jeton, duplication, permutation; ancien angle-only
   historique inchangé. Actual 98978 old reader must report future
   and reject all J2 envelopes, sans écrasement d'octets.
4. **UI/renderer**: une seule famille/menu du cumul futur, une seule
   gestion accès au catalogue/compacture et mesure HUD. Conserver
   Lié/Libre, ancrage gagnant natif, P1 surface, déplacement. J2
   explicite mode séparé, kit/raccord et démontage réellement payés
   seulement sur aperçu exact monté et visible; reprendre la
   projection de fantôme J2 mesurée en portrait, jamais la géométrie.
   Conserver les deux slots asset (auvent et J2), retry URL distincte,
   late disposal, gate de proximité et original préservé.
5. **Qualification**: d'abord RED/GREEN native des tests prospectifs
   (renommer en `.test.ts` seulement après intégration). Ajouter
   scénario précis dernier accès casier porté contre kit/rampe;
   tests capacité 100+voile 101 avec auvent compris, old reader,
   navigation/mission, exactitude des supports. Full native/CI60,
   type/build et inventaire historique sans suppression. Puis
   navigateur PC/320/844 du cumul exact: J2, auvent/socket, P1,
   déplacement, ancres et menu; tester panne retry et reprise.
   Aucune publication, main ou production avant validation séparée.
