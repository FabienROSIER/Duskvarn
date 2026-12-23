# Audit pictogrammes/états — complément UI .118 (LAB uniquement)

Parent immuable `cbadf4485bc673f4b48fd73750a762b1438f9322`, arbre `e832e592638155c466d4dd5ea524c316ea014c6e`. Aucun modèle Blender, proxy, mécanique, coût, déplacement, thermique, sauvegarde ou CI modifié; aucun changement de version. Périmètre : incohérences résiduelles après les pictogrammes .112.

| Surface auditée | Condition d'apparition et preuve source |
|---|---|
| 9 plans construction | `index.html` .blueprints, 9/9 `data-build` avec SVG #plan-id, notamment Porte. Caillebotis II conditionnel; choix aria-pressed dans highlightBuild. |
| 13 recettes / équipement | world.ts recipes (Outils 3 / Établi 7 / Survie 3), drawBook affiche 13 gravures, chaque id a son symbole. Équipé/indisponible/stock plein/matériaux manquants/prérequis restent textuels (disabled natif, classe equipped/short). |
| Poisson de survie | drawBook Survie, seulement s.carrelet?.caught; #woodcut-fish, braiser et relâcher distincts et bloquants natifs conservés. |
| Inventaire | 6 ressources gravées dans supplies, 3 rangées gravées du casier à distance <=3,5 m; stock de type 0 visible, boutons retrait/dépôt étiquetés et désactivés selon quantité. Le symbole baie/repas partage intentionnellement le même objet. HUD 4 ressources + hache conditionnelle, miroir verbal #inventory. |
| Camp | 9 types de titres illustrés, uniquement rive courante. Mur II braced et Établi II bench2 déjà distincts. Potager II et Scierie II improved avaient le titre II mais le symbole I : deux seules gravures de poste manquantes (ajoutées). Non améliorés et plans de base inchangés; deux traits II reprennent le langage de gravure 24×24. |
| Voile | Deux cartes refuge/treuil ont déjà deux vrais SVG data:image distincts dans marine.css ::before, taille 48×48 (38px en paysage), texte de conséquence, état disabled et 88px min-height. Aucun ajout en double. |
| Cloches | Le HUD local affiche #sheltered aria-hidden uniquement quand forgeWarmth.covered. Le miroir accessible #vitals ne reproduisait pas cet état (contrairement au Rivage). Désormais même libellé conditionnel « À couvert » / « Foyer abrité »; pas de nouveau live region ni divulgation en l'absence de couverture. |
| Autres commandes / carte | Gestes de fabrication, Sabots (stock + aria-pressed), alignement, confirmation, relais de carte (résumé textuel passif conditionnel aux rives et stocks connus) ne sont pas des cartes de choix de plan/recette. Libellés et états existants conservés, pas d'icônes systématiques ajoutées à des commandes non illustrées par conception. |

Accessibilité : SVG décoratifs aria-hidden/focusable=false, texte intact, CSS camp existant 24×24 et encre #132834 sur #f5e6bf; contraste analytique 12,28:1 (9,58:1 dans un calcul conservateur de la superposition papier la plus sombre), aucune modification du layout. Boutons du carnet min-height 44px inchangés.

### Preuves exécutées CPU et inventaire

- RED initial : « jardin II missing », 4/5; GREEN 5/5. RED supplémentaire miroir verbal Cloches manquant, 5/6; GREEN 6/6.
- Moteur 700/700 (parent 698), 49/49 contrôles CI, build typecheck + Vite réussi, 74 fichiers dist, manifeste JSON canonique SHA256 `848d70061dde08549f711ca45baad46236dce9bfb4dc28445c6da9b595c4545f`. Avertissement historique chunk >500kB inchangé.
- Inventaire Playwright **531 cas / 175 fichiers** (parent 529/175); tous les 529 identifiants et métadonnées historiques (fichier, ligne, colonne, titre) préservés à l'identique; nouveaux tests portrait 320×480 et paysage 844×390, ID suffixes 2d542e3f802d05365109 et d6f24943ecc4518b4026. Hash inventaire complet canonique `49664e9614c9a87f3535fc3c9132426c2d40eb6ba083db7954ede0563c4bbcd2`. Pilote exact tests/ui-pictos.spec.ts + tests/fours-ui.spec.ts 13 cas, sous-ensemble exact SHA256 `9b31b1b701634ccde32bd2c39276a450de16316b41498fb3a55bca769da1b9dc`.
- Recette Chromium préparée, **non exécutée** : deux anciens parcours UI plans/recettes/camp, deux nouveaux vérifiant 4 états I/II, SVG non vides 24×24, contraste calculé >=3:1, commandes actives >=44px, durée 90/45 & 45/23 s, amélioration présente uniquement pour I, captures portrait/paysage; assertion de miroir Cloches ajoutée aux tests historiques de restauration. Le carnet fixture des quatre postes passe restore natif. Aucune preuve de mobile réel ni de rendu visuel de ce lot; avant intégration, vérifier Chromium ciblé sur cumul et gate exhaustive. Aucune publication.
