# .137 LAB — clarté des plans de construction

**Non publié.** Parent .136 fusionné d90e6b912385ee26c57351cc506a02b9874d6132, arbre 5724909ea687a4528340495713943e7e5b1557a0. Production .136 distincte en cours de vérification à la rédaction.

## Périmètre
Le plan indique désormais plus précisément les conséquences natives existantes, sans modification de l'économie et des gardes : l'auvent ne protège pas thermiquement, mais un débit aligné sous auvent réduit de 10 % la durée du lot, fixée au lancement ; le carré sec et plat, avec appui valide, peut être activé comme porteur au Camp ou lors de la pose d'un casier, sans surcoût, et il faut quitter un carré non porteur ; un triangle ne porte pas de casier. Avec Établi II acquis, le nom et le pictogramme du plan Établi reflètent la cible existante, tandis que le choix I et le coût natif restent inchangés. Pas de nouvelle recette, pose, modèle ou ressource.

## Reprise et qualification
Les 11 chemins source/test du lot ont été reconstitués à l'identique après la réinitialisation cloud, manifeste SHA256 d202c36746d55a7eb9fdfb18432f4912d59faa3e4d96d21930f7499d69f2a37a, arbre source avant cumul 8b9a15cb7bde33d55928a8506689864b1f5e37b1. Trois sources de présentation et huit chemins de tests : deux natifs (trois nouveaux cas) et six specs historiques avec assertions de texte/pictogramme adaptées ou supplémentaires. Aucun test historique supprimé, aucun geste, prix ou seuil assoupli.

Qualification fraîche du lot restauré : RED 5/10 assertions attendues sur base, GREEN ciblé 23/23, natifs 1215/1215 et CI65/65, TypeScript et build réussis, 90 fichiers de sortie et 49 GLB identiques au parent. Inventaire 664/213, mêmes identités historiques, deux métadonnées de ligne seulement (ui-pictos.spec.ts, ligne 79→86 pour 320 et 844) dues aux assertions ajoutées, titres inchangés.

Les preuves navigateur d'avant réinitialisation ne sont plus disponibles et ne sont pas réutilisées. Le navigateur cloud actuel n'a pas pu être installé par le canal officiel ; aucun contournement et aucun nouveau verdict réel local. La qualification complète GitHub Actions sur le cumul .137 exact est nécessaire avant fusion. Aucun J6/Massif non qualifié ni publication.

Le diagnostic de défilement de six scénarios qui avait été observé avant la réinitialisation est désormais un test permanent reconstitué (construction-help-scroll-diagnostic.spec.ts, SHA256 519b6a3a961e70b11c1229151a84fcf33a6ea8f5996719f1e8c38d378d400d10). Vrais gestes CDP, boîtes de texte et clipping, cibles tactiles et état matériel inchangé ; il reste à exécuter sur Chromium dans le gate GitHub. L'ancienne observation n'est pas un nouveau résultat.

## Qualification fraîche du cumul .137 préparé
Sur le même parent .136 fusionné et les deux lots restaurés, après composition des seules présentations en commun (identité du plan et aide de déplacement), le cumul complet a passé **1232/1232 tests natifs, 65/65 tests CI de contrat, TypeScript et build**. Les 49 GLB et quatre photos comparatives restent octet pour octet identiques. Inventaire 672/215 : 664 identités historiques intactes, deux seuls déplacements de ligne ui-pictos déjà décrits, huit ajouts (deux scierie, six défilement). La liste n'est pas une exécution navigateur ; la qualification GitHub complète 672/672 et la publication .136 vérifiée restent indispensables.
