# Audit indépendant construction — cumul 3e6f68f / intégration J4 / proposition J5

**Date : 24 décembre 2026.** Candidat audité exact `3e6f68ff3848da2025c6f92248fbe01ad877ce07` (arbre `303e7ec0212fe39bcaa737736828ff946d1d4e99`). Lot J4 distinct `2f048ff0e62db0c6bc3dc59b7c23af5f0b0e60ee` (ne pas intégrer avant recette du cumul et J4). Clone cloud neuf, aucun changement source, aucun navigateur, aucun accès ordinateur personnel. Cette note ne constitue pas une qualification exhaustive.

## 1. Verdict borné du cumul

53/53 tests natifs ciblés réellement exécutés, familles plancher-porteur, auvent-travail, déplacement-etabli, cite-finale et carnet-capacites. Garde du dernier accès proche partagée par pose payante et déplacement ; elle compare les approches avant/après et conserve les états physiques des portes ouvertes/fermées. Le cumul l'étend aux quatre pieds de l'auvent, et l'enveloppe de collision auvent est utilisée dans la relecture des constructions. Le toit gratuit du refuge est reconnu à son ancrage exact, au dernier ID, uniquement non payé, comme exception P1 intentionnelle ; le cumul réserve en plus l'espace de cette future voile pour l'auvent quand le joueur n'a pas encore choisi. Les anciens lots/carnets ne doivent pas être retraités par un choix de progression.

Test mixte réel supplémentaire seed118 : auvent payé (-9,17), scierie payée (-9,16.55), carré payé et casier porté payé (-25,9), lot scierie ordinaire démarré. Jetons [construction-floor-support.v1, construction-work-canopy.v1], roundtrip strictement identique. Avec un jeton futur de J4 ajouté synthétiquement et marqueur covered:true, le vrai lecteur exact 3e6f68 reconnaît le carnet futur et refuse la lecture. Cette dernière vérification ne prétend pas être un test d'une intégration J4 déjà faite.

### Limite constatée : accès immédiat ≠ réseau global de chemins

Un test natif reproductible a montré qu'une enceinte volontairement plus grande que la zone des quatre approches locales permet encore d'enclore le casier. Deux graines et poses réelles :

| Graine | Centre carré/casier | Joueur initial extérieur |
|---|---|---|
| 42 | (-21, 6,5) | (x, z+3,2) |
| 233 | (-25, 18,5) | (x, z+3,2) |

Établi II connu dans la fixture synthétique, ressources suffisantes, poser carré puis casier au centre avec sélection explicite du support, déposer une unité de bois. Les huit murs payés ci-dessous sont tous autorisés, contrairement au quatrième mur d'une enceinte immédiatement adossée dont les tests actuels prouvent le refus. Chaque côté est formé de deux vrais murs de longueur nominale 2,6 m :

```ts
const walls=[
  ...[-1.3,1.3].map(u=>({x:x+u,z:z-2.6,a:0})),
  ...[-1.3,1.3].map(u=>({x:x-2.6,z:z+u,a:Math.PI/2})),
  ...[-1.3,1.3].map(u=>({x:x+2.6,z:z+u,a:Math.PI/2})),
  ...[-1.3,1.3].map(u=>({x:x+u,z:z+2.6,a:0}))
];
```

120 appels de vrai moteur `step(s,1/60,{x:0,z:-1})` depuis dehors donnent un arrêt à z+3,1550195 (collider de la paroi) et retrait du casier refusé. Les 0,7 m d'approche locale restent libres **à l'intérieur** ; le solveur actuel ne prétend pas construire le réseau de chemins extérieur. Aucun carnet corrompu : réexport à l'octet après relecture. Démonter la dernière paroi depuis le dehors rend exactement 3 bois, 1 fibre ; dix pas à droite puis marche vers le centre rétablissent le retrait de l'unité de bois. Vérifié sur les deux graines, stock du casier vide à la fin, sans téléportation ou perte.

**Décision d'audit :** ne pas convertir cette limite en interdiction générale de concevoir des pièces fermées. Le coffre est récupérable, le joueur peut vouloir bâtir une enceinte puis y placer une porte ou démonter une paroi. Pour un futur J3, avertissement explicite lorsque le dernier chemin connu vers casier/atelier depuis l'extérieur disparaît, avant confirmation, avec une vraie porte pouvant réouvrir le chemin. Préférer le conseil ou la confirmation explicite tant que l'action est réversible. Les vétos stricts doivent rester aux missions non réversibles / issues obligatoires et aux poses qui piègent réellement le personnage. Aucune implémentation de solveur global dans cet audit.

## 2. Intégration future du bonus modeste J4

Le vrai lot J4 réduit seulement la durée **du nouveau débit aligné au démarrage** : 45→40,5 s en I, 22,5→20,25 s en II, même consommation/production 3 bois→3 planches ; aucune modification des lots anciens, chaleur, météo, ni minuterie de quête. La donnée true-only `batch.covered` est verrouillée avant débit (sac/appoint casier). Aucun effet rétroactif de la pose ou du retrait du toit ; le lot suivant résout l'alignement de nouveau.

Points d'intégration non négociables :

1. Garder la protection de la future voile de 3e6f68. Reproduction précise : fixture J4 originelle seed118 auvent(-9,17), angle π/4, choix=null, refus **Laisse libre la future voile du refuge.** Le vrai choix `choose(s,'treuil')` au rack sans paiement, puis la même pose et la scierie au socket réussissent. Adapter uniquement la fixture 45° du nouveau test ; ne pas écraser `tests/auvent-travail.test.ts` du cumul avec l'ancienne version. Préserver aussi l'exception historique du toit ajouté après l'ancien auvent (ID).
2. Appendre `construction-canopy-sawing.v1` à l'ordre canonique existant : éventuel côtier → angle → floor-support → work-canopy → canopy-sawing. Allonger tous les contrôles de longueur/ordre en v6 et les extracteurs/reconstructeurs de jetons v7/8/9 Cloches. Si après retrait de l'auvent seul le marqueur de lot persiste, garder v6 et le vrai bench2. Étendre le contrôle d'angle omis : dès qu'une capacité floor/canopy/sawing est présente et qu'une dalle angulaire existe, son jeton est obligatoire ; seule la lecture de l'ancien carnet pré-extension angle seul reste permissive.
3. Tests de mixité : les deux constructions réelles ci-dessus, ajouter dalle angulaire distincte, démarrer le nouveau lot, puis retirer auvent en cours et réexporter les jetons restants. Vérifier ordre canonique/doublon/champ true-only/token absent, casier/stock unchanged et Cloches v7/8/9, ancien lecteur exact 3e6 fail-closed, retour format ancien après collecte (tant que les autres jetons restants le permettent). Les preuves d'anciens lecteurs de J4 a4cf sont distinctes, et ne suffisent pas à remplacer ces tests de cumul.
4. Garder le gate de proximité du vrai auvent et passer l'autorité d'actif à `manageClochesSession(...,canvas.dataset.auvent==='blender')` au moment effectif du démarrage, pas seulement au rendu du bouton Camp. Hors excursion, bonne rive/portée, lot vide et modèle réel exigé avant débit couvert ; extérieur normal et vieux lot ne sont pas bloqués par une garde ajoutée. Garder les protections modèles des améliorations stations du cumul.
5. Le déplacement actuel concerne seulement l'établi ; la scierie ne bouge pas et l'upgrade/démontage d'une scierie en lot est refusé par manage. La fusion ne doit pas élargir ce périmètre. Si plus tard on autorise le déplacement d'une scierie, refuser pendant un lot ou conserver exactement son marqueur/start/identité/stock/recette selon un contrat dédié, jamais recalculer le lot d'après le toit voisin. Aucun timer de mission, quantité, réserve ou débit câble modifié.
6. Rejouer les tests natifs de casse et missions plus recette navigateur UI 40,5/20,25 s, casier, retrait/reprise/capacité pleine, deux vrais chronos comparés sans horloge virtuelle, défaillance pack et retry, P1 + move + compact. Ne pas utiliser les résultats J4 standalone ou les preuves navigateur des anciens candidats comme certification du cumul.

## 3. J5 proposé — approvisionnement local explicite, pas de coffre global

### Audit du modèle réel

Le sac du joueur contient bois/pierre/fibre/baies. Il existe un casier de repli par rive, **12 unités brutes** (bois, pierre, fibre seulement, pas baies/planches/cordes). Les recettes utilisent également le stock de préparation existant atelier (`s.atelier.planche`, `corde`, équipements). Ce stock historique suit actuellement la progression, n'est pas un inventaire par établi ; ne pas le transformer silencieusement en réseau local ni l'appeler coffre global futur. La construction connaît déjà l'appoint casier facultatif (sac prioritaire, débit câble indépendant), et la scierie l'appoint bois explicite. Pour les casiers portés, l'accès réel est vérifié avant prélèvement ; l'ancien casier au sol ne connaissait que des rayons de proximité. L'artisanat `assemble` actuel ne prend que le sac et stock préparé selon la recette, `recipeState` vérifie prérequis et capacité. C'est une base à préserver.

### Première tranche recommandée

Ajouter, **sans code aujourd'hui**, une option « Appoint du casier local » pour deux recettes historiques immédiates, planche (2 bois avec hache prérequise) et corde (2 fibres), seulement à portée d'un **établi réellement accessible**. Le joueur conserve la fabrication à la main avec son sac sans nouveau prérequis, ainsi que les dépôts/retraits manuels actuels. Pas de repas, soin, outil de quête, débloquage, réserve câble, ou upgrade automatique dans cette première tranche. Aucune nouvelle quantité ou bonus. Le gain est la suppression de déplacements de matériau inutiles du coffre au sac juste avant le geste, pas une accélération de mission ou une capacité globale.

Choix du poste et du casier explicites, même rive, joueur à portée réelle des deux (rayon maximal existant 3,5 m), casier à portée du poste, trajectoire locale praticable **actuellement** sans traversée de paroi ni coffre depuis une autre rive. Le routeur d'accès du casier porté sert de base ; pour nouveau J5, vérifier également une approche réelle du casier ordinaire et de la face utilisable d'établi. Si seule une porte fermée empêche l'accès, indiquer d'ouvrir la porte, puis réévaluer. Ne pas changer rétroactivement les règles de retrait de l'ancien casier au sol ; l'appoint J5 nouveau est strict. Aucune route inter-îles, aucune portée de réseau, aucun inventaire agrégé, aucune progression imposée.

### Contrat de transaction

Preview pur : recette, poste ID, casier ID, manque exact détaillé, ressources du sac d'abord, seules unités de bois/fibre manquantes du casier, capacité stock et prérequis historiques. Bouton explicite et source affichée, état réinitialisé à fermeture/changement de recette/poste/rive. Commit : refaire immédiatement les validations sur les objets réels, vérifier que le casier et le poste sont toujours les mêmes, les quantités présentes, l'accès et la capacité ; refuser sans mutation si contexte changé. Débiter exactement une fois sac+casier et créer une seule unité préparée comme assemble actuel. Aucun transport fictif vers le sac, aucune copie de contenu du casier. Protéger les commandes en mer/excursion et les changements de modèle de station. Pas de nouveau champ de sauvegarde pour cette transaction instantanée : mêmes données natives bag/crate/atelier, vieux lecteur compatible. Pas de quota d'actions, pas de récompense de duplication.

### Critères RED/GREEN avant code, puis recette navigateur

- Conservation : 1 bois sac + 1 bois casier → 1 planche, sac/casier décrément exact, stock+1 ; casier 2 fibres avec sac vide → 1 corde, aucun débit des autres matières. Sac suffisant → 0 retrait du casier. Appoint absent ou incomplet, faux ID/poste, coffre supprimé, stock99, hache absente, mer/excursion : pas de mutation, pas d'objet produit. Annulation et double validation sans matière suffisante échouent atomiquement ; deuxième recette légitime seulement avec nouveau paiement.
- Accès/permissions : deux rives séparées, joueur/casier/poste hors portée, mur et porte fermée refusent appoint ; vraie porte ouverte et autre approche locale rétablissent action. Enceinte réversible récupérable. Poste déplacé pendant aperçu → revalidation/refus ; aucun usage d'ancien plan ni caisse distante. Aucune mutation de mission/choix/J4 ou timers.
- Persistance : réexport ancien carnet byte-stable avant action ; après transaction, sauvegarde/recharge conserve stocks exacts et second appel ne duplique pas. Enveloppes actuelles et anciennes continuent sans nouveau token. Casier porté/dépose appui inchangés.
- UI PC/mobile : le choix facultatif et la quantité manquante sont visibles immédiatement, success/refusal textuel, aucun geste caché, boutons 44px, aucune fausse disponibilité si le modèle/route est indisponible. Mesurer réduction des actions (retrait manuel puis fabrication vs une confirmation locale), et montrer que le joueur sans auvent/casier/établi garde toutes ses fonctions historiques. Évaluer ensuite seulement stockage plus complexe/liaison entre ateliers, pas de coffre global par défaut.

Ce document est audit/proposition uniquement. Aucun correctif du cumul, intégration J4 et J5 non implémenté.
