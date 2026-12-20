# Carnets exportés par des versions antérieures

Corpus de non-régression avant découplage des rives, relevé avec Chromium tactile émulé 390×844 dans un profil de test. **Aucune sauvegarde de joueur.** Les trois fichiers JSON sont les téléchargements natifs du jeu (Pause → Exporter), sans modification, renommage de champs, re-sérialisation ou fin de ligne ajoutée. Les tests figent leur contenu et leur provenance ; ne pas régénérer les exports attendus avec la version testée.

| Fichier | Build qui l’a produit | Geste réellement joué et état exporté |
|---|---|---|
| `v2-mer.json` | 0.1.37, `9090d408b2750a58c7f0ea7c1d221826b3aac88a`. Copie locale du build réellement servi par Pages, identifié par `build.txt`. | Graine 42 : sélectionner Chenal, embarquer, ramer au joystick pendant 1,45 s. Coordonnées et cap du canot en pleine mer, 5,20 m/s, Goulet non visité ; scierie en cours au Rivage. |
| `v3-cable.json` | 0.1.80, `c5877c6ae4e77b306aea467bb3735dbcb8e57e32`. Checkout d’époque reconstruit localement sans modification du code. | Graine 233 : réparer la station haute, envoyer effectivement 4 pierres, attendre 1,1 s avant la pause. Les 4 pierres sont en descente, pas déjà versées au sac ; 1 bois au casier du Rivage, 1 fibre au casier du Goulet, réserve découverte et stock de basalte ramené à zéro par le chargement. |
| `v4-contrepoids.json` | 0.1.83, `9afaa3851bebf8ba674306e29a66dd391829e36e`. Checkout d’époque reconstruit localement sans modification du code. | Graine 317 : soulever le bloc via l’action contextuelle et l’exporter encore en main. Bloc et ancre légitimes, sans câble à pierres ajouté, sans poisson gratuit ; lot de scierie et casier du Rivage conservés. |

## Préparation et limites

Chaque build a créé son propre état initial avec `newWorld(seed)`, à `t=1030`. La hache, l’aube, la stèle, les réserves de test initiales (22 bois, 8 pierre, 8 fibre, 2 baies) et, en v3/v4, la présence à terre au Goulet ont été **prépositionnées** : ce ne sont pas trois campagnes jouées depuis le départ. La scierie à (−1, 8) a été posée avec `place` et le lot lancé avec `manage`; les deux casiers ont été posés et remplis avec `place`/`transferCrate` lorsque ces mécaniques existaient dans le build. Le setup v2 était encore un v1 (au quai, avant le voyage) ; les setups v3/v4 étaient des v2 sans câble installé ni bloc porté. Les changements de version viennent des actions réelles dans les vieux builds, non d’une substitution de numéro.

Vérifié avec le lecteur 0.1.86 `94d3536c3bb563e1aec8b026d591991baba19b4d` : restauration moteur et import → reprise → réexport navigateur reproduisent les trois fichiers octet pour octet, sans avance de l’horloge. Les tests montrent que la production est encore en cours, que les casiers restent attribués à la bonne rive et que les registres ne créent pas de cargaison. Ce corpus minimal ne couvre pas toutes les phases du câble, un retour posé au Rivage, ni tous les états du filet ; les tests moteur dédiés restent complémentaires. Les seuls cas synthétiques **après** capture sont les trois corruptions négatives appliquées en mémoire pendant les tests.

À lancer : `node --experimental-strip-types --test tests/carnets-historiques.test.ts` ; après `npm run build`, `npm run e2e -- tests/carnets-historiques.spec.ts`. Un ancien v1 indépendant est déjà conservé dans `../carnet-0.1.8.json`.
