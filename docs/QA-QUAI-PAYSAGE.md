# Rivage : voile, avis et départ en 844×390

- Base d'essai : `ace38402c9786d61b304dc2e45423a04ae5786a2`. En paysage court
  souris, le bandeau de messages et ses commandes étaient alignés en bas sur
  les actions du terrain. Le bouton « Choisir la voile » et l'indice de froid
  entraient dans la même zone qu'« Embarquer » après le retour du tour du Rivage.
- Le CSS réserve 76 px au-dessus de cette rangée et laisse le comparateur libre
  à droite. Il ne s'applique que lorsque la voile est disponible à quai, en
  paysage court à partir de 761 px avec pointeur fin. Tactile, portrait, scène,
  gestes, navigation, durée des messages et sauvegarde restent inchangés.
- Le banc part d'une vraie nouvelle partie, paie un foyer, atteint réellement
  l'aube, sort du quai et se refroidit en eau libre selon le moteur. Il revient
  à 18,67 de chaleur, sans avoir choisi la voile. Le navigateur reprend en
  mer, effectue l'accostage, ouvre la voile et sort sans choix, reprend au quai
  puis embarque par un vrai clic/tap. Les coordonnées du clic doivent viser la
  commande ; la voile, la notice et l'indice doivent rester visibles et libres
  des commandes, du comparateur et du manche. Rien n'est injecté après le
  chargement initial.
- Chromium, 844×390, un worker : avant CSS, le test souris reproduit `#hint
  recouvre #gather`, le témoin tactile réussit. Après CSS, les deux réussissent.
- La .105 publique `c65e1060` et `ace3840` ont le même `hud.css` avant retouche.
  Le lecteur et le moteur .105 reprennent et accostent avec la même température,
  la voile disponible et les mêmes carnets, octet pour octet sur 42 et 233.
  Ce lot n'a pas relancé Chromium sur les fichiers publics ni sur téléphone
  physique, et n'est pas publié.

Commande ciblée : `npm run build`, puis
`npm exec -- playwright test tests/quai-paysage.spec.ts --workers=1`.
