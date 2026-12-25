# Archives originales, aucune retouche
Les 24 PNG 844×390 natifs, 24 crop PNG 80×100 pixels exacts et 12 mesures + le rapport (61 fichiers) sont conservés sans modification dans l'archive tar.zst. Elle est scindée en dix morceaux base64 parce que le connecteur GitHub crée des blobs texte seulement. Pour reconstruire dans un dossier de consultation neuf :
```sh
for i in 00 01 02 03 04 05 06 07 08 09; do base64 -d part-$i.b64 > part-$i; done
cat part-{00,01,02,03,04,05,06,07,08,09} > captures.tar.zst
sha256sum captures.tar.zst
zstd -dc captures.tar.zst | tar -xf -
sha256sum -c SHA256SUMS.txt
```
SHA256 archive **6cddb318aabca13b87c0ca0c8c1065ac2b11c95127212381307ec857a35f408e**, 4 382 998 octets. Vérification réelle locale de chaque fichier extrait identique à l'original avant scellage. SHA256 des morceaux binaires dans ARCHIVE-PARTS.txt. Aucun agrandissement ni montage; crop réel 80×100 sans resize, pas un remplacement de la vue entière.
