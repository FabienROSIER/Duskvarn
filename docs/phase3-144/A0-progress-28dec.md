# A0 — point de reprise du 28 décembre 2026, 00 h 23 CET

## Référence stable et périmètre
Version publique 0.1.144, commit `cd4a17d61e99df5f0142d5013cbc7f3f53e385a3` inchangé. Le plan de consolidation validé s'exécute en LAB, sans fusion ni publication de cette phase. A0 doit être achevé et validé avant A1. Les documents originaux de l'audit et de la consolidation restent intacts.

## Réalisé et qualifié
- LAB `4a61bf0eb7e8dd4cbfe4ae7a5fdd29e95b99b395` : 2 018 tests natifs, 10 parcours authentiques Chromium/WebGL ; mouvement Dent test instrumenté : médiane 9 ms contre 242 ms auparavant (sur dix pas identiques, pas un benchmark FPS ni mobile).
- LAB `e228db438b3566ac35a3aab1919a6bca6f1b258c` : 2 046/2 046 tests natifs, 65 gardes CI, compilation réussie, inventaire de 762 parcours de navigateur. Les 14 tests ciblés de navigateur ont réellement été exécutés, une seule tentative, zéro échec/ignoré/instable : [exécution 52186136287](https://github.com/FabienROSIER/Duskvarn/actions/runs/52186136287). Les 762 parcours ne sont pas encore rejoués dans cette phase.
- Admission ordinaire indépendante, choix de l'archive et de la copie, deux onglets réels avec verrou exclusif, absence de réécriture au chargement, refus en cas de révocation ou d'écriture partielle. Conservation du carnet source et des descendants ; nouveau profil natif de lecture Massif complet, sans conversion implicite des anciens carnets.
- Les accès et les reçus restent liés au propriétaire, aux données effectivement relues et à la preuve native. En cas d'incertitude après une écriture, préservation et récupération explicites, jamais de nouvelle tentative automatique ni de restauration trompeuse.

## Candidats en qualification
- D1p : optimisation ciblée de la sérialisation Dent payée, preuves natives identiques, garde des mutations non sérialisées et du fournisseur de capacités ; D2 : lecture et export exact Massif, sans écriture ; menu de carnets : transfert synchrone exclusif, consultation inconnue jamais annoncée libre.
- Interface alpine corrigée : transmission réelle de la capacité J6, déplacement diagonal normalisé, vérification de l'écran-titre et des callbacks d'annulation. 19 tests ciblés réussis dont la vraie traversée J6, revue statique indépendante favorable. Intégration principale candidate séparée, réservée au mode compilé LAB, pas d'activation publique.
- Diagnostic UI intégré [a79d8a70](https://github.com/FabienROSIER/Duskvarn/commit/a79d8a70dbd34209123796f09462e6644dd8d2a6), [exécution 52187908871](https://github.com/FabienROSIER/Duskvarn/actions/runs/52187908871) en cours à ce point de reprise ; six scénarios du menu et quatre de l'interface alpine, résultats non acquis. Cumul natif suivant en cours.

## Reste à faire
1. Achever les validations cumulatives D1p/D2/menu, puis qualifier les vraies actions du titre et la reprise ordinaire/Dent par l'entrée principale.
2. Passage Dent → Massif : préparation à partir de la vraie session et de ses preuves, nouvelle paire durable (deux clés absentes, insertion sans écrasement, relecture native), transfert du propriétaire réel au nouveau monde rendu, sauvegarde et reprise avec le même verrou de l'aventure ; aucune réactivation de l'ancienne source après tentative incertaine.
3. Vérifier T0a–f sur jeu réel, tests PC/mobile et anciens carnets, préserver les données, exécut­er l'ensemble des suites navigateur et natives. Le lot A0 n'est pas terminé ; aucune conclusion de plaisir de jeu ni de fluidité sur smartphone n'est tirée de ces tests. Reprendre A1 seulement après qualification.
