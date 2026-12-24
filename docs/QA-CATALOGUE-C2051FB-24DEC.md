# QA navigateur réelle du correctif clavier LAB c2051fb

Commit `c2051fb8779f7b0f9eebbebf0f545674100e57aa`, arbre `0fe77c6c5cdb3d47d355b92e7b2fc0a71e814399`, cloud Dot, Chromium 158, 1 worker et zéro retry. Deux exécutions, chacune stop au premier échec. Aucun déploiement.

**4/4 nouveaux tests réussis** : bureau 1280×720, Établi I verrouillé, portrait 320×480, paysage 844×390. Le défaut réel de `End` clavier est corrigé : ouverture sur première famille, changement au Camp défile, choix du plan natif intact, réouverture compacte conserve Mur. À chaque taille un refus conserve le sac et les bâtiments, commandes de pose visibles et cibles ≥44px. [Journal PC/locked](proofs/catalogue-c2051fb-24dec/catalogue-c2051fb-pc-locked.log), [journal mobile](proofs/catalogue-c2051fb-24dec/catalogue-c2051fb-mobile.log).

Captures PNG réelles et non retouchées du commit c2051fb :
- [320 Camp](proofs/catalogue-c2051fb-24dec/familles-camp-320.png) / [320 refus](proofs/catalogue-c2051fb-24dec/familles-refus-320.png)
- [844 Camp](proofs/catalogue-c2051fb-24dec/familles-camp-844.png) / [844 refus](proofs/catalogue-c2051fb-24dec/familles-refus-844.png)
- [1280 Camp](proofs/catalogue-c2051fb-24dec/familles-camp-1280.png) / [1280 refus](proofs/catalogue-c2051fb-24dec/familles-refus-1280.png)

**Historique compact portrait RED** : panneau ouvert 232 px, replié 233,765625 px (ligne d’ancrage détecté supplémentaire). Le repli masque le catalogue mais ne réduit plus le panneau ; on conserve l’assertion historique. Historique paysage non exécuté par stop au premier échec. Le correctif séparé CSS `656a21b138c4313ca77f45dbc82f88e7d31c7d7d` limite uniquement le panneau réellement replié (49dvh, marges inter-fiche réduites), sans modifier les dimensions des boutons ni les textes. 861 CPU + type/build OK, **nouveau retest navigateur requis**. Les trois aides historiques avaient réussi sur 887d050, non rejouées ici. Ne pas attribuer les captures de ce rapport à un autre commit.
