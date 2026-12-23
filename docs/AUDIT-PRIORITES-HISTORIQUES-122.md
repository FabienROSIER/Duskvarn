# Audit de provenance historique : prioriser sans confondre Blender et procédural

Base audit exhaustive .120 [historique](AUDIT-PROVENANCE-BLENDER-120.md). 25 sources Blender éditables dont la planche originale prospective indépendante n'est pas démontrable dans l'historique accessible ; ce ne sont pas 25 modèles procéduraux runtime ! Classement de reprise si la vraie planche antérieure ne peut pas être retrouvée, selon la fréquence/importance visuelle, non d'après une prétendue absence de Blender.

| Priorité | Familles (chemins sous art/) |
|---|---|
| P0 — joueur, outils/acteurs fréquents (6) | naufrage/Naufrage.blend (**reprise prospective .122**), cape-doublee/CapeDoublee.blend, pic-carrier/PicCarrier.blend, fend-sel/Fend-Sel.blend, patelle-de-veille/PatelleDeVeille.blend, canot/Canot.blend |
| P1 — structures et objets de base (8) | abri/Abri.blend, voile-refuge/VoileRefuge.blend, foyer/Foyer.blend, mur/Mur.blend, etabli/Etabli.blend, potager/Potager.blend, scierie/Scierie.blend, ressources-rivage/Ressources-Rivage.blend |
| P2 — décor/site accessible et mécanismes usuels (6) | refuge-roche/Refuge.blend, reserve-basalte/ReserveBasalte.blend, vestiges/Vestiges-Rivage.blend, quai-rivage/Quai.blend, ponton-goulet/Ponton.blend, treuil/Treuil.blend |
| P3 — mécanismes localisés plus rares (5) | stations-cable/Stations.blend, bac-cable/Bac.blend, carrelet-goulet/carrelet-goulet.blend, carrelet-goulet/contrepoids-goulet.blend, fours-cloches/Fours.blend |

Rivage et Hache précédents classés à part : seules captures références retrouvées, pas une planche prospective indépendante. Hache désormais reprise .121 planche avant modèle, sans crédit rétroactif ; Rivage famille d'importance haute. Casier : SVG présent, chronologie avant Blender à retrouver ; ne pas refaire inutilement si cette preuve existe. Les 15 familles modernes ont déjà des planches visuelles, voir audit initial. Aucun nouveau re-author automatique sur .122 hormis le Naufragé.

## Naufragé, priorité P0
L'historique .1.7 commit 4205bcdb8a3f740d8264f62bf477c34aff1a76be introduit vrai Blender, GLB, atlas, scripts et plan d'ingénierie ; README atteste une planche interne face/profil/dos/3/4 issue de deux captures mais fichier original antérieur non retrouvé. Le rig inspecté = 20 bones, 16 deform groups, une vraie skin, inverse bind et ancres Grip/Sole, pose runtime et IK. Le re-author .122 a une planche originale indépendante scellée bcb4f5f0 avant sculpture, vrai .blend éditable, atlas original sur UV historiques, préserve la géométrie de contacts, poids, topologie, rig et ABI ; ne transforme pas rétroactivement l'ancien certificat de provenance.
