const smooth=(n:number)=>{const a=Math.max(0,Math.min(1,n));return a*a*(3-2*a);};
const bank=(x:number,z:number,cx:number,cz:number,rx:number,rz:number)=>
  (1-Math.hypot((x-cx)/rx,(z-cz)/rz))*Math.min(rx,rz);
export const AULNAIE_BELVEDERE={x:1,z:33};
export function aulnaieInland(seed:number,x:number,z:number){
  const shift=seed%2===0?1:-1;
  return Math.max(bank(x,z,-1,18,3.8,10),bank(x,z,shift*2.7,30,7.4,8.7),
    bank(x,z,-15,34,3.3,4.2),bank(x,z,15,34,3.3,4.1));
}
export function aulnaieHeight(seed:number,x:number,z:number){
  return .93*smooth(aulnaieInland(seed,x,z)/1.35);
}

export type DiguePosition='oseraie'|'mare';
export const DIGUE_MANIVELLE={x:1,z:33};
export const DIGUE_Z=34;
export function aulnaieDigue(position:DiguePosition){
  return position==='oseraie'?{from:-15,to:2}:{from:0,to:15};
}
export function aulnaieDeck(position:DiguePosition,x:number,z:number){
  const {from,to}=aulnaieDigue(position);
  return x>=from&&x<=to&&Math.abs(z-DIGUE_Z)<=1.4?.93:0;
}

export const VEILLEMER_CLAIE={x:0,z:36.4};
export const VEILLEMER_PASSAGE={x:-6.9,z:36.4,width:16.2,depth:2.1};
export function veillemerDeck(x:number,z:number){
  const {x:cx,z:cz,width,depth}=VEILLEMER_PASSAGE;
  return Math.abs(x-cx)<=width/2&&Math.abs(z-cz)<=depth/2?.93:0;
}
export const VEILLEMER_CORDAGE={x:0,z:34.85};
export const PONTON_AULNAIE={land:{x:-15,z:36.4},berth:{x:-15,z:41.35}};
