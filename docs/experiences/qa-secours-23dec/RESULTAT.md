# Qualification indépendante — secours Mur I, potager et scierie, 23 décembre 2026

Source distante contrôlée: bcfb8361c838444fed47dffc445219be146adfba, arbre d17b678ee3ae4d11b0aade9001fbcb9078ea9582. Le clone local (commit c0901f9) a exactement cet arbre, git diff vide. Dist déjà construit dans ce clone. Aucune modification du produit ou des tests.

Commande: npm exec -- playwright test tests/mur-browser.spec.ts tests/potager-browser.spec.ts tests/scierie-browser.spec.ts --workers=1 --retries=0 --output=/tmp/dusk-qa-fallbacks-results
Chromium cloud, port local 49990. Sortie code 0, 9 passed (2.8m), last-run status passed, failedTests [].

| Cas | Durée | Résultat |
|---|---:|---|
| Mur I repli Rivage et retry | 25.3s | PASS |
| Mur I tactile rotation et extension, retard | 12.9s | PASS |
| Mur I double refus, no paiement puis pose | 15.8s | PASS |
| Mur I ancien, pause et reprise volontaire | 9.5s | PASS |
| Potager pose tactile, maturation et récolte | 18.6s | PASS |
| Potager panne ancien, pause, retry et lin | 23.6s | PASS |
| Scierie pose et débit, lot mûr, reprise | 24.0s | PASS |
| Scierie refus, no débit, retry et mouvement réduit | 31.8s | PASS |
| Scierie ancienne transport suspendu, timeout, gel, retry et lot intact | 5.7s | PASS |

Trois captures inspectées : mur portrait visible, scierie portrait active réelle, pause paysage sur modèle indisponible avec reprise visuellement désactivée, action retry et sauvegarde/export disponibles. Les JPEG archivés sont réencodés de PNG des scénarios réels. Aucun test humain ni recette intégrale ; GO qualification ciblée labo, pas de publication autonome. Pas de modification DA ni garantie rétroactive de provenance des anciens modèles.

SHA256 des 16 captures PNG originales :
- 05-scierie-retry-reduit-pc.png cc2df21c6aaee58a41eb4c3812fb8989e3ca43a12a3cba4a354411625ad15099
- 04-scierie-prete-paysage.png 9fa6fae56a5878e20f4e909d695b6006baf417e46ac5dbe2515696180c37663a
- 03-scierie-active-portrait.png 144d3431d3b974d1b61c92c529e71325820da0752f18632ed883b807d959a795
- 02-scierie-vide-portrait.png e2cf45f59ffcbecda2eb943a9da762a2eeee1327b4a43c3eb3574a72bcc72738
- 01-scierie-apercu-portrait.png b096170e619be2d0c0b55bc6db2729e0e55b800c72b9d0ce95c22f9a47e88b31
- 07-potager-lin-mur-portrait.png 05f962cf56c12146c5b76a86fb87722624a26aab024351c4c1959670da615fe1
- 06-potager-lin-pousse-paysage.png b0913606493b29a340e90f5af604c2ee79890f8cea6db4fe0ca81afea722d7fd
- 05-potager-pause-indisponible-paysage.png 985cb600b332cd07749c7f714155fb4510d0c6f2c37cab253ed9f400e32b51df
- 04-potager-baies-mures-paysage.png 264b1560654c50e365c0793478cdef2d9fd1e5cab4eeeef28e90b53fb7156a03
- 03-potager-baies-pousse-portrait.png d28ba82c9a9c292be5f954da1d35ce1311beaf2e096641d8b91a8515efdc71f8
- 02-potager-vide-portrait.png 350f860015ddf86220a72afc8789d0a43354351bd038bc094bb19b01c014117a
- 01-potager-apercu-portrait.png 7847b3df16ba4adbdfde191781e0ae93e58dd0949dd8d9cf28f2571b34fdedbe
- mur-portrait-deux-panneaux.png 44f08971a6af76a956b0bf0fb86d49ae1743fbc10af4c32f0c487e8b6abae240
- mur-portrait-premier-et-extension.png e4fcb87ed28adba5ce53a75cb6c34731452de77c3f76b52cee53fedc55741b7a
- mur-deux-panneaux-blender-pc.png bb0b3fc6500d600cd27fb596c2ac38e623c80b303571bcc0a746139d697761cb
- mur-deux-panneaux-secours-pc.png 78d15c1ec2a73079c16b62e62023d2c19f7da301e32cea1aeef693ffbda18b7c

Captures JPEG archivées (SHA256) :
- mur-portrait-deux-panneaux.jpg ac0f3f285d8b4e2dddb943484765dc1c53c3fdc08aba7ffe0ab4a71f429007f3
- 05-potager-pause-indisponible-paysage.jpg f23e4bc962213678fcd79b8f726f76a59ec0ba8aa9a26ed885d44840fcf4a5f8
- 03-scierie-active-portrait.jpg d10c73363010710e60aa55135d45b6f52346e434351d5c540ae7e6406dafbfb7
