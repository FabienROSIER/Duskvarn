# Duskvarn 0.1.127 — publication et vérification publiques

**Version .127 publiée et vérifiée le 24 décembre à 12 h 15 min 52 CET.**
[Jouer à Duskvarn](https://fabienrosier.github.io/Duskvarn/?v=ddda6493).
Fabien a transmis le lien du jeu publié lors de cette confirmation; ce
message confirme l'accès au lien, pas une recette sur son téléphone
personnel. Toutes les vérifications ci-dessous viennent du cloud Dot.

Source de production exacte `ddda6493707a36151892bd7137e66332d7bf50a3`,
arbre `ad249e63348fe61aa5942d26dfaa9235f395a6e6`, identique au
candidat `140f875f9b5ed419fe295d972ac49759c77c02e9`.
Le parent de production est l'ancienne .126 a0edd6e4. Ce document est
un archivage séparé, aucune mutation du jeu, des modèles, des carnets,
des versions ou de la CI.

## Qualification de production, pas seulement une préqualification

[Run production 51563948370](https://github.com/FabienROSIER/Duskvarn/actions/runs/51563948370),
événement push, tête ddda exacte, **success**.
794 tests natifs, 60 contrôles CI; [gate de vérification](https://github.com/FabienROSIER/Duskvarn/actions/runs/51563948370/job/159395442028)
réel 555/555, lots 187/177/191, durées navigateur2336/3123/3003s,
zéro fail/skip/flaky. Ligne observée à11:12:28.1843304Z.
[Préparation Pages](https://github.com/FabienROSIER/Duskvarn/actions/runs/51563948370/job/159395686863)
success11:12:45Z, [déploiement](https://github.com/FabienROSIER/Duskvarn/actions/runs/51563948370/job/159395825498)
success11:13:08Z (fin du job API UTC; déploiement effectif11:13:07Z).
Artefact Pages `17762074804`, nom github-pages-1, ZIP4868047 octets,
SHA256 `98185940df28e810024e80a360b03bafd1e2c8e69800bad4371f5d631eacbbbe`
indiqué par l'API et confirmé sur le ZIP réellement téléchargé.

## Les octets HTTP servis sont les octets validés

L'artefact Pages CI a été téléchargé et contrôlé. Le manifeste de
80 fichiers du CI a été comparé aux 80 réponses HTTP réellement
récupérées sous /Duskvarn/ : **80/80**, 9956456 octets, tous les SHA
égaux, `build.txt` contient ddda exact. Les deux manifestes originaux
sont conservés [CI](proofs/127-public-24dec/SHA256SUMS) et
[HTTP public](proofs/127-public-24dec/SHA256SUMS-public), octets
strictement identiques, SHA256 de chacun
`de3c660938e3b9f7d4d52a1c851c8eed24d16abfc934d3ba205ee1fe3e37325e`.
Le contrôle a été répété après les smokes : [80/80 OK](proofs/127-public-24dec/smoke-post-manifest.log).
Cela exclut une confusion entre un dist local et les fichiers réellement
publiés; pas de nouvelle compilation présentée comme preuve publique.

## Smokes des octets publics vérifiés

Chromium cloud, un worker, zéro retry, 3 tests de vraie interaction
avec les octets publics récupérés et validés, aucun échec, skip ou
flake. Durée réelle84.470s, début11:14:08.852Z.

| Cas | Durée | Captures originales |
|---|---:|---|
| Carte tactile en mer : indisponibilité jusqu'au chargement du vrai canot, puis reprise | 7.567s | [chargement](proofs/127-public-24dec/canot-chargement.png), [reprise](proofs/127-public-24dec/canot-reprise.png) |
| Angle lié en portrait, retour libre puis pose et reprise | 17.039s | [angle](proofs/127-public-24dec/angle.png) |
| Pictogrammes plans, recettes, camp 320×480 | 55.473s | [plans](proofs/127-public-24dec/pictos-plans.png), [camp](proofs/127-public-24dec/pictos-camp.png) |

[Journal original](proofs/127-public-24dec/smoke.log),
[rapport compact sans chemins privés](proofs/127-public-24dec/smoke-summary.json).
SHA256 JSON brut `1a6acf773dc8eaacd1130b93f8014fd2d2e852368cca5d6afcc0fa5b4a87af99`,
journal brut `2ef9d4aa7359314e8cda4dad791a8803622e8acda3e5e3866b5ed70e0f1c2f8f`.
Le JSON brut contenant des chemins de l'environnement n'est pas publié;
les titres, durées, statuts, retry et compteurs exacts sont extraits
dans le rapport compact.

**Verdict : .127 publique, exacte, 555/555 en CI et 3/3 smokes.**
Ne vaut ni mesure de performance sur téléphone physique ni test de
longévité humaine. .128 reste un lot séparé en laboratoire, à qualifier
intégralement avant toute publication.
