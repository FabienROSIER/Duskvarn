# Instructions

- Following Playwright test failed.
- Explain why, be concise, respect Playwright best practices.
- Provide a snippet of code with the fix, if possible.

# Test info

- Name: plancher-porteur.spec.ts >> P1a support explicite, vrai GLB et carnet · 1280×720
- Location: tests/plancher-porteur.spec.ts:17:2

# Error details

```
Test timeout of 110000ms exceeded.
```

# Page snapshot

```yaml
- generic [active] [ref=f1e1]:
  - 'generic "Île de Duskvarn : terrain de jeu en trois dimensions" [ref=f1e2]'
  - banner "État de la partie":
    - generic:
      - generic:
        - generic:
          - generic:
            - text: 19:44 · Jour · N
            - img "en haut"
        - paragraph: Fabrique une hache · les matériaux sont prêts
    - region "État et ressources":
      - generic: Vie 100 · Souffle 100 · Chaleur 91
      - generic: Bois 17 · Pierre 7 · Fibre 4 · Baies 0
      - generic [aria-hidden]:
        - generic:
          - generic: Vie
          - generic: "100"
        - generic:
          - generic: Souffle
          - generic: "100"
        - generic:
          - generic: Chaleur
          - generic: "91"
      - generic [aria-hidden]:
        - generic:
          - generic: Bois
          - generic: "17"
        - generic:
          - generic: Pierre
          - generic: "7"
        - generic:
          - generic: Fibre
          - generic: "4"
        - generic:
          - generic: Baies
          - generic: "0"
    - text: ×
  - navigation "Caméra" [ref=f1e3]:
    - button "Tourner la caméra à gauche" [ref=f1e4] [cursor=pointer]
    - button "Tourner la caméra à droite" [ref=f1e7] [cursor=pointer]
    - button "Rapprocher la caméra" [ref=f1e10] [cursor=pointer]
    - button "Éloigner la caméra" [ref=f1e13] [cursor=pointer]
    - button "Ouvrir la carte du rivage" [ref=f1e15] [cursor=pointer]
  - generic:
    - status: "Matériaux rendus : 3 bois · 1 fibre."
    - paragraph: Explore le littoral et les sous-bois.
    - status
  - navigation "Actions du personnage":
    - button "Agir" [ref=f1e18] [cursor=pointer]:
      - generic [aria-hidden] [ref=f1e22]: E
    - button "Frapper" [ref=f1e23] [cursor=pointer]:
      - generic [aria-hidden] [ref=f1e27]: Esp
    - button "Fabriquer" [ref=f1e28] [cursor=pointer]:
      - generic [aria-hidden] [ref=f1e32]: F
    - button "Construire" [ref=f1e33] [cursor=pointer]:
      - generic [aria-hidden] [ref=f1e37]: B
    - button "Pause" [ref=f1e38] [cursor=pointer]
  - dialog "Fabrication" [ref=f1e41]:
    - banner [ref=f1e42]:
      - generic [ref=f1e49]:
        - heading "Fabrication" [level=2] [ref=f1e50]
        - generic [ref=f1e51]: Travail à la main
      - button "Fermer" [ref=f1e52] [cursor=pointer]
    - group "Contenu du sac" [ref=f1e55]:
      - generic [ref=f1e56]:
        - text: "17"
        - generic [ref=f1e59]: bois
      - generic [ref=f1e60]:
        - text: "7"
        - generic [ref=f1e63]: pierre
      - generic [ref=f1e64]:
        - text: "4"
        - generic [ref=f1e67]: fibre
      - generic [ref=f1e68]:
        - text: "0"
        - generic [ref=f1e71]: baies
      - generic [ref=f1e72]:
        - text: "0"
        - generic [ref=f1e75]: corde
      - generic [ref=f1e76]:
        - text: "0"
        - generic [ref=f1e79]: planche
    - navigation "Familles de recettes" [ref=f1e80]:
      - button "Outils" [ref=f1e81] [cursor=pointer]
      - button "Établi" [ref=f1e82] [cursor=pointer]
      - button "Survie" [ref=f1e83] [cursor=pointer]
      - button "Camp" [pressed] [ref=f1e84] [cursor=pointer]
    - article [ref=f1e86]:
      - strong [ref=f1e87]:
        - text: Caillebotis n° 1
        - generic [ref=f1e90]: 2,3 m
      - paragraph [ref=f1e91]: Plancher porteur
      - button "Déclasser le plancher" [ref=f1e92] [cursor=pointer]
      - group [ref=f1e93]:
        - generic "Démontage" [ref=f1e94] [cursor=pointer]
    - status [ref=f1e96]: "Matériaux rendus : 3 bois · 1 fibre."
  - text: · ▲
```