# J2 — plafond payé et voile de quête, correctif de lecteur isolé

Base exacte 39120060dac5d44681e783151179b675bbd45bcc (arbre b657b3db2effc17e1a44d5eb00efc2fd1dd5b9e4). Le run J2 source/UI en cours appartient à un autre agent, non modifié. Aucune nouvelle géométrie ni interaction, aucun navigateur lancé.

## Défaut réel reproduit avant correction

Graine 42, kit à (-20,9), orientation 3π/2, quatre pilotis + palier en kit indivisible (compte **1 part**), rampe séparée (compte **1 part**), puis 98 foyers ordinaires réellement payés via place sur relief autorisé. 100 parts avant choix, carnet relisible. Choisir réellement `toit` au treuil ajoute la voile mission gratuite, 101 parts, sans aucun débit. Le lecteur J2 refusait ensuite les octets que son propre moteur venait d'écrire : `readJ2` imposait 100 strictement. L'ancien mécanisme historique ordinaire accepte pourtant la 101e voile gratuite. Même RED en enveloppes Cloches v7/8/9.

## Correction minimale

Seul le plafond de relecture J2 change. Toute pose payée, rampe ou kit, garde le plafond strict 100. La mission voile n'est jamais refusée pour ce motif. À 101 parts seulement : choix toit, exact ancrage réfuge et angle zéro, toit non payé et champ canonique (aucun autre champ), ID exact du dernier serial émis, tout autre ouvrage/kit antérieur. Pas de deuxième objet gratuit ni d'exception de toit ordinaire. 102 et plus refusés, toit payé/déplacé/absence de choix/identité non canonique refusés. Cette identité structurelle n'est pas une prétention de sécurité cryptographique : elle distingue la forme que le moteur historique émet réellement. Aucun nouveau jeton (aucun nouveau champ persistant). Le lecteur ordinaire sans J2 est inchangé.

## Preuves natives

4 RED initiaux (monde v6 et sessions v7/8/9) puis GREEN ; tests négatifs maintenus et étendus. Huit nouveaux cas : cap atteint avec kit et rampe, absence de mutation à la tentative de paiement, vrai choix/récupération v6, dépose gratuite sans remboursement, plafond payé toujours 100 après retrait, identité/102 falsifiés refusés, v7/8/9 octets identiques, kit seul à cap (99 ordinaires + kit quatre pieds indivisible, rampe refusée), ancien carnet ordinaire 101 sans J2 identique, vrai toit payé antérieur au refuge puis voile gratuite plus récente : seule la dernière identité déclenche l’exception, dépose gratuite et remboursements du toit payé restent distincts. Les tests historiques J2 ascension, rampe, garde, dépendances, retour et retrait restent GREEN.

Audit indépendant additionnel avant correction : vrai ancien lecteur exact 3e6f68ff3848da2025c6f92248fbe01ad877ce07 refuse le nouveau jeton J2 v6 (personnage réellement monté sur palier) et v7/8/9, les classe futurs ; nouveau lecteur réexporte les octets. Pas de revendication de preuve navigateur de ce descendant.

## Garde-fous d’intégration

Ne pas fusionner en écrasant le cumul 3e6f68 : il a une garde dernière approche du casier plus récente, auvent de travail et protection de la future voile. Vérifier les deux ordres auvent/J2 avec l'enveloppe et les vrais quatre pieds/couloir de travail, pas avec le rayon générique d'un petit meuble. Conserver l'ordre canonique des jetons côtier → angle → floor → canopy → J2 (et décider explicitement de la place du futur J4 sans renommer les jetons existants). Tester J2+auvent+P1 combinés, sauvegarde/reprise Cloches, relecture future, absence d'angle non marqué dès nouvelle capacité (préserver l'exception des vieux carnets angle seuls). Cette note n'implémente pas ces intégrations et n'autorise pas un changement de la version publique.
