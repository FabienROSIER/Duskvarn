# Phase 3 – A0, checkpoint 28 décembre 2026, 02:50 CET

## Références durables
- Production .144 : cd4a17d61e99df5f0142d5013cbc7f3f53e385a3, inchangée.
- LAB validé : e6b5f4d965f5e8c47380d182498543edc973e414, 2 109 tests natifs au dernier passage intégral.
- Préparation et coupe de trajet Massif : 33df185813169375bfe71693225b030b9105e93f, branche de diagnostic isolée ; source produit retrouvée et empreintes exactes vérifiées.
- Test Chromium trajet réel : 52201427535, 3/4. Premier débarquement réussi ; échec au second amarrage, dock-dent, signal source-routes. Aucun assouplissement de contrôle. Les trois tests de révocation, annulation et reprise passent.
- Nouveau diagnostic ciblé des observations physiques IDB : afc869f5f9d6abf4a40f45d12a3ae835ffec85ff, parent 33df185, arbre 8467e4dd6ce2b53fed4a605eea193b2ff50090bc, uniquement le fixture de diagnostic modifié.
- Comparaison de sauvegardes réelle Chromium : 52197222444, 4/4 ; sauvegarde modifiée 1,447 s contre 3,233 s dans deux campagnes distinctes. Pas de conclusion FPS.
- Fermeture/reprise réelle Chromium : 52199197815, 4/4, même carnet, nouvelle présentation et refus des sources périmées.

## Continuité
Un redémarrage de l'environnement a interrompu le test natif cumulatif avant résultat final. Les sources durables ont été récupérées depuis GitHub et leurs empreintes sont identiques. Dépendances restaurées et TypeScript réussi. Un nouveau test natif intégral de la branche diagnostic, concurrence 4, est en cours : ne pas considérer le test antérieur interrompu comme réussi.

Le correctif d'interface de fermeture de page pendant une sauvegarde ou un voyage avait obtenu 15 scénarios natifs positifs, mais sa livraison n'avait pas encore été déposée sur GitHub : préserver les résultats historiques et reconstruire/qualifier la source si elle n'est pas récupérable. La préparation de réparation du chantier était isolée, sans écriture finale et sans activation. Ne pas les présenter comme intégrés.

## Prochaines actions
1. Examiner le diagnostic du second amarrage à partir du nouveau run Chromium et corriger la cause réelle avec un test causal.
2. Exiger les quatre scénarios Chromium stricts et le nouveau cumul natif vert. N'intégrer sur LAB que les fichiers produit et tests exacts, pas les workflows/fixtures de diagnostic.
3. Reconstituer les tranches interface, réparation et emprunt du jeu ordinaire complet à partir des sources validées et des preuves disponibles. Ne pas activer un parcours incomplet.
4. A0 demeure P0 en cours ; aucun passage A1, aucune fusion production ni publication sans validation et autorisation. Ne pas utiliser le PC personnel ni de ressources payantes.
