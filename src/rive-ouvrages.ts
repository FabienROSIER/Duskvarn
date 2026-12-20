/** Appartenance historique d'un ouvrage (ou de son plan) sur la carte à deux rives.
 * Ce n'est ni un test de sol/eau, ni la validation de la position du joueur à pied ou à bord.
 */
export function legacyBuildingShore({x}: Readonly<{x:number}>):'home'|'shoal'{
  return x>110?'shoal':'home';
}
