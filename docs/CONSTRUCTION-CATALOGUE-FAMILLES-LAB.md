# Catalogue de construction — adaptation progressive (LAB futur)

Base exacte `98978d5023b6338d5788218e660505d0ee9fae4a`. Demande utilisateur : adapter le système et le menu aux nouvelles fonctions, sans remplacer le moteur de construction. Ce lot est strictement UI ; pas de diffusion et pas de version stable modifiée.

## Audit et choix

Le cumul possède déjà dix plans après l’Établi II, un menu compact en portrait court, le pivot, Lié/Libre et l’ancrage confirmé/refusé, le casier Sol/Sur plancher, l’auvent lié à la scierie et un déplacement d’Établi depuis le Camp. La pose, l'éligibilité, les coûts du sac/casier/bac, le retrait et les modèles Blender appartiennent au moteur existant. Les dix plans alignés sans familles rendent la recherche plus difficile et ne donnent pas leur coût avant de choisir.

On garde **un catalogue défilant, pas dix onglets ni un nouvel écran modal**. Des titres de familles visibles et un sélecteur natif « Aller à une famille » qui défile dans le panneau (ne filtre pas les plans) facilitent la recherche au toucher et au clavier. Une carte = le vrai bouton de plan, même `data-build`, même pictogramme, même nom accessible, plus libellé de coût issu de `costText(costs[kind])` et détail de palier/prérequis succinct (description accessible). Les coûts affichés sont ceux du plan, non une somme disponible ou une promesse de paiement ; seuls les contrôles de pose affichent disponibilité et sources au site visé. Les détails d'usage restent dans la fiche d'aide du plan choisi, pas répétés en longs textes sur chaque carte.

| Famille | Plans réels |
| --- | --- |
| Structure et planchers | Caillebotis II (visible seulement après Établi II) |
| Parois et ouvertures | Mur (II au Camp), Porte (établi à proximité) |
| Couvertures | Toit, Auvent de travail (plan II) |
| Ateliers | Établi (I ou II selon progression globale), Scierie, Potager (II au Camp) |
| Réserves et confort | Casier de repli, Foyer |

Une famille vide est absente, pas grisée ni remplie de promesses. L'auvent reste sans nouveau bonus thermique ou de vitesse dans ce cumul. Le casier sur plancher garde ses contrôles exacts ; déplacer/améliorer/démonter les ouvrages restent des actions contextuelles du Camp. Les ferrures et l'alignement à la craie restent visibles uniquement quand ils sont réellement éligibles. Aucun nouveau raccourci de pose.

## Responsive et garde de l'aperçu

- 320×480 : panneau à droite du joystick, catalogue déroulant à hauteur limitée ; la sélection réduit immédiatement le catalogue comme auparavant, fiche compacte avec coût, commandes pivot/Lié/Poser fixes. Retour « Changer de plan » ouvre la même liste. Les messages restent au-dessus de la hauteur mesurée et ne sont pas recouverts par le panneau.
- 320×568, 844×390 et bureau : catalogue et aide dans la région défilante existante, titres/choix de famille, commandes de placement fixes hors défilement. En sélectionnant une carte, l'aide du plan est amenée dans la zone visible ; aucune fermeture surprise sur les tailles où l'ancien catalogue restait ouvert. Les vrais boutons et le sélecteur de familles ont une cible de 44 pixels au minimum ; libellés enveloppables, focus clavier visible. Les confirmations natives restent au bouton dédié.
- À préserver et mesurer au navigateur : canvas de visée encore accessible hors panneau, joystick, pivot, pose, retour, aide et statut sans chevauchement, choix clavier et tactile, zéro dépense au refus. La réorganisation intentionnelle remplace la vieille mesure des « deux rangées exactement » par la mesure des familles et des cibles. Pas de nouveau test navigateur exécuté avant allocation.

## Extension future réelle (pas intégrée ici)

Audit du LAB J2 `39120060dac5d44681e783151179b675bbd45bcc` : palier indivisible + quatre pilotis, rampe liée séparée, commandes `build-j2-kit`, `build-j2-ramp`, `j2-next`, `j2-plans`. Établi II, Rivage sec et plat, garde des vrais GLB et règles de place ; kit 7 bois/3 pierre/2 planches/1 corde, rampe 3 bois/1 corde et palier existant sans rampe à portée. Actions séparées du Camp et dépendances de démontage. [Capture J2 existante](https://github.com/FabienROSIER/Duskvarn/blob/78a9543be9a6450501cc0c1ba153d12f906ce51a/docs/preuves/j2-391-24dec/portrait-391-apres.png) : le fantôme occupe environ y166–216, toast y222, carte compacte bas droite ; cela renforce la décision de ne pas étendre le panneau sur la zone de pose. Lorsque J2 sera intégré par son équipe et le moteur validé, rattacher ses deux vrais plans à « Structure et planchers » avec leurs propres coûts/conditions/actions contextuelles. **Ni bouton J2, ni prix J2, ni capacité J2 en jeu dans le présent lot.** La même méthode pourra accueillir une future fonction véritable sans modifier les plans non concernés.
