# Moulin des relais : laboratoire d’interface

**Expérience séparée, non publiée.** Le test porte sur un choix logistique, pas sur la fin d’une campagne. Le moulin n’accélère pas une scierie ni ne crée de matière ; il enchaîne les lots en arrière-plan pendant que le joueur joue. Le banc natif a observé deux sorties sur les graines 42 et 233, 12 gestes pour l’option automatique contre 21/23/27 pour les alternatives manuelles choisies. Les scieries manuelles parallèles restaient plus rapides. Ces gestes ne sont pas un nombre de taps promis et le test ne chiffre pas la durée de vie du jeu.

## Le choix joué

1. Sur l’accueil du labo, ouvre **Moulin des relais**. Trois emplacements LAB120 séparés. Pour tester une aventure existante, importe son export dans un emplacement libre : cela fait une copie. Les emplacements ordinaires et leurs sauvegardes de secours ne sont ni lus ni écrits dans ce mode. Le lecteur ordinaire ne charge pas un export LAB120.
2. Au Goulet, **Fabriquer → Camp → Scierie**, à pied à moins de 3,5 m. Scierie vide et assise sèche, casier et établi proches, bande de liaison praticable, rotor exposé au nord ; l’examen suit relief, vrais meubles et ressources. Sélectionne le casier. Installation 2 bois, 2 pierres, 2 planches et 1 corde ; confirmation explicite avant première écriture LAB120.
3. Charge le casier lié (quantité explicite), démarre, puis sors du carnet. Lots natifs de 3 bois → 3 planches ; réserve en bois du casier et rack en planches séparés. Le rack affiche 0..12, le vrai temps monde (pas le temps fermé) fait progresser la dose. Arrêt volontaire, vide, rack plein, vent/ombre/écran et obstruction ne produisent rien. Une autre scierie reste manuelle ; celle liée redevient manuelle au démontage (arrêt, lot terminé, rack vide).
4. Prélève les planches ou consomme-les sans transfert via une **recette d’Établi** native à portée du rotor et de l’établi. L’option d’atelier ordinaire ne change pas. Le choix du casier et l’accès à distance n’autorisent pas de récolte ou de transfert magique.

## Rendu, repli et preuves

Base app exacte `4c5b2001` (banc moteur). Kit DA source [moulin et planche préalable](../art/moulin-relais/README.md), commit `55508750`, SHA-256 `486e578e725adbfce8fb89eb50ea0522af99b0841444c581d9ca20e4c94d9991`. Maillages d’origine, rotor/renvoi animés seulement par la dose native sans saut à la reprise, mouvement réduit immobile ; nombre de planches visuelles exact. Scierie et casier natifs réutilisés, pas de rail, de fausse réserve ou de collision ajoutée. Ressource manquante : montage et dépense impossibles, requête bornée 12 s, réponse tardive libérée, réessai volontaire à URL distincte. Un atelier déjà monté garde son état natif et affiche le diagnostic dans son panneau ; aucun rotor/stock procédural de secours.

CPU : RED comportement opt-in/statuts/proximité et rotation/expiration ; 623/623 natifs après ajout de la protection du secours LAB. Typecheck et build OK ; 462 parcours navigateur recensés dans 164 fichiers (les deux nouveaux sont isolés). Recette tactile et comparaison visuelle à consigner séparément. Pas de téléphone physique, pas de temps/FPS ou de diffusion promis.
