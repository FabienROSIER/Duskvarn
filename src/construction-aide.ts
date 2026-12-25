import type { Build } from './world.ts';
import {triangleBaseAngle} from './construction-formes-ui.ts';

/** What the placed object actually does, and how the player uses it. */
export const buildHelp = {
  auvent: ["Auvent de travail", "En mode Lié, vise la scierie ou son emplacement sous l’auvent. Garde le passage avant libre. Pas de bonus thermique ni de vitesse."],
  caillebotis: ['Caillebotis', 'Plan Établi II. En mode Lié, vise le coin de deux murs pour tailler les lattes. 25 % de froid humide en moins. N’abrite pas le feu ; peut porter un casier sur appuis valides.'],
  feu: ['Foyer', 'Réchauffe à proximité. Pose-le sous un toit pour le garder allumé sous la pluie.'],
  porte: ['Porte', 'Requiert un établi à proximité. Ouvre-la ou ferme-la depuis chaque côté.'],
  mur: ['Mur', 'Bloque une charge. Reste derrière, loin des extrémités.'],
  fenetre: ['Mur à fenêtre I', 'Établi à proximité · ne se traverse pas. Aucun abri de vent ni protection de combat.'],
  toit: ['Toit', 'Coupe la pluie. Pose-le au-dessus d’un foyer pour protéger aussi le feu.'],
  etabli: ['Établi', 'Permet de fabriquer pic, cape et tranchant. À côté, ouvre Fabriquer → Établi.'],
  jardin: ['Potager', 'Fait pousser baies et lin. À côté, ouvre Fabriquer → Camp pour semer puis récolter.'],
  casier: ['Casier de repli', 'Garde jusqu’à 12 bois, pierres ou fibres à l’abri des pertes du sac. À côté, ouvre Fabriquer → Camp.'],
  scierie: ['Scierie', 'Débite le bois en planches. À côté, ouvre Fabriquer → Camp pour lancer puis récupérer le lot.'],
} as const satisfies Record<Build, readonly [string,string]>;

/** A resolved triangular deck has the same shelter utility, but only a square
 * can be a valid load-bearing floor. Keep the catalogue copy unchanged. */
export function deckHelpText(angle?:unknown){
  return triangleBaseAngle(angle)===undefined?buildHelp.caillebotis[1]:
    'Ne porte pas de casier : carré seulement. Plan Établi II. En mode Lié, vise le coin de deux murs. 25 % de froid humide en moins. N’abrite pas le feu.';
}
