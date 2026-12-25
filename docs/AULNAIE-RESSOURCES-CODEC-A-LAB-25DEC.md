# Aulnaie — tranche A : codec optionnel isolé, 25 décembre

Branche laboratoire issue de `ca371dbd4d9fafd47be867f72794041c37285efc` (audit et preuves, source publique .129 `770347086cb5279ba61ccead99b871efb752a9dc`). Voir [audit des anciens lots](AUDIT-ANCIENS-LOTS-25DEC.md). **Aucun raccord au moteur, rendu, interface, génération, actions, dépenses ou carnets réels** ; aucun Chrome, aucune activation et aucune publication. La ressource et sa quantité sont un contrat prospectif, pas un objet jouable.

## Choix et contrat

- Nouveau module indépendant `src/aulnaie-ressources-codec.ts`, non importé par le jeu, réutilise le vrai codec Cloches pour obtenir la base canonique. Aucun changement de `world.ts`, `cloches-session.ts`, `carnets-accueil.ts`, `slotWriter` ou de la liste de capacités runtime.
- Une seule famille : `aulnaie-ressources.v1`, ID `aulnaie:oseraie:fibre-1`, quantité entière 0–3, timer obligatoire si quantité zéro (horloge monde, au moins 900 et au plus t+900, retard de repousse accepté et normal), strictement absent pour quantité non nulle. Pas de coordonnées, ni max, ni prix ou autre propriété librement sérialisable. L'instant initial et l'activation réelle devront venir de l'autorité native ultérieure.
- Les vrais v6–9, où le Goulet a déjà été visité, peuvent être étendus **uniquement par l'API LAB**. Aucun élargissement de v1–5 ; les voies réelles aux îlots impliquent digue/claie/ponton v6 minimum. La base doit être canonique et suivie par l'ancien codec. Jeton ajouté en dernier, record exact ; retrait des deux éléments rend les octets originaux sans injecter de node dans l'ancien générateur. Les carnets ordinaires, même historiquement non canoniques mais valides, sont délivrés tels quels ; aucune normalisation ni migration. Une lecture normale de tout jeton/donnée réservés retourne protégée.
- Lecture avec `{lab:true}` : modèle de record vérifié, pas de propriété supplémentaire, pas de jeton dupliqué/manquant/mal formé, pas de delta ou regrowth réservé injecté dans world/voyage, pas d'autre capacité future, pas de JSON marqué non canonique. Reconstitution de l'enveloppe complète égale octet à octet au raw : refuse également une clé dupliquée ou un suffixe. Les entrées invalides liées à la famille sont protégées, pas simplement classées comme une corruption réparable.
- Deux copies différentes impliquant un état LAB (y compris état valide vs ancien ordinaire, deux quantités différentes, ou inconnu/corrompu) sont protégées **sans sélection / sans rotation**. Une seule copie LAB valide, ou deux byte-à-byte identiques, est lisible en mode explicite et toujours sans rotation. Ce n'est pas encore une autorisation de sauvegarde. Les deux copies entièrement ordinaires sont déléguées au lecteur normal, non réimplémenté par ce module. Nulle écriture. Une future autorité devra ordonner les révisions d'une vraie même trajectoire, admettre leur avancée monotone et protéger les divergences, plutôt que déduire une priorité de la quantité renouvelable.

**Limites** : le codec n'a aucun branchement vivant. Un ancien lecteur ne peut pas protéger rétroactivement une copie à laquelle on retire à la fois le marqueur et les données de capacité. Donnée sans marqueur est protégée par ce nouvel adaptateur quand celui-ci est utilisé ; on ne revendique pas ce comportement pour le build .129 public dont le code est inchangé. La présence d'un état LAB déchiffrable ne certifie ni la pose, ni la visite de l'îlot, ni un geste, ni l'asset monté. Les contrôles natifs d'autorité, appuis, chevauchements, accès, rendu Blender réel, repousse, geste et UI sont des tranches B/C séparées. Pas de ressource ou déplacement créé. NO GO activation.

## RED/GREEN observé

1. [RED 32c63fb1](https://github.com/FabienROSIER/Duskvarn/tree/32c63fb116d76a8f6f4a95197379ded61ada28d5), 6 assertions rouges (0/6) car module absent ; aucune erreur de syntaxe ni test supprimé.
2. Premier module local : 6/6 + TS strict. Puis un témoin indépendant a révélé une trace malformée `requires:"aulnaie-ressources.v1"` sans record classée invalid au lieu de protected. 5/6 (rouge exact sur cette assertion). [Tests renforcés f203a600](https://github.com/FabienROSIER/Duskvarn/tree/f203a60043bb49dd81776b1f6557f408a5c09741) : chaîne, objet malformé et delta racine répertoriés. Correction limitée au module pour protéger ces traces même hors de la forme nominale.
3. [Source 8d57c82a](https://github.com/FabienROSIER/Duskvarn/tree/8d57c82a258c678531183404ab77d63c533c5643) : 6/6 puis suite complète 977/977, voir ci-dessous.

Le test `tests/aulnaie-ressources-codec.test.ts` produit deux graines, vrais parcours moteur v6 digue / v7 traversée Cloches / v8 arpentage et retour / v9 forge, et compare sur 8 carnets authentiques base/extension/réouverture. Les v1/v5 sont également réellement lus et non migrés. Le test ancien lecteur exerce réellement `readCarnet('1', true)` + `slotWriter` obsolète sur Map en mémoire, 2 ordres primaire/secours × 8 vrais carnets = 16/16, zéro écriture et voisin octet exact. Le test paire nouvelle compare 72 situations lecture par accord/refus et 8×3 protections par défaut ; rien ne peut écrire.

## Vérification finale

```sh
node --experimental-strip-types --test --test-concurrency=1 tests/*.test.ts
# tests 977, pass 977, fail 0, cancelled 0, skipped 0, todo 0
# duration_ms 160770.571613, exit 0
python3 scripts/ci/test_pilot.py
python3 scripts/ci/test_promote.py
python3 scripts/ci/test_planner.py
# 31 + 22 + 7 = 60 ; tous OK
npm run build
# inclut tsc --noEmit, Vite 8.4.4, exit 0
node node_modules/@playwright/test/cli.js test --list
# Total: 612 tests in 197 files
```

- [Log natif complet](proofs/aulnaie-codec-a-native-25dec.log), 100243 octets, SHA256 `622d4a4ec81ef743eb1991e92d4b9ef66de82d029d6eea2350c9939895c39094`. Les fichiers source/test/trace ont été re-téléchargés et comparés exacts après dépôt.
- **82/82 fichiers dist SHA256 identiques** aux vrais octets publics .129 (hors fichiers CI de provenance build.txt et SHA256SUMS, pas générés par Vite local). Manifeste du dist local, `find . -type f -print0 | sort -z | xargs -0 sha256sum | sha256sum` : `e22250115d7e683e1ec2a8272adf290160b27fbb0f808048f4157ae094093722`. Le nouveau module ne fait donc partie d'aucun chunk runtime.
- Liste Playwright .129 et LAB textuelle exacte, SHA256 des deux `78c9645daf5bf2909889b9046fa103328071444229e04fe92780cd8f6dcf4219`. Inventaire seulement, aucune exécution Chrome ; les 612 parcours restent à exécuter pour toute release. Avertissements npm http-proxy et taille de chunk Vite historiques, compilation réussie.
- SHA256 source `d29fcfb2674fb9be008bae69a9af61a5f061d4e3c69424139a422b1e64f4d0c6`, test `9e88340919eb404af254716ccfc8924e77d10be9800c64e2d61d57032f1ccf9f`.

### Sonde supplémentaire de composition (fixtures, non jeu à partir de zéro)

Un vrai camp payé par les transactions existantes `mixedCoveredCamp(g,true)`, mais financement/pose initiale de fixture, est greffé sur des wrappers v7/8/9 réellement joués graine42. Il contient angle, plancher porteur, auvent, J2/J3, sciage couvert, 100 pièces payées et la voile gratuite historique en 101e. Les trois extensions LAB donnent une liste `requires` composée exacte (ordre ancien inchangé + un seul jeton Aulnaie à la fin) ; vrai ancien lecteur les classe futures, nouveau lecteur restitue 3/3 bases byte-exact. Deux vrais carnets post-finale Cité (`fours-apres-cite-42.v7.json` terrasses et `fours-apres-cite-233.v7.json` ponton) restent identiques 2/2. Cette sonde ne prétend pas un parcours intégral avec tout le camp construit à la main.

```js
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import * as g from './src/world.ts';
import {mixedCoveredCamp} from './tests/auvent-debit-fixture.ts';
import {fixtureMurFerrure} from './tests/fours-fixture.ts';
import {journey,fixtureRivageApresApprentissage} from './tests/arpenteur-fixture.ts';
import {readClochesSession,saveClochesSession,futureClochesSession} from './src/cloches-session.ts';
import {encodeAulnaieCarnet,readAulnaieCarnet,AULNAIE_FIBRE_ID,AULNAIE_RESOURCES_CAPABILITY} from './src/aulnaie-ressources-codec.ts';
const raws=[saveClochesSession(journey(42).session),
 saveClochesSession(fixtureRivageApresApprentissage(42).session),fixtureMurFerrure(42).raw];
for(const raw of raws){
 const s=readClochesSession(raw),{s:camp}=mixedCoveredCamp(g,true);
 Object.assign(s.world,{j2:camp.j2,serial:camp.serial,atelier:camp.atelier,
   buildings:camp.buildings,choice:camp.choice,axe:camp.axe,bag:camp.bag});
 const legacy=saveClochesSession(s);
 assert.equal(saveClochesSession(readClochesSession(legacy)),legacy);
 const marked=encodeAulnaieCarnet(legacy,{id:AULNAIE_FIBRE_ID,left:3});
 assert(marked);const j=JSON.parse(marked),b=JSON.parse(legacy);
 assert.deepEqual(j.requires,[...b.requires,AULNAIE_RESOURCES_CAPABILITY]);
 assert(futureClochesSession(marked));
 const lab=readAulnaieCarnet(marked,{lab:true});
 assert.equal(lab.status,'lab');assert.equal(lab.baseRaw,legacy);
 console.log({version:b.version,requires:j.requires,parts:b.buildings.length+3,
  freeSail:b.choice,baseByteExact:true});
}
for(const seed of [42,233]){
 const raw=readFileSync('./tests/fixtures/fours-apres-cite-'+seed+'.v7.json','utf8');
 const s=readClochesSession(raw);assert(s.world.cite);
 const marked=encodeAulnaieCarnet(raw,{id:AULNAIE_FIBRE_ID,left:3});assert(marked);
 const lab=readAulnaieCarnet(marked,{lab:true});assert.equal(lab.baseRaw,raw);
 console.log({seed,cite:s.world.cite,version:7,baseByteExact:true});
}
```

## Étape suivante autorisée séparément

Tranche B : planche/asset réemployé original (pas de nouvelle forme), scan 32 graines et vraie collision/terrain/accès, contrôle modèle monté et propriétaire sans récolte/dépense ; confronter le site déjà identifié à des camps historiques occupant la zone. Tranche C après validation : autorité explicite, transaction native liée au modèle et à la vraie voie, repousse et lecture/écriture intégrées ; préserver ancien slot, backup, epoch, coexister avec J6 et nouvelles capacités futures selon la branche réelle. Ce document ne permet pas de lancer l'activation.
