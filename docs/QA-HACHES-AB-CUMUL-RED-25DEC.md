# A/B haches cumul — première tentative RED, 25 décembre

Candidat authentique 736abc46d9e326c668b3c7474c3c4c80e09e9622 / arbre 2b80a9c7076bc6bf169846ba3181251800e75790. Dist 86 SHA vérifiés, test exact fc10d76a4b521f76612ef71fac5d84a5a09989ce (blob a7b0d1d1bea51a59baafb10bdffbadb19cc116c5, branche préparée e031201996071d276813fdeca3d16bb593741713). Aucun setter, aucune téléportation, vrai joystick, vrais achats carnet, 1 worker zéro retry. 

**RED** : test timeout 240 001 ms, durée session 244408,294 ms, 0 pass/1 unexpected/0 flaky/skip. ENOSPC simultané lors de l'écriture (trace tronquée, playwright context fermé), tmpfs mesuré 108 Kio libres. Le timeout total ne démontre ni régression gameplay ni impossibilité de perception, et aucun verdict A/B valide n'est revendiqué. SHA brut log e305a17462edfc61511abcc7c665c1dfa29601cd2abd93abe7b91d7264146c4a, SHA brut JSON 529411d74486dacb2caa8feb6a7e81122fd19d76ecd8f001ed19fcbf31fffa01. Journal et résultat normalisés ci-joints (chemins techniques privés omis).

## Résultat partiel vérifiable

Base réellement acquise, 9 impulsions tactiles, vraie sauvegarde Paiement bois33/pierre31/fibre37, corde18/planche16, aucun autre outil ; coord x5,582281677613588 z18,669827257236467, angle π/2, t479,43333333330656 sec jour sec. Capture originale 844×390 caméra normale avant/after position validées, aucun nœud/bâti à moins de 3m. Hache visible au côté du héros à cette échelle, très petite, mais cette vue n'est pas une preuve comparative.

I réellement achetée, 8 impulsions atteignent x5,4849563457271 z constant, angle π/2, t473,1333333333123. Une vraie image PNG complète a été écrite et vérifiée PNG, mais **mesure post-capture non obtenue** à cause du timeout et ENOSPC ; c'est une image partielle non admissible pour A/B. Pas d'essai II dans cette tentative. Les deux images sont originales et intégralement récupérées/décodables depuis le b64 :
- heros-lisibilite-base-normal-est.png : 334863 octets, SHA256 fa2bb7c58627b64cc22f08321271bfc75c99fc7d4a395f56fc3178e5c0614c55
- heros-lisibilite-I-normal-est.png : 335731 octets, SHA256 d57262354892182eb060d881ef2eacfda4cc3779e5f8f234210661dd01a3e22c

Après arrêt, les trois dossiers isolés appartenant exclusivement à cette expérience ont été déplacés vers volume workspace cloud et chaque fichier revérifié SHA256 avant/après, aucune preuve supprimée, tmpfs 270 Mio libres, workspace 1,5 Gio. Relance séparée autorisée une fois avec TMPDIR et sorties en workspace, trace désactivée pour éviter la saturation (aucun délai ou seuil modifié). **Ce document conserve le RED original indépendamment de la relance.** Ne pas présenter ces deux PNG comme un comparatif réussi. Aucun changement de jeu ni de production.
