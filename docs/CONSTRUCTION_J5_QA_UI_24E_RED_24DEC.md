# QA J5 PC exact 24e3e81 — visibilité intégrale et gestes validés, runner délai RED

Base `24e3e812f307f288931e07c0e6e9b0e6055a1d49`, arbre `acfa69a7238997ec3ab5d27744ee3fa4c87fe2e3`. Parent preuve `ed63d362a0582c7640ed90e75d47941bf27b089a`; jeu source identique à f93 (`git diff f93b297 HEAD -- src` = zéro). Nouvelle allocation Chrome exclusive, build/typecheck verts, Chromium cloud 158.0.8127.0/SwiftShader, Playwright 1.66.1, 1 worker 0 retry, `--forbid-only`, port49320. Aucun setter/horloge virtuelle après chargement initial. Arrêt dès RED et restitution Chrome immédiate. Aucun déploiement. **4 cas restant non exécutés** : mur, stock plein, casier porté/retry, ancien craft. Portrait f93 et porte913 validés sur produit identique, pas requalifiés ici.

## Verdict exact

Le PC est toujours **officiellement RED : Test timeout of 120000ms exceeded**, test 123,626 s, runner 128,362 s (unexpected=1, flaky=0, retry=0). Mais cette fois, le scroll centré réel a résolu le défaut fractionnel du run913 : **les deux assertions `toBeInViewport({ratio:1})` Confirm ET Cancel passent**. Le focus clavier et toutes tailles ≥44 sont conservés. Le vrai screenshot 1280×720 après ces deux assertions montre les deux boutons **entiers**, marge/padding visible avant le footer; aucune retouche ni réduction du seuil.

![PC réel après scroll centré, deux boutons entièrement visibles](proofs/j5-24e-24dec/appoint-planche-1280.png)

Le long parcours a ensuite effectué toutes ses actions et assertions, y compris les dernières, qui ont achevé après le déclenchement du teardown. Cela explique pourquoi le snapshot final montre correctement les deux sorties alors que le runner marque timeout. Ne pas convertir ce RED en PASS.

## Preuve temporelle et métier (trace)

Archive `trace.zip` conservée localement, SHA256 `b079b5b9d0c5e20318e851a9eb457c31f247e0c1419ae129ac2fc5a5f4bbfb39`, non publiée car contient fixture initiale. `desktop-actions.txt` contient l'extraction horodatée des noms/locators des actions, pas les valeurs de carnet. **107 Expect actions sans erreur d'action** dans cette trace ; officiel runner délai global rouge. Trace t monotone en ms : Before Hooks 2867.988, échéance approximative 122867.988, After Hooks commence122939.160. Premier run PC913 échouait bien au ratio après helper insuffisant ; ici plus aucune assertion ratio/focus/stock n'échoue.

| Étape | t (ms) | Résultat observé |
|---|---:|---|
| Confirm ratio1 | 37401.843 → 38126.662 | OK |
| Cancel ratio1 | 38127.207 → 38912.985 | OK |
| Annuler, ticket caché, contrôle bytes | 40168.681 → 42415.205 et suite | OK |
| Onglet Camp/Outils, preview suivant et Escape | 55756.447 et 73793.849 → 74426.921 | OK |
| Planche **confirmation vraie clavier Enter** | 92559.053 → 93985.188 | OK |
| Panel caché, lecture native : bois0/casier bois2 pierre1 fibre2/planche1 | 93985.901 → 94796.746 | OK |
| Corde preview, statut exact, Confirm tap | 104614.298 → 108746.523 | OK |
| Lecture native, casier bois2 pierre1 fibre0, planche1 corde1, pierre4 | 108747.702 → 109181.909 | OK |
| Fermer/Pause/reload/Continue | 109183.078 → 116137.808 | OK |
| Attendre modèles réels, ouvrir Craft | 116138.734 → 121239.112 | OK |
| Outils, panneau corde caché, lecture stock, **dernière assertion corde=1** | 121240.295 → 124111.671 | OK, fini **après** deadline |

Dernière frame originale trace (JPEG natif Playwright800×450 pour viewport1280×720) à t122943.278, juste après déclenchement deadline ; montre déjà carnet rechargé avec 0 bois,4 pierre,0 fibre,3 baies,1 corde,1 planche et aucun aperçu ouvert. Snapshot erreur original confirme les mêmes stocks et onglet Outils. Aucun bug de transaction observé. La qualification officielle exige un nouveau run ciblé vert ; ne pas rejouer les 120s de cette longue suite comme simple retry aveugle.

![Dernière frame originale — stock après vrai reload](proofs/j5-24e-24dec/dusk-j5-24e-pc-last-screencast.jpeg)

## Correction de harnais proposée : séparer PC en deux parcours indépendants, 120s chacun

1. Conserver le parcours et son titre existants pour le volet PC navigation/preview : sélection clavier, initialement vides, coût, focus, tailles, ratio1 Confirm/Cancel, screenshot, annuler, onglets, nouvelle sélection, Escape, reopen, panneau caché et aucun stock débité. Le même chemin avant paiement était achevé en moins de ~80s dans le run lent. Ajouter vérification inventaire/ouvrages après réouverture (ne pas comparer horloge à l’octet après jeu actif).
2. Ajouter un second test PC de confirmation/reprise partant du **même `camp()` natif frais** + vrai boot/open. Nouvelle sélection clavier, preview sans débit, vrai Enter confirm planche et assertions mêmes stocks; corde via même choix/preview/tap, assertions intégrales; vrai fermer/pause/reload/Continue + modèle prêt & fabrication, panneau caché et stock conservé. Aucun setter de transition. Les actions de ce bloc existant ont pris ~43s, nouvelle initialisation incluse budget 120s sans augmenter timeout.

Portrait garde son intégralité et ses gestes inchangés, porte garde120 déjà verte, quatre autres inchangés. Aucun jeu/CSS/fixture de camp modifié, pas de suppression d'assertion. Ne pas revendiquer un PASS du split avant vraie allocation. Ce découpage permet d'isoler les deux responsabilités sans gonfler sans limite les échéances. Garder les contrôles one-shot natifs et les gestes de réinitialisation dans le premier test, paiement dans le second. Aucun nouveau navigateur sans allocation exclusive.

Preuves originales (PNG, JPEG trace, JSON/log/build, snapshot erreur) + extrait actions horodatées et SHA256 dans `proofs/j5-24e-24dec/`, pas de trace.zip/carnet brut public.
