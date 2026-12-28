import type { Build } from './world.ts';
import {triangleBaseAngle} from './construction-formes-ui.ts';

/** What the placed object actually does, and how the player uses it. */
export const buildHelp = {
  auvent: ["Auvent de travail", "En mode Lié, vise la scierie ou son emplacement sous l’auvent. Garde le passage avant libre. Coupe la pluie sous la toile. Au sec, tu reprends lentement de la chaleur. Aucun feu fourni. Scierie bien alignée : durée du nouveau débit −10 %, fixée au lancement du lot."],
  caillebotis: ['Caillebotis', 'Plan Établi II. Lié : vise le coin de deux murs. 25 % de froid humide en moins. N’abrite pas le feu. Carré sec et plat, appui valide : quitte-le puis active au Camp ou pose un casier (porteur sans surcoût).'],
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

/** Plans déjà acquis : indications opérationnelles, pas de contrôle de pose. */
export function buildHelpSuffix(kind:Build,bench2:boolean):string{
 if(!bench2)return '';
 return kind==='casier'?' Sur plancher : vise un carré sec et plat sur appui valide. Si non porteur, quitte-le : la pose l’active sans surcoût.':kind==='scierie'?' En mode Lié, vise un auvent existant : bien aligné, il réduit de 10 % la durée du nouveau débit, fixée au lancement.':'';
}
