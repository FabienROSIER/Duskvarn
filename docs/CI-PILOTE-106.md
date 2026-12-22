# Pilote CI 0.1.106 — non déployant

## Plan et décision

Objectif : mesurer (et non promettre) le gain par rapport à la recette navigateur de
`#199` (442 parcours, 1,4 h environ, 576 tests moteur). Aucune réduction de couverture.

Options écartées : plusieurs workers WebGL sur le même runner (concurrence CPU
SwiftShader, risque de flakes) ; changer la granularité ou supprimer des tests ;
refaire le build sur chaque runner (octets possiblement différents).

Option retenue : 1 build unique et test moteur complet, 3 machines standard
indépendantes `ubuntu-latest`, chacune avec 1 worker et le sharding natif Playwright,
sans modifier la configuration, les retries existants ou les tests. Le pilote
est limité au push de `dot/ci-pilot-106` et n'a ni job ni permission Pages.
Le workflow de production reste inchangé.

1. Inventorier tous les parcours avec le reporter JSON natif et fixer la
   référence complète du pilote (442/158 fichiers). Construire le moteur et
   l'interface une seule fois.
2. Emballer `dist` avec inventaire, manifeste exhaustif SHA256 et attestation SHA
   du commit, arbre git et hash du lockfile. Faire vérifier le SHA de l'archive
   avant extraction sur chaque runner, puis chaque fichier (liste et empreintes)
   avant et après recette, y compris les ajouts/suppressions.
3. Exécuter trois shards avec le même checkout et la même archive, sans filtre.
   Un échec de job ne sera jamais masqué et n'annule pas les autres shards.
   Chaque shard exporte le JSON natif des résultats, le blob mergeable, sa
   preuve de dist inchangé ; les traces ne sont conservées que selon la
   configuration existante. Les artefacts sont distincts et conservés 2 jours.
4. Gate toujours exécuté : succès build + matrice, attestation exacte de
   chaque shard, union de tous les tests identité/projet/fichier/position/titre,
   aucun doublon, absent, inconnu, ignoré, inattendu ou flaky. Reporter
   fusionné Playwright relu et comparé à l'inventaire. Rapport HTML.
5. Tests négatifs du gate : ajout/suppression/modification d'octets, provenance
   invalide, shard manquant, identity duplicate, skip/fail/flaky, rapport
   fusionné incomplet. Vérifications locales avant push ; vraie cadence
   GitHub uniquement après lancement isolé. Comparer durée totale (file
   d'attente et build+shards+fusion), max shard, taux de flakes et volume
   d'artefacts à #199. Objectif exploratoire ~30–40 min, non garanti.

Ce pilote ne constitue aucune autorisation de publier. La promotion d'un
artefact après fusion est un chantier distinct ; il faudra vérifier le tree
et la provenance exacte du build, puis conserver le contrôle public. Si le
pilote échoue, rester sur le pipeline actuel et diagnostiquer.

## Préflight local — avant mesure GitHub

Base publiée : source 7e1c24de, tree 48e56ef99422e16a3d449c2807a7af8fb71bdb29
(HEAD local parent exact 95e12df). Le build local a produit 57/57 fichiers
identiques au manifeste Pages, hors build.txt ajouté par le pipeline historique.
Archive de test 3,6 Mio ; 576/576 moteur et build complet.
Le comparatif des vrais temps de #199, appliqués au sharding natif `--list`, donne :

| Shard | Parcours | Fichiers | Temps navigateur de référence |
|---|---:|---:|---:|
| 1/3 | 150 | 56 | 25,30 min |
| 2/3 | 148 | 48 | 21,41 min |
| 3/3 | 144 | 54 | 34,63 min |

Union des 442 IDs et de leurs métadonnées identique à la liste sans shard,
0 doublon/omission. Les deux tours maritimes longs restent dans le troisième
shard ; le plafond navigateur est donc estimé à 34,6 min à vitesse identique
(plus initialisation, attente, artefact et fusion). Conserver le sharding natif
avant d'envisager une répartition pondérée. Temps total ~37–43 min **estimé**,
mesure GitHub non encore disponible.

Les tests du garde-fou et une micro-recette Playwright non-WebGL, 6 parcours
réels répartis 2/2/2, valident le JSON et les blobs natifs ainsi que le JSON/HTML
fusionné. La fusion native omet `projectId` ; le gate exige explicitement
le projet unique anonyme de la configuration .106 et vérifie IDs, titres,
fichiers et positions tant dans le JSON individuel que fusionné. Il faut
adapter et retester ce contrat avant de passer à une configuration multi-projet.

Les 442 parcours réels ne sont pas exécutés localement pour ce pilote :
la mesure sera celle des trois runners GitHub, sans déploiement.
