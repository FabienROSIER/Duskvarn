# P1a — lot moteur isolé, non publiable seul

Base 275218070ec3124cb68f58cc2526a92ec916434e + raccord ecf92b0cf205f2318d0ad4c02896a0e0811710dd (cherry-pick 7ab3173). Ce lot ne modifie ni les modèles, ni le rendu, ni l'interface, ni la version publique. Le joueur ne doit pas recevoir un sol porteur invisible : **ne pas intégrer au candidat public avant le lot rendu/interface/transport et les preuves navigateur**.

## Preuves et précisions

- RED géométrie : absence du module ; RED natif : pose sur caillebotis existant refusée par le moteur de départ. GREEN : huit rectangles de dessus issus de 16 faces réelles, deux polygones des 12 triangles bas du casier. Les tests contrôlent le SHA256, pivot et positions de ces actifs. Les 5.565 cm de fentes entre lattes sont conservés dans le calcul de contact.
- Un patin biseauté de .142 × .74 m a une aire de .103032 m² (4 coins de .032 m). Seuil conservateur expérimental : .0515 m² par patin et .015 m² dans chacune de ses deux demi-longueurs, calculées par découpage réel des polygones. Aucun bénéfice gameplay associé au seuil. Les hauteurs ne sont pas sérialisées.
- Échantillonnage carré élargi du rayon joueur à pas inférieur à .10 m, sol sec et variation de .04 m maximum ; cela refuse volontairement certains terrains potentiellement praticables. Pas de preuve mathématique entre échantillons. Le support horizontal reste monodalle carré ; pas d'appui sur triangle ou voisin.
- Tests natifs sur graines 42 et 233, 0 et 45°, moteur step à 60 Hz, deux vitesses, montée/descente, obstacle casier et retrait sans cascade. Les routes d'accès utilisent des approches des quatre faces et un trajet direct contrôlé ; une route complexe contournant plusieurs murs n'est pas résolue dans cette tranche conservative.
- Vérification isolée supplémentaire avec les vrais scripts extraits via git archive de 275218070ec3124cb68f58cc2526a92ec916434e et a0edd6e4d46b4ff7773d3cdbf0039c88216a018d : monde v6 et sessions v7/8/9 reconnus futurs et refusés par les deux anciens lecteurs ; nouveau lecteur réexporte les octets identiques, anciens carnets de fixture inchangés. Aucun accès aux carnets personnels.
- Le chemin historique demeure le défaut. Activation explicite gratuite, coût ordinaire du casier, retrait ordonné et conservation des stocks. Index local des seuls planchers actifs, recalcul lors des mutations natives ; profilage systématique à 20/50/100 pièces reste à réaliser.

## Suite nécessaire avant toute recette joueur

Rendu via buildingBaseHeight et le même résultat de pose, sélection analytique du plancher, commandes PC/tactile visibles, transport des vrais actifs avec garde de déplacement et de paiement, retour des refus, fiche et démontage. Puis preuve navigateur PC/portrait/paysage sous allocation et cas d'actif indisponible. Mesurer les coûts moteur et rendu. P1b (établi sur deux dalles) et J2 (plateforme verticale) ne font pas partie de ce lot.
