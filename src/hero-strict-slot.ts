import type {Object3D} from 'three';
export type HeroStatus='attente'|'chargement'|'indisponible'|'blender';
export function heroRetryUrl(source:string,attempt:number){if(attempt<=1)return source;const url=new URL(source);url.searchParams.set('retry',String(attempt));return url.href;}
/** An authored actor is the only object this slot can install. Timeout cannot mount a late model. */
export function createStrictHeroSlot<T extends Object3D>(carrier:Object3D,load:(attempt:number)=>Promise<T>,release:(asset:T)=>void,timeout=12000,onStatus: (status:HeroStatus)=>void=()=>{}){
 let status:HeroStatus='attente',asset:T|undefined,pending:Promise<void>|undefined,dead=false,attempt=0;
 function set(next:HeroStatus){status=next;onStatus(next);}
 function request(retry=false){
  if(dead||asset||pending||status==='indisponible'&&!retry)return pending;
  set('chargement');const id=++attempt;
  pending=new Promise<T>((resolve,reject)=>{
   let expired=false;const timer=setTimeout(()=>{expired=true;reject(Error('Délai du Naufragé dépassé'));},timeout);
   void Promise.resolve().then(()=>load(id)).then(model=>{if(expired)release(model);else{clearTimeout(timer);resolve(model);}},error=>{clearTimeout(timer);if(!expired)reject(error);});
  }).then(model=>{if(dead){release(model);return;}asset=model;carrier.add(model);set('blender');},()=>{if(!dead)set('indisponible');}).finally(()=>pending=undefined);
  return pending;
 }
 return {request,status:()=>status,ready:()=>!!asset,model:()=>asset,dispose(){if(dead)return;dead=true;if(asset){carrier.remove(asset);release(asset);asset=undefined;}}};
}
