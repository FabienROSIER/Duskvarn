# Instructions

- Following Playwright test failed.
- Explain why, be concise, respect Playwright best practices.
- Provide a snippet of code with the fix, if possible.

# Test info

- Name: j6-scene-preview.lab.ts >> 320×480 >> canonical menu and loaded D/L scene, strictly disabled confirmation
- Location: tests/lab/j6-scene-preview.lab.ts:24:2

# Error details

```
Test timeout of 150000ms exceeded.
```

# Page snapshot

```yaml
- generic [ref=e1]:
  - 'generic "Île de Duskvarn : terrain de jeu en trois dimensions" [ref=e2]'
  - text: ▲
  - dialog "En pause" [ref=e3]:
    - generic [ref=e4]:
      - generic [ref=e5]:
        - heading "En pause" [level=2] [ref=e7]
        - button "Reprendre" [ref=e8] [cursor=pointer]
      - generic [ref=e9]:
        - generic [ref=e10]:
          - generic [ref=e11]: Emplacement de sauvegarde
          - combobox "Emplacement de sauvegarde" [ref=e12]:
            - option "Carnet 1" [selected]
            - option "Carnet 2"
            - option "Carnet 3"
        - button "Sauvegarder" [ref=e13] [cursor=pointer]
        - button "Retour à l’accueil" [active] [ref=e14] [cursor=pointer]
        - button "Exporter le carnet" [ref=e15] [cursor=pointer]
        - generic [ref=e16] [cursor=pointer]:
          - text: Importer un carnet
          - button "Importer un carnet" [ref=e17]
        - button "Son activé" [ref=e18] [cursor=pointer]
      - group [ref=e19]:
        - generic "Modèles 3D" [ref=e20] [cursor=pointer]
      - group [ref=e21]:
        - generic "Derniers messages" [ref=e22] [cursor=pointer]
      - group [ref=e23]:
        - generic "Volumes" [ref=e24] [cursor=pointer]
      - group [ref=e25]:
        - generic "Commandes de jeu" [ref=e26] [cursor=pointer]
```