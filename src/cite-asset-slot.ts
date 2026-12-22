import type {makeCiteBlender} from './cite-blender.ts';
type Asset=Awaited<ReturnType<typeof makeCiteBlender>>;export type CiteAssetStatus='attente'|'chargement'|'erreur'|'blender';
/** One owner per renderer, no retry loop, safe disposal across LOD/seed and late promises. */
export function createCiteAssetSlot(load:()=>Promise<Asset>,onStatus:(status:CiteAssetStatus)=>void){let status:CiteAssetStatus='attente',asset:Asset|undefined,pending:Promise<void>|undefined,dead=false;const set=(v:CiteAssetStatus)=>{status=v;onStatus(v);};function request(retry=false){if(dead||asset||pending||status==='erreur'&&!retry)return pending;set('chargement');pending=Promise.resolve().then(load).then(model=>{if(dead){model.dispose();return;}asset=model;set('blender');},()=>{if(!dead)set('erreur');}).finally(()=>{pending=undefined;});return pending;}
 return {request,status:()=>status,model:()=>asset?.model,dispose(){if(dead)return;dead=true;asset?.dispose();asset=undefined;}};}
