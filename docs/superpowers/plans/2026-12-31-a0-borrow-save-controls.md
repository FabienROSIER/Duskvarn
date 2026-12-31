# Plan de correction A0 (LAB uniquement)
- Base exacte .148 candidate b2a5ff3, source A0 non activée publiquement. Sauvegarder la preuve 14/15 et la trace d'échec.
- RED causal run52975085268 : `snapDisabled:false`, `gatherDisabled:true`, clic prevented:true et pressed:true. Garder la transaction réellement commise, son ACK temporairement retenu uniquement au test.
- Étendre `syncIdentifiedBorrowButtons` aux contrôles ordinaires véritablement bloqués (scopes UI), mémoriser propriété disabled une seule fois par contrôle et la restaurer au relâchement/retour. Exclure les 4 commandes déjà gérées séparément. Aucune modification du verrou, de la fréquence de sauvegarde ni de la logique de construction.
- Rejouer le test causal et le parcours complet sur le véritable main compilé identifié ; ne pas passer à l'activation hors LAB si un seul critère échoue. Contrôler vraie récolte, vraie hache, mur Blender payé, ancienne Dent et slot ordinaire inchangés à la reprise.
