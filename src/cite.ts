/** La halle prolonge réellement la terrasse des Aiguilles, sans nouvelle région marine. */
export type PointCite=Readonly<{x:number;z:number}>;
export type AssiseCite=readonly [minX:number,maxX:number,minZ:number,maxZ:number];
export type OuvrageCite='ponton'|'terrasses';
export type CiteAchevee={ouvrage:OuvrageCite;auPonton?:true};
export type ChantierCite={appui?:OuvrageCite;confirmation?:OuvrageCite};
const hautes:readonly AssiseCite[]=[
  [37,44,2,11], [31,44,6.5,11], // quai haut et passage de retour
  [33.7,38.9,1.9,9.9], // débouché du tablier de service vers la halle, sans balcon des toits
  [29,33,7.5,19.5], [30.5,44,16.5,19.5], // retours de pierre autour de la passe
];
const signe=(seed:number)=>(seed>>>0)%2===0?1:-1;
const retrait=(x:number,z:number,[a,b,c,d]:AssiseCite)=>Math.min(x-a,b-x,z-c,d-z);
export function coteCite(seed:number,x:number,z:number){
  z*=signe(seed);
  let marge=-Infinity;
  for(const assise of hautes)marge=Math.max(marge,retrait(x,z,assise));
  return marge;
}

export const ASSISE_PONTON:AssiseCite=[35,43,9.2,11.8];
export const ASSISE_TERRASSES:AssiseCite=[31.5,43.2,9.1,17.9];
export const JARDINS:AssiseCite=[33.8,40.25,12.25,15.2];
export const CHANTIER:AssiseCite=[31,44,5.4,19.5];
export const dansChantierCite=(seed:number,x:number,z:number)=>retrait(x,z*signe(seed),CHANTIER)>=0;
export const dansJardinsCite=(seed:number,x:number,z:number)=>retrait(x,z*signe(seed),JARDINS)>=0;
export function heightOuvrageCite(seed:number,x:number,z:number,mode:OuvrageCite|undefined){
  if(!mode)return 0;
  const t=Math.max(0,Math.min(1,retrait(x,z*signe(seed),mode==='ponton'?ASSISE_PONTON:ASSISE_TERRASSES)/.78));
  return 1.25*t*t*(3-2*t);
}
export function siteCite(seed:number){
  const sign=signe(seed), pt=(x:number,z:number)=>({x,z:z*sign});
  return {sign,hauts:pt(41,5.5),halle:pt(34,8.5),appuis:{ponton:pt(37.1,8.5),terrasses:pt(42,8.5)},
    flotte:pt(37.7,13.55),jetee:pt(41,10.5),mouillage:pt(41,13.3),
    caisson:{ponton:pt(39,10.5),terrasses:pt(42.08,13.5)}};
}

export const CONSEQUENCES_CITE={
  ponton:'La passe restera ouverte. Tu pourras accoster au ponton à la rame.',
  terrasses:'La passe sera fermée. Les terrasses asséchées seront constructibles à pied.',
} as const;
export function detailFixationCaisson(appui:OuvrageCite){
  return 'Aperçu : rien n’est fixé. '+CONSEQUENCES_CITE[appui]+' Choix définitif, sans matériaux. Le quai haut reste accessible à pied.';
}
