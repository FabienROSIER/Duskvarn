# P1a — optimisation de harnais confirmée sur 3 CPU

Source LAB testée `0013170b36f58bcfd67a7dc8cfc2d9e8a6a0f1ce`,
arbre `35257434b0c49d2f41dac299144c4c3c730a57e6`, parent
`086c6b8f3db9cf3876e4db0e1717523e6a099d6a`. Ce n'est ni une publication
ni une qualification globale. Le seul fichier changé est
`tests/plancher-porteur.spec.ts`: vraie souris PC1280 exclusivement,
centre du bouton défilé si clipsé, présence/visibilité/activation et
hit-test du DOM, puis véritable clic. Aucun clic DOM simulé, aucun état
jeu injecté après boot, aucun coût/GLB/hauteur/reload/carnet/stock/démontage
ou assertion d'erreur supprimé. Autres tailles inchangées. Limite80s
jusqu'à l'égalité après reload, réserve bornée30s pour le reste (inchangé
depuis086c).

## Résultat observé

Chromium cloud logiciel, taskset -c 0-2, 1 worker, 0 retry, trace on,
1280×720. **1/1 GREEN**, test1.3m, total1.4m. Baseline8a26 RED80s;
086c RED110s sur cette contrainte; voir preuve séparée
3ac791a6c03c52a98cb3db6ec07cc3a624e39ed7. Foyer 4/4 GREEN déjà vérifié
sur086c, fichiers foyer inchangés.

Chronologie réelle (horloge relative de la trace Playwright) : preuve
de reload égale puis accès carnet57.47s; dépôt clic68.92s et lecture
69.86s, retrait clic71.93s et lecture73.14s; démontage puis confirmation
80.47–81.12s; lecture dernier bâtiment81.74s; bouton Déclasser le
plancher redevenu activé82.37s; assertion erreurs[] terminée82.579s.
Trace ZIP valide, 22 735 308 octets, SHA256
`6b3f82bbcdba59914a6b203a0ff632e863a0e46cf6f168695e2f420bcd449e4e`.
Zip brut conservé localement, non publié en raison du volume.

- [Preview original](proofs/128-p1-pointer-24dec/avant-pose.png)
- [Pose originale](proofs/128-p1-pointer-24dec/apres-pose.png)
- [Dernière frame réelle de la trace](proofs/128-p1-pointer-24dec/demonte-final.jpeg)
- [Journal original](proofs/128-p1-pointer-24dec/green-3cpu.log)
- [Extrait timing et assertions de la trace brute](proofs/128-p1-pointer-24dec/trace-timings.json)

CPU 863/863, gardes CI60/60, typecheck/build OK, inventaire583
identités exactes et192 fichiers, dist80 fichiers byte-identiques
(manifeste SHA25670ea26f8438fbfd5a5edaa887e55bad64730b3245c31ba2cd7eafdc195d599b1).
Ce retest sous 3 cœurs ne remplace pas la CI GitHub complète.
