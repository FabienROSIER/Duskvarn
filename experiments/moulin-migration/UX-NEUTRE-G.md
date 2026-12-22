# Moulin des relais : confort après l’essai neutre G

Retours de l’essai neutre G (archive 42ca4…) : moulin trouvé sans instruction ; « Monter dans une copie » et « Module Blender prêt » parlaient de technique plutôt que du geste. En portrait étroit, le défilement de la carte emportait Fermer hors de l’écran.

- « Installer le moulin » ne fait qu’ouvrir la confirmation. Le prix demeure visible sur le bouton de confirmation ; une explication placée immédiatement avant lui dit qu’une nouvelle sauvegarde contiendra le moulin et son coût et que le carnet d’origine et son secours restent intacts. Le bouton est associé à ce texte ; changer le casier annule la confirmation, comme avant.
- « Moulin prêt », « Chargement du modèle du moulin… » et « Modèle du moulin indisponible » distinguent bibliothèque prête, chargement et panne réelle ; seul le dernier propose un réessai. Avant l'installation, un modèle indisponible interdit toujours le paiement. Le panneau technique Pause n’est pas modifié.
- Dans la variante migration, en portrait étroit uniquement, la carte a une zone de lecture défilante distincte de son en-tête : Fermer (44 px minimum) n'est plus entraîné par le défilement et ne recouvre ni onglets ni stocks. Le même bouton, les mêmes destinations et le retour de focus demeurent. Hors de ce LAB, le DOM n’est pas modifié ; dans les vues non concernées, l’enveloppe n’ajoute aucune boîte de mise en page.

Le moteur, l’économie, le format et les transactions n’ont pas changé. Aucun changement dans le runner G ni sa branche ou son état de reprise. Les essais G/H sur l’ancien build restent comparables ; cette variante est une passe UX ultérieure et n’est pas publiée.

Preuve déterministe : deux tests de panneau en échec avant correction (libellés exacts), puis 2/2 verts, ainsi que les 14 tests migration. La recette tactile existante conserve le contrôle des octets origine/secours et de l’unique écriture payée ; en plus, elle vérifie le libellé et l’explication de consentement. Un nouveau parcours 320×480 balaye réellement les stocks au bas de la carte puis touche Fermer sans repositionner le bouton. Exécution Chromium à faire après libération d’un créneau ; le test est recensé, pas annoncé réussi.

Vérifications sans navigateur : 639/639 natifs, typecheck et build du mode migration verts, 6 parcours de migration recensés (5 conservés, 1 ajouté).
