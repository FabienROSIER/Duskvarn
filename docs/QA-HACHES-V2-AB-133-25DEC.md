# QA LAB — Haches V2 .133 : comparatif réel et régressions historiques (25 décembre 2026)

- Source V2 runtime `e63c6366b980812b7522443dcbb311a65bd5a20b`, preuve native `35ddafcd0fea1e2677069c4203e22401bcebd87c`. Référence .133 staging `16d0f2db983d228ae0ca0777189e85bacba8a181`. Harnais test-only `99684da4d1a5f9854db6710a3a7c906aaa741c12`, tree `e58245743d42eb3fd8ea7144f661548d4dcd646e`, protocole et fixtures jointes à ce parent.
- Avant ET après tests : dist86 référence manifeste SHA256 `0464efab949623459170d4a6d0e1e339bbb61eef8b39d424084c73cb3c848aa6`; dist86 V2 `1b64583e007b8626ae49d4fcf8e57cbbb3673f8967eaf3ce90b7197fa6dcfdac`. 86/86 fichiers chacun contrôlés SHA256 exact. Les deux packs réellement demandés sont `heros-lisibilite-DG1XEDOF.glb` et `heros-lisibilite-v2-KttZYILX.glb`.
- Chrome cloud /tmp/chromium, SwiftShader, même CPU5–8, un worker, 0 retry, trace off (captures explicites et JSON conservés), max-failures 1; pas de modification runtime. Tests de capture réels 90 s/cas, autres timeouts historiques inchangés. TMPDIR espace de travail. Comparaison réelle avant et après sur même fixture native payée, stock initial synthétique explicitement 40/40/40, vraies actions place/assemble/step et marche native, import via bouton carnet, Reprendre normal, ni setter navigateur de monde ou position ni téléportation ni horloge injectée. Vue jeu normale réduite, 844×390, même caméra, même orientation et position, lumière t499–503; pas de zoom artificiel. Avant capture, vrais frames rAF >=2 et 240ms pour laisser animation 150ms se stabiliser. Deux images par pose, six poses par version (base,I,II × est,face).

## Résultat technique (6/6 PASS)
Référence 3/3, durée 132186.189ms, JSON SHA256 `63abb70440033340156420d939ae94daa9db2215b3f93310ba71398ebe6003fb`; V2 3/3, 85045.949ms, SHA256 `9b27e2e84eb6b55819f0253bbaf666c9823824703240e1cfb2fd9cda92afa4e3`. Zéro absent, skip, flaky, échec, retry et erreur page. 24 PNG originaux, 24 crops strictement 80×100 pixels, 12 mesures natives. SIX fixtures bit-identiques entre versions; les 12 paires répétées crop pixels **identiques**. Les 4 PNG entiers base (2 poses ×2 répétitions) V1/V2 sont bit-identiques. Aucun pixel de base ne change. Les 12 rapports conservent les coûts, stock/réserves, positions/angles, requêtes de modèle réellement chargé, t et empreintes des screenshots.

## Résultat perceptuel (limite assumée)
Pixels dont différence absolue max composante RGB >8 /8000 crop (nul écart sur répétitions, base exacte):

| Comparaison | Est V1→V2 | Face V1→V2 |
|---|---:|---:|
| base/I | 43→78 (+81,4%) | 43→100 (+132,6%) |
| base/II | 48→92 (+91,7%) | 62→113 (+82,3%) |
| I/II | 40→45 (+12,5%) | 59→51 (−13,6%) |

Les régions changées couvrent aussi le bras déplacé par 10°, **pas une segmentation de la tête**. Le nouveau port et le changement de contraste jade sont observables dans les crops natifs. En vue entière normale 844×390, le joueur reste petit : base→amélioration plus différenciée, mais niveau I↔II n'est pas identifiable au premier coup d'œil avec certitude. Pertes visibles en orientation face ; aucune promesse abusivement extrapolée. Pas d'étude utilisateur ni autre éclairage/pose réelle ici; résultat seulement sur ces deux orientations réduites. Proposition UI complémentaire badge Frapper/Pause, indépendante du modèle/candidat, pas de patch dans ce lot. Les PNG entiers et crops effectivement inspectés, aucun agrandissement dans les planches de contrôle. 

## 12 régressions historiques V2, toutes PASS
Durée 217104.554ms; zéro absent, skip, flaky, échec ou retry. Liste exacte dans [list.log](qa-haches-v2-regressions-133-25dec/list.log) : cape chargée/refusée/tardive (3); Pic/Cape I abort/held et Pic/Veste II montés sans art I (3); carnet hache base/tranchant/II persistante, panne pack + retry unique, hache possédée transport base abort/held (4); vrai basalte deux gestes pic, refus GLB geste secours (2). [JSON réel](qa-haches-v2-regressions-133-25dec/result.json) SHA256 `011929a9095cbb49d399d5a35668537e62c1427cb84288ebc0242db53e5f8662`; [log brut](qa-haches-v2-regressions-133-25dec/run.log) SHA256 `d12108ee2e82d8968b42a0b8d7a1f3408373432e4318c3548fbb6c31969fb1aa`. Ces historiques utilisent leurs fixtures historiques préexistantes, distinctes du comparatif natif sans setter; ne pas prétendre qu'ils remplacent la suite globale 634/201, non exécutée ici.

## Archives authentiques reproductibles
Les morceaux sont de vrais blobs binaires; concaténer dans l'ordre numérique, vérifier SHA256, puis extraire avec zstd/tar depuis la racine d'un dossier vide. Les manifestes SHA256 énumèrent les chemins dans l'archive. A/B 83 fichiers : 9 259 366 octets, SHA256 `b084a9ce9a471043b7aafa3a18da07a1b360ca70d56337b7b26bfca93c31a503`, 21 morceaux dans [qa-haches-v2-ab-133-25dec](qa-haches-v2-ab-133-25dec/), manifest SHA256 `04a0f27c9487e8c91e6187d8445e69ab3be527f978b8864042dde4252860d7c4`. [Mesures pixels brutes](qa-haches-v2-ab-133-25dec/pixel-measures.json) SHA256 `86fd66353be43e320f2a5db2137ab9f1ecdbfff40587965896ac05bc46922bef`. 
Régressions 27 fichiers (23 PNG + journaux/JSON), 3 054 630 octets, SHA256 `1fdb6d6ea82ea0fd561607e0b32d4e86bd612340f19cdd434d5368a7b089bce0`, 7 morceaux dans [qa-haches-v2-regressions-133-25dec](qa-haches-v2-regressions-133-25dec/).
```sh
cat docs/qa-haches-v2-ab-133-25dec/part-* > ab.tar.zst
sha256sum ab.tar.zst
zstd -dc ab.tar.zst | tar -xf -
sha256sum -c docs/qa-haches-v2-ab-133-25dec/SHA256SUMS.txt
cat docs/qa-haches-v2-regressions-133-25dec/part-* > regressions.tar.zst
sha256sum regressions.tar.zst
zstd -dc regressions.tar.zst | tar -xf -
sha256sum -c docs/qa-haches-v2-regressions-133-25dec/SHA256SUMS.txt
```

Pure preuve ajoutée à la branche LAB test-only. Aucun changement de jeu, prix, carnet, missions, version, modèle ni main.
