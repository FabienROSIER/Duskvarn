export type Mix={ambience:number,effects:number,music:number};
export const MIX_KEY='duskvarn-mix-1';
export const DEFAULT_MIX:Readonly<Mix>=Object.freeze({ambience:.7,effects:.8,music:.32});
type Read=Pick<Storage,'getItem'>;
type Write=Pick<Storage,'setItem'>;
const level=(v:unknown,fallback:number)=>typeof v==='number'&&Number.isFinite(v)?Math.max(0,Math.min(1,v)):fallback;
function normalize(o:Partial<Mix>):Mix{
 return {ambience:level(o.ambience,DEFAULT_MIX.ambience),effects:level(o.effects,DEFAULT_MIX.effects),music:level(o.music,DEFAULT_MIX.music)};
}
export function readMix(store:Read):Mix{
 try{
  const v=JSON.parse(store.getItem(MIX_KEY)??'null');
  if(v?.v===1)return normalize(v);
 }catch{}
 return {...DEFAULT_MIX};
}
export function saveMix(store:Write,mix:Mix):boolean{
 try{store.setItem(MIX_KEY,JSON.stringify({v:1,...normalize(mix)}));return true;}catch{return false;}
}
