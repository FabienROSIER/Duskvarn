import type {makeGouletGestesBlender} from './goulet-gestes-blender.ts';
type Asset=Awaited<ReturnType<typeof makeGouletGestesBlender>>;
export type GouletGestesStatus='attente'|'chargement'|'erreur'|'blender';
function deadline(load:()=>Promise<Asset>,ms:number):Promise<Asset>{return new Promise((resolve,reject)=>{let expired=false;const timer=setTimeout(()=>{expired=true;reject(Error('Délai des repères du Goulet dépassé.'));},ms);void Promise.resolve().then(load).then(asset=>{if(expired)asset.dispose();else{clearTimeout(timer);resolve(asset);}},error=>{clearTimeout(timer);if(!expired)reject(error);});});}
export function gouletGestesRetryUrl(source:string,attempt:number){if(attempt<=1)return source;const url=new URL(source);url.searchParams.set('retry',String(attempt));return url.href;}
export function createGouletGestesAssetSlot(load:(attempt:number)=>Promise<Asset>,onStatus:(status:GouletGestesStatus)=>void,timeout=12000){
 let status:GouletGestesStatus='attente',asset:Asset|undefined,pending:Promise<void>|undefined,dead=false,attempt=0;
 const set=(v:GouletGestesStatus)=>{status=v;onStatus(v);};
 function request(retry=false){if(dead||asset||pending||status==='erreur'&&!retry)return pending;set('chargement');const id=++attempt;pending=deadline(()=>load(id),timeout).then(model=>{if(dead){model.dispose();return;}asset=model;set('blender');},()=>{if(!dead)set('erreur');}).finally(()=>{pending=undefined;});return pending;}
 return {request,status:()=>status,model:()=>asset?.model,dispose(){if(dead)return;dead=true;asset?.dispose();asset=undefined;}};
}
