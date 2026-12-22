# Audit des gestes tactiles après recette production 197

Le run 197 a validé 441/442 parcours; le seul échec, aux Aiguilles, est un
Pause non déclenché après un déplacement CDP. La preuve isolée du geste
natif est dans [QA-GESTES-CHROMIUM-106.md](QA-GESTES-CHROMIUM-106.md).

Audit exhaustif des occurrences CDP de touchMove sous horloge Playwright
explicitement pausée: 27 specs concernées en plus de celle des Aiguilles
(corrigée séparément) et des deux déjà corrigées (Fours, ouvrages du
Goulet). Le même helper maintient le contact réel au moins 180 ms avant
touchEnd sans ajouter un seul milliseconde simulé; aucun changement aux
points, durée d'avance, relâche, pauses, assertion ou nombre de tests.
Pour la boucle de la carte atelier, le maintien englobe la boucle de
touchMove existante sans touchEnd intermédiaire; le finally original
relâche toujours. Pour récif direct, seul le rameur réellement touché
reçoit ce maintien. Pour le carrelet, seul le joystick est concerné ;
le glissement volontaire hors action de récolte reste intact.

Exclusions: cloches-pilot.trial.ts hors recette; cloches-roche-mobile
n'effectue aucun tap après les touchMove (uniquement les autres pousses,
puis fin). Les contacts directement posés à leur position finale sans
touchMove ne reproduisent pas le flick natif démontré. Tap-only,
horloges réelles, gestes caméra et glissements délibérés non modifiés.

Inventaire conservé: 442 parcours dans 158 fichiers. Aucune modification
du produit, de la configuration, des workflows ou des assertions.
