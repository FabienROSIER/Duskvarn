import type { Build } from './world.ts';

/** What the placed object actually does, and how the player uses it. */
export const buildHelp = {
  caillebotis: ['Caillebotis', 'Établi II : marchable et 25 % de froid humide en moins sur les lattes. Ne coupe pas la pluie et ne protège pas un feu.'],
  feu: ['Foyer', 'Réchauffe à proximité. Pose-le sous un toit pour le garder allumé sous la pluie.'],
  porte: ['Porte', 'Requiert un établi à proximité. Ouvre-la ou ferme-la depuis chaque côté.'],
  mur: ['Mur', 'Bloque une charge. Reste derrière, loin des extrémités.'],
  toit: ['Toit', 'Coupe la pluie. Pose-le au-dessus d’un foyer pour protéger aussi le feu.'],
  etabli: ['Établi', 'Permet de fabriquer pic, cape et tranchant. À côté, ouvre Fabriquer → Établi.'],
  jardin: ['Potager', 'Fait pousser baies et lin. À côté, ouvre Fabriquer → Camp pour semer puis récolter.'],
  casier: ['Casier de repli', 'Garde jusqu’à 12 bois, pierres ou fibres à l’abri des pertes du sac. À côté, ouvre Fabriquer → Camp.'],
  scierie: ['Scierie', 'Débite le bois en planches. À côté, ouvre Fabriquer → Camp pour lancer puis récupérer le lot.'],
} as const satisfies Record<Build, readonly [string,string]>;
