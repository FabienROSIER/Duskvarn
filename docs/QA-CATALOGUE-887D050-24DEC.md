# QA navigateur réelle du catalogue LAB 887d050

Arbre exact `0dce847944907e39976f2896236c4a4dfc7e038d`, commit `887d0507360ec0556a0bffdb5aa657dde4ee7e6b`, cloud Dot, Chromium 158, 1 worker, 0 retry, stop au premier échec. Pas de production. Durée 3,6 min. [Journal brut](proofs/catalogue-887d050-24dec/catalogue-887d050-browser.log).

**5 réussites / 1 échec / 1 non exécuté**. Les trois aides historiques : vrai pic fabriqué en portrait, production paysage, foyer/mur/toit bureau sans toucher au stock. Nouveaux tests de catalogue : 320×480 et 844×390 réussis, visée et commandes indépendantes, 44 px mesurés, coûts natifs, refus sans débit. Les captures sont les PNG natifs de ces tests, sans manipulation :

- [320 famille Camp](proofs/catalogue-887d050-24dec/familles-camp-320.png), [320 refus](proofs/catalogue-887d050-24dec/familles-refus-320.png).
- [844 famille Camp](proofs/catalogue-887d050-24dec/familles-camp-844.png), [844 refus](proofs/catalogue-887d050-24dec/familles-refus-844.png).

**RED bureau 1280×720** : `End` clavier arrive à Camp, mais le select indiquait déjà Camp au démarrage (plan actif Foyer), alors que le défilement était en haut. Aucun événement change ni déplacement ; `scrollTop=0`. Défaut UX réel, pas une dispense de test. Test verrou Établi I non exécuté ; anciens compact non exécutés dans cette fenêtre. Correctif minimal séparé `c2051fb8779f7b0f9eebbebf0f545674100e57aa`, remet le sélecteur au premier groupe visible quand la liste est ouverte, sans changer le vrai plan actif. 861 CPU, type/build OK, neuf specs listées ; **retest navigateur encore à faire**. Les images du présent rapport appartiennent uniquement à 887d050, pas au correctif.
