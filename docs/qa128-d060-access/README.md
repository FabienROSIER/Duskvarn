# Recette navigateur ciblée — protection du dernier accès P1a

Candidat exact **d0606478951f60bec571bf57e145be9250dcb476**, arbre **bb8be47d2f47ac2eaebc7e894f52baa608cf98ec**. Clone cloud neuf, npm ci puis npm run build réussi ; source inchangée. Chromium 158 cloud @sparticuz, /tmp/chromium, FONTCONFIG_PATH=/etc/fonts et LD_LIBRARY_PATH=/tmp. Une seule ressource navigateur, aucun retry.

Exécution 2026-12-24 08:24:22.818 UTC, **2/2 tests passés**, 30.363 s, zéro skip ou flaky, zéro erreur page. Commande :

`CHROMIUM_PATH=/tmp/chromium FONTCONFIG_PATH=/etc/fonts LD_LIBRARY_PATH=/tmp DUSK_TEST_PORT=49339 npm exec -- playwright test tests/plancher-porteur-acces.spec.ts --workers=1 --retries=0 --forbid-only --reporter=list,json`

- PC 1280×720 (16.6 s), portrait tactile émulé 320×480 (9.4 s).
- Fixture synthétique : square, casier porté et trois murs réellement posés/payés via le moteur, une unité de bois déposée ; aucune injection après entrée dans le jeu. Le joueur sélectionne le mur et confirme réellement.
- Aperçu et confirmation donnent le même texte « Laisse un accès praticable au casier. », aperçu refusé, bouton non primaire, aucune modification des ouvrages, sac, stock, serial ; annulation fonctionne.
- Captures authentiques : sur PC le casier au milieu des trois vrais murs et le quatrième mur en aperçu rouge sont visibles ; en portrait le refus/raison/commandes sont lisibles mais la zone haute du HUD masque encore une partie de l'enclos. Ce n'est pas une démonstration exhaustive d'ergonomie de tous les champs.
- Le lot source avait déjà **831/831 CPU**, typecheck et tests natifs de récupération d'un ancien carnet/enclos, ouverture de porte, voile gratuite des deux ordres et Cité. Pas de nouvelle preuve navigateur spécifique à la voile dans ces deux tests. Les preuves ciblées antérieures pour 414e410 et 451bbc2 restent distinctes ; pas de qualification exhaustive du futur .128.
- Aucun carnet brut ou utilisateur publié, aucun recours à un ordinateur personnel, aucun changement de main/production.

- [desktop-refusal.png](desktop-refusal.png) — SHA256 `f1c42cda91de0ad9913587767f2deaeaf5863870b5f2493515c502159924e6aa`
- [portrait-refusal.png](portrait-refusal.png) — SHA256 `88b23bd5c988f0a5d6dc64a3eac96b35b3063546dfb0dfc5818490f2c6c9401f`
