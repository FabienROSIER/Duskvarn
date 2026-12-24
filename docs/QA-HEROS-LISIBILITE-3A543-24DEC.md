# QA LAB haches lisibles — preuve d'intégration, pas verdict universel de lisibilité

Candidat futur isolé `3a543e0328ba573f1c4846935b6453ab5e87ee9b`, arbre `5a87957c76ceb8a0f31060548c1b3202fbc6c63e`, art parent `a5e14fb51a9a2923d0017ab4d0b636a3b9c6b3b9`. Checkout détaché et propre, build TypeScript/Vite réussi, 819/819 tests CPU. Chromium Sparticuz 158 cloud `/tmp/chromium` avec SwiftShader, `FONTCONFIG_PATH=/etc/fonts LD_LIBRARY_PATH=/tmp CHROMIUM_PATH=/tmp/chromium DUSK_TEST_PORT=49277`, `npx playwright test tests/hero-upgrade-native.spec.ts --workers=1 --retries=0`. Aucun ordinateur personnel, aucune sauvegarde utilisateur ; seed synthétique 42 uniquement.

## 4/4 navigateur, un lancement exact

| Scénario tactile | Résultat |
| --- | --- |
| Acquisition réelle base → tranchant → hache II, pic II, veste II, persistance, URL du seul nouveau pack | PASS 44.0 s |
| Pack refusé : équipements possédés et gestes préservés, achat visuel neuf bloqué puis retry unique | PASS 16.5 s |
| Hache I possédée, GLB de base refusé : vraie reprise, récolte et geste de frappe | PASS 10.4 s |
| Hache II possédée, GLB de base suspendu : vraie reprise, récolte et geste de frappe, échec tardif sans régression | PASS 10.7 s |

Total 4 passed (1.4m), aucun retry de test. Le build ne contient que `heros-lisibilite-DG1XEDOF.glb` (191344 octets), pas l'ancien pack d'amélioration. Le vrai GLB de base n'a pas été modifié. Le CPU vérifie le nouveau contrat de dimensions/triangles, l'ancien pack rejeté, les triangles et UV canoniques normalisés du Pic/Veste inchangés, et le montage exclusif de la vraie variante. L'asset est celui de la [planche et du lot Blender](../art/heros-lisibilite/README.md).

## Captures originales, caméra normale 844×390

| État réellement acquis dans le carnet | PNG non retouché |
| --- | --- |
| Hache base | [base](proofs/hero-lisibilite-3a543-24dec/equipement-base-mobile.png) |
| Tranchant renforcé I | [I](proofs/hero-lisibilite-3a543-24dec/tranchant-renforce-mobile.png) |
| Hache II, pic II, veste II | [II](proofs/hero-lisibilite-3a543-24dec/equipement-II-mobile.png) |
| Hache I possédée malgré abort de base | [abort](proofs/hero-lisibilite-3a543-24dec/hache-amelioree-abort.png) |
| Hache II possédée malgré transport base suspendu | [held](proofs/hero-lisibilite-3a543-24dec/hache-amelioree-held.png) |

Les trois acquisitions ont eu lieu depuis les vrais boutons du carnet, aucun remplacement de l'état après le lancement ni zoom d'étude. Le personnage reste autour de 40 px de haut à ce cadrage. Le soleil est dans une même tranche de jour, mais les captures ont été faites à des instants proches, non strictement égaux. Le héros est devant un établi placé du côté de la main : celui-ci et le corps masquent en partie la tête de hache. La différence visuelle I/II est difficile à lire dans les captures frontales. Les deux autres PNG sont à côté d'un pin, également susceptible d'occulter le héros. Ces images **prouvent l'intégration et l'acquisition testées, pas une lisibilité instantanée universelle**. L'étude Blender de surface projetée et de dégagement ne remplace pas un A/B en jeu. Le protocole complémentaire prévu utilise une vraie marche après chaque achat jusqu'à la même clairière, cadrage/heure/angle identiques, sans zoom ni halo artificiel.

## Empreintes PNG

bd102efb7268077f49b4a7ddaa21356ab02b1350298280fed508f5bba2b1f5f5  equipement-II-mobile.png
dce57d9d8d4c28b99744c531a383cc1d8a2a0a8684d1d8653ee818ca9ba43132  equipement-base-mobile.png
f4b4bfc677b4ca2213ab9178e64c152c2df29f28ad6d3a487fc03960c05f4c63  hache-amelioree-abort.png
abf01fe992f053caed3f22210c65d08c11a46809eac68409ab7f1d2820a06e05  hache-amelioree-held.png
bdb609506b631cab3c6a17c0013f958dbddb14ca9a630db8f61285872794254e  tranchant-renforce-mobile.png
