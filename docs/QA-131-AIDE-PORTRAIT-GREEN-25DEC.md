# .131 — correction aide portrait : recette réelle GREEN 3/3

**LAB uniquement, 25 décembre 2026.** [Diagnostic RED CI, preuve de correction et parité CPU](QA-131-AIDE-PORTRAIT-RED-25DEC.md). Source exacte test-only `4e0c3ef8928417bb50c8494741a232a53d7c6f20`, arbre `a1e54edf3094ef12efe5876193f876b0bdc3e28f`, parent candidat PR127 `35682c22d8cd8fd197cf87f9c374f2a3f42ab591`. Aucun runtime, test supplémentaire ni CI touché. Ce document n'est pas une recette intégrale 620.

## Échecs conservés

Deux RED authentiques du shard3 run51748479578 (attendu8/reçu9) scellés dans le diagnostic précédent. Le premier rejeu local après correction, CPU4 seul, 1 worker, 0 retry, trace off, a franchi le contrôle exact des neuf boutons et les premières assertions d'aide (rectangle panneau x94/y284/l218/h276, point tactile « scene »), puis **Target crashed** à `locator.boundingBox` sur le huitième bouton. Échec portrait 45,8s, 2 tests non exécutés ; aucune cause de crash affirmée. JSON brut SHA256 `00c0f8eb31460f27c8823ef50f5df4953ec0b0e5bb7f7290a9981d661ae365af`, log `d0dc6cf5e97a645c41aee7b93648ac30c0993acac7f032879c63282015bf3857`. [JSON expurgé des chemins techniques](proofs/qa-131-aide-portrait-25dec/browser-crash.redacted.json). Le crash et ses 2 absences ne sont pas assimilés à la réussite suivante.

## Seule relance autorisée, sans changer le test

Chromium cloud (exécutant authentique / SwiftShader), Vite preview du dist exact, CPU5–8, 1 worker, zéro retry, max-failures1, **trace off** (les deux vraies traces CI RED sont déjà préservées ; économie de ressources locales, mêmes délais/gestes/assertions). Démarrée 25/12 08:35:45 UTC ; exit0. [Journal](proofs/qa-131-aide-portrait-25dec/browser-green.log) et [rapport JSON expurgé des chemins techniques](proofs/qa-131-aide-portrait-25dec/browser-green.redacted.json). **3/3**, durée 54 638,444ms, 0 skip/flake/fail/retry et 0 erreur globale.

- `c1a171db84369f9b74f6-e10687f6275748b7d96b` portrait320×568 : 23 099ms, neuf vrais boutons exacts, quatre familles et bonnes identités, cibles≥44px et layout, non-recouvrement, défilement et gestes tactiles, vraie pose d'établi Blender et vrai Pic dans le carnet. Rectangle 94/284/218/276, point tactile « scene ».
- `c1a171db84369f9b74f6-19df6e4e845327cdf684` paysage844×390 : 13 793ms, aides potager/scierie, non-recouvrement, fermeture et fabrication accessible.
- `c1a171db84369f9b74f6-dbc80c1c63337dd4feb3` bureau : 13 469ms, foyer/mur/toit, activation clavier, stock inchangé et aucune pose.

JSON brut SHA256 `47c6933dff6695a4048363094a154fd4282f510f3d719a3eff5ffc943a23e464`, log brut `98a38d4b79ce2a9aa3ba1770544d8ee22b19a8f4897adceed073c14c849c394b`. Les résultats, IDs, ordres, timings et messages d’erreur des reporters restent intacts ; seules chaînes de chemins privés normalisées.

Captures originales (preuve SHA256 locale, non nécessaires pour répéter le test) : `etabli-portrait.png` 24a2ba3bd695b5cfdc8660e22496eb9e76344a69c831e64283f3dd01e260397b, `etabli-portrait-aide-defilee.png` 5b635d331f05fcf2461450bb51285c276e98bcdc3db73b25063a40f449e1153b, `potager-paysage.png` 8cae218b0e4628448e5c117f37953c107700309388c81e5b8b113f9873a3d274, `toit-pc.png` 4e731f6fb5cb6bf0f21d4dffe5ddedfbb2b58bc81774ba181a93995c84e9a777. Le dist avant/après est égal sur 83/83 chemins et SHA256 au manifeste staging `ffae39250377aae2e9e3738f7ecc71bcab8fc1726ffe75c23972a5ddd1d90d71` ; build et inventaire620/199 de la preuve CPU antérieure restent exacts.

## Propagation obligatoire des assertions

Les staging .132 `94526c72f1d3e14de3d673cd40b00cd4ac92438d` et .133 `16d0f2db983d228ae0ca0777189e85bacba8a181` portent le même ancien blob test `36587ec4bfd7b9a0fc6226a4ce1a21e288918437` et le même catalogue `39a845e37083f5d69e78784b203979598556b815` que le candidat .131. La fenêtre II est un upgrade Camp, pas une recette supplémentaire dans Parois. Le bouton conserve id `fenetre` et aria-label « Mur à fenêtre I ». Lors des futurs reparents, transporter le blob test corrigé exact `7aab71823b331c480796fba9c0b9e24773bb4d86` et les preuves, ne pas restaurer l'attente8. Comparer le delta ciblé, requalifier 629/634 titres et le dist (ne pas prétendre que la nouvelle arborescence exacte égale l'ancien staging si elle inclut ce test). Toute évolution ultérieure de menu doit actualiser des listes exactes, pas soustraire une assertion.

**À la décision du coordinateur :** proposer head corrigé de la PR127 draft, gate intégral nouveau obligatoire avant fusion. Ce lot n'a pas déplacé la PR127, ni modifié main ni la publication.
