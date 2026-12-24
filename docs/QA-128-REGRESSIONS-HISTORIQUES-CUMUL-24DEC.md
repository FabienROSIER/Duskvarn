# Cumul de corrections de recette historique .128 — LAB

Base exacte `8a26f13e463dfbe0f0be6dd4808775613c5a7943`, arbre
`70eefbb253df7075c333b2103453c81438e94d5d`. Version 0.1.128 inchangée.
Ne pas confondre les validations ciblées des branches isolées avec
une recette de cette combinaison exacte. Aucun déploiement ni modification
de la politique CI; attendre la base .127 publique réellement vérifiée,
les retests du cumul, la CI exhaustive et l'autorisation explicite.

## Deltas exacts intégrés

- `0013170b36f58bcfd67a7dc8cfc2d9e8a6a0f1ce` (parent086c) :
  `tests/foyer-allumage.spec.ts` et `tests/plancher-porteur.spec.ts`.
  Foyer 4/4 vrai navigateur sur086c, source du test inchangée;
  P1a PC 1280×720 sous 3 CPU 1/1 sur001317 (vrais clics après
  vérification visible/activé/hit-test, 80s jusqu'au reload,
  réserve30s stock/démontage). Ni pose, ni coût, ni chaleur,
  ni preuve sauvegarde/GLB/stock/dépendance supprimés.
  [RED puis foyer GREEN](https://github.com/FabienROSIER/Duskvarn/blob/3ac791a6c03c52a98cb3db6ec07cc3a624e39ed7/docs/QA-128-FOYER-P1-HARNAIS-24DEC.md),
  [P1 GREEN et trace réelle](https://github.com/FabienROSIER/Duskvarn/blob/d48add11641d8ffee60123508f74b0a9f8ab6e6b/docs/QA-128-P1-POINTER-GREEN-24DEC.md).
- `cdbc9c9`, enfant direct8a26 : `src/style.css` (seule modification
  du produit : réserver 50px en paysage pour une Pause44px + 6px
  de marge, sans recouvrir Fermer), tests appuis-palissade,
  arpenteur-ui, construction-catalogue-familles, ui-pictos et
  [diagnostic original](QA-128-AUDIT-INTERACTIONS-24DEC.md).
  [5/5 vrais contrôles sur source isolée](https://github.com/FabienROSIER/Duskvarn/tree/06db18ee).
- `249f7aa7`, enfant direct8a26 : **seul**
  `tests/titre-bac-cale.spec.ts`, interaction tactile véritable
  Réduire et assertions du plan Foyer/preview explicites; aucune
  modification de fixture ni dalles/coût/matériaux.
  [4/4 vrais contrôles sur source isolée](https://github.com/FabienROSIER/Duskvarn/tree/84f9995).
  Le script diagnostic, sa documentation et les autres changements
  de ce commit restent sur sa branche séparée, pas de changement
  des scripts de qualification, workflow, politique ni racine de confiance.

Tous ces fichiers source/test sont repris à l'octet près des SHA indiqués.
Seuls les documents de synthèse et feuille de route sont nouveaux.
Le correctif historique prix 140f est inchangé. Ni monde, ni jonctions,
ni renderer, ni GLB/asset, ni garde de sauvegarde changés. J2–J5, haches
et décor futurs exclus.

## Qualification cumulative

Les preuves ci-dessus sont réelles mais les cas restent à rejouer sur
le nouvel arbre combiné, particulièrement la coexistence des nouveaux
espaces Pause en paysage avec catalogue, auvent, déplacement, ancrage,
P1a et missions historiques. CI intégrale du cumul non exécutée à ce stade.

Contrôles locaux de cette combinaison : **863/863 tests natifs,
60/60 gardes CI, typecheck + build OK, inventaire Playwright 583/583
identités égales et 192 fichiers.** 80 fichiers dist. Manifeste de
base8a/001317 `70ea26f8438fbfd5a5edaa887e55bad64730b3245c31ba2cd7eafdc195d599b1`;
cumul `9037eb9c04652c4158037f51a4e9d8863d16957d240fff0f10b411d8cc2c469e`.
Seule modification de source : CSS7 lignes (blob
`41adb591fa3163cfb7cb31251b71395e56494519`), renomme CSS et 29 chunks JS
par propagation des références Vite ; tous les noms d'assets non JS/CSS
et leurs tailles de build restent identiques, sources d'assets inchangées.
Le blob test prix hérité140f est `9eacc04214fbbbb0cc36589ba9173bc08b34366d`
avant/après. Pas d'exécution navigateur du cumul dans ces contrôles.
