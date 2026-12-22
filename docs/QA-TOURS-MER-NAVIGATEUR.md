# Recette navigateur des deux tours maritimes
Produit exact 66897302f99cd7eac08696d499027588f5f3b1fc, aucun code de
production modifié dans cette tranche. `tests/tour-maritime.spec.ts`.

- Goulet 42, tactile Chromium 320×480 : départ réel du quai historique produit
  par le moteur, tour complet nord→est→sud→ouest commandé par gestes joystick
  natifs. À x=205.198 m, bande nouvelle (coastal-nav.v1), capture terrain, Atlas
  et marqueur. Rechargement de la page : derniers octets intacts à l'accueil,
  pose maritime identique après reprise. Retour au quai, vrai geste Revenir,
  absence d'excursion, de Cité ou de décès. 1m36, vert, browser9.
- Rivage 233, clavier Chromium 844×390 : vrai départ et première demi-boucle
  exécutée par le moteur, unique import de la pose native x≈−79. Depuis ce
  carnet : Atlas ouest dans cadre, rechargement puis tour sud et retour au
  quai par flèches clavier, aucun déplacement injecté. Aucune découverte du
  Goulet ou des Cloches, aucun décès. Test vert dans browser4, durée totale
  de la suite initiale 1m42 (inclut le RED portrait). Les deux variantes
  moteur intégrales 42/233 sont déjà vérifiées dans les tests unitaires.
- Le navigateur n'utilise aucun outil de téléportation ni écriture de state
  après l'import initial. Les checkpoints lisent l'enregistrement issu du
  véritable bouton Pause. Les séquences d'horloge conservent les 1/60 s du
  moteur; seuls les cadres SwiftShader sont moins fréquents.

## Diagnostic des premiers RED
Les gestes de barre artificiellement courts (37–51 ms) suivis d'un tap
immédiat produisaient parfois pointerdown/up corrects sur Pause mais aucun
clic Chromium (trace browser7). Ce n'était pas un mur maritime. Le test
portrait vert espace les gestes de barre de 650 ms, ignore les corrections
infimes et utilise au minimum 65 ms ; aucun deuxième tap n'a été nécessaire
pendant le GREEN. Il ne faut pas interpréter ce constat d'émulation comme
un bug de téléphone physiquement reproduit. Un autre RED comparait à tort
l'instant d'un ancien checkpoint au lieu des octets réellement stockés
avant rechargement : même pose, écart d'horloge 0.233 s. L'assertion finale
compare le dernier carnet effectivement enregistré avant recharge, puis
la pose réelle. La variante clavier verte antérieure utilisait des
espacements plus courts et cette comparaison stricte ; le même chemin
moteur et le même produit sont conservés dans le fichier final.

Captures hors dépôt : dossier des preuves de la recette. Inspection
visuelle : relief oriental Goulet et plage ouest Rivage réellement rendus,
Atlas avec repères dans leurs marges en portrait et paysage.

Aucun push ni déploiement.
