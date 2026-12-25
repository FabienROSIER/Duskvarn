# Captures originales synthétiques
Les trois images PNG originales inspectées sont encodées en base64, sans redimensionnement, compression nouvelle ni retouche. Le connecteur GitHub ne crée que des blobs texte ; le fichier b64 est la preuve réversible, pas une image nouvelle. Pour chaque capture, décoder par exemple `base64 -d pause-detail-II.png.b64 > pause-detail-II.png` puis vérifier SHA256 du PNG.

- quatre-batis-II-production-mobile.png : 323911 octets, SHA256 138a11d600bb6d3014eb0490a6be0a445e94e2c7d2a1106f52652332b610312a
- pause-detail-II.png : 80823 octets, SHA256 bd2d7bcdc23a57ae33be2eeaaa6581b7e50a67c3283e1e702f2b5fd88b259ee1
- pic-lever-jour.png : 141337 octets, SHA256 657b3467e61cfc840aed903d8cf8fc1ffd9e4ff1c7ecaf0b3213a4f99f5d8f31
