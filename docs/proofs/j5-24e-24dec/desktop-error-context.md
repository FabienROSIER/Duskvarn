# Instructions

- Following Playwright test failed.
- Explain why, be concise, respect Playwright best practices.
- Provide a snippet of code with the fix, if possible.

# Test info

- Name: approvisionnement-ui.spec.ts >> appoint 1280×720 >> choix explicites, aperçu pur, annuler/recette/fermeture brûlent le ticket, paiement unique natif
- Location: tests/approvisionnement-ui.spec.ts:22:2

# Error details

```
Test timeout of 120000ms exceeded.
```

# Page snapshot

```yaml
- generic [ref=f1e1]:
  - 'generic "Île de Duskvarn : terrain de jeu en trois dimensions" [ref=f1e2]'
  - banner "État de la partie":
    - generic:
      - generic:
        - generic:
          - generic:
            - text: 19:27 · Jour · N
            - img "en haut"
        - paragraph: "Option : voile de l’épave à l’est"
    - region "État et ressources":
      - generic: Vie 100 · Souffle 100 · Chaleur 81
      - generic: Hache · Bois 0 · Pierre 4 · Fibre 0 · Baies 3
      - generic [aria-hidden]:
        - generic:
          - generic: Vie
          - generic: "100"
        - generic:
          - generic: Souffle
          - generic: "100"
        - generic:
          - generic: Chaleur
          - generic: "81"
      - generic [aria-hidden]:
        - generic:
          - generic: Bois
          - generic: "0"
        - generic:
          - generic: Pierre
          - generic: "4"
        - generic:
          - generic: Fibre
          - generic: "0"
        - generic:
          - generic: Baies
          - generic: "3"
    - text: ×
  - navigation "Caméra" [ref=f1e3]:
    - button "Tourner la caméra à gauche" [ref=f1e4] [cursor=pointer]
    - button "Tourner la caméra à droite" [ref=f1e7] [cursor=pointer]
    - button "Rapprocher la caméra" [ref=f1e10] [cursor=pointer]
    - button "Éloigner la caméra" [ref=f1e13] [cursor=pointer]
    - button "Ouvrir la carte du rivage" [ref=f1e15] [cursor=pointer]
  - generic:
    - paragraph:
      - text: "Explore le littoral et les sous-bois. · Treuil : 69 m"
      - img "à droite"
    - status
  - group "Manche de déplacement tactile" [ref=f1e18]
  - navigation "Actions du personnage":
    - button "Agir" [ref=f1e19] [cursor=pointer]
    - button "Frapper" [ref=f1e23] [cursor=pointer]
    - button "Fabriquer" [ref=f1e27] [cursor=pointer]
    - button "Construire" [ref=f1e31] [cursor=pointer]
    - button "Pause" [ref=f1e35] [cursor=pointer]
  - dialog "Fabrication" [ref=f1e38]:
    - banner [ref=f1e39]:
      - generic [ref=f1e46]:
        - heading "Fabrication" [level=2] [ref=f1e47]
        - generic [ref=f1e48]: Établi accessible
      - button "Fermer" [ref=f1e49] [cursor=pointer]
    - group "Contenu du sac" [ref=f1e52]:
      - generic [ref=f1e53]:
        - text: "0"
        - generic [ref=f1e56]: bois
      - generic [ref=f1e57]:
        - text: "4"
        - generic [ref=f1e60]: pierre
      - generic [ref=f1e61]:
        - text: "0"
        - generic [ref=f1e64]: fibre
      - generic [ref=f1e65]:
        - text: "3"
        - generic [ref=f1e68]: baies
      - generic [ref=f1e69]:
        - text: "1"
        - generic [ref=f1e72]: corde
      - generic [ref=f1e73]:
        - text: "1"
        - generic [ref=f1e76]: planche
    - navigation "Familles de recettes" [ref=f1e77]:
      - button "Outils" [active] [pressed] [ref=f1e78] [cursor=pointer]
      - button "Établi" [ref=f1e79] [cursor=pointer]
      - button "Survie" [ref=f1e80] [cursor=pointer]
      - button "Camp" [ref=f1e81] [cursor=pointer]
    - generic [ref=f1e82]:
      - article [ref=f1e83]:
        - generic [ref=f1e86]:
          - strong [ref=f1e87]: Hache de silex
          - paragraph [ref=f1e88]: Coupe jusqu’à 3 bois par geste.
          - generic [ref=f1e89]:
            - generic "bois · 0 en réserve, 2 requis" [ref=f1e90]: bois 0/2
            - generic "pierre · 4 en réserve, 2 requis" [ref=f1e93]: pierre 4/2
            - generic "fibre · 0 en réserve, 1 requis" [ref=f1e96]: fibre 0/1
        - button "✓ Équipé" [disabled] [ref=f1e99]
      - article [ref=f1e100]:
        - generic [ref=f1e103]:
          - strong [ref=f1e104]: Corde tressée
          - paragraph [ref=f1e105]: Lie les outils et les vêtements.
          - generic "fibre · 0 en réserve, 2 requis" [ref=f1e107]: fibre 0/2
        - button "Matériaux manquants" [disabled] [ref=f1e110]
        - button "Appoint du casier local" [ref=f1e112] [cursor=pointer]
      - article [ref=f1e113]:
        - generic [ref=f1e116]:
          - strong [ref=f1e117]: Planche taillée
          - paragraph [ref=f1e118]: Débite du bois avec la hache.
          - generic "bois · 0 en réserve, 2 requis" [ref=f1e120]: bois 0/2
        - generic [ref=f1e123]:
          - button "Matériaux manquants" [disabled] [ref=f1e124]
          - button "Voir le casier pour retirer du bois" [ref=f1e125] [cursor=pointer]: Voir le casier
        - button "Appoint du casier local" [ref=f1e127] [cursor=pointer]
    - status [ref=f1e129]: Quantités indiquées en réserve / coût.
  - text: · ▲
```