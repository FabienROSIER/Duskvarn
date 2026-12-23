import type {makeCalcaireBlender} from './calcaire-blender.ts';
type Asset=Awaited<ReturnType<typeof makeCalcaireBlender>>;export type CalcaireStatus='attente'|'chargement'|'erreur'|'blender';
function deadline(load:()=>Promise<Asset>,ms:number):Promise<Asset>{return new Promise((resolve,reject)=>{let expired=false;const timer=setTimeout(()=>{expired=true;reject(Error('Délai du décor calcaire dépassé.'));},ms);void Promise.resolve().then(load).then(a=>{if(expired)a.dispose();else{clearTimeout(timer);resolve(a);}},e=>{clearTimeout(timer);if(!expired)reject(e);});});}
export function calcaireRetryUrl(url:string,attempt:number){if(attempt<=1)return url;const u=new URL(url);u.searchParams.set('retry',String(attempt));return u.href;}
export function createCalcaireAssetSlot(load:(attempt:number)=>Promise<Asset>,timeout=12000){let status:CalcaireStatus='attente',asset:Asset|undefined,pending:Promise<void>|undefined,dead=false,attempt=0;
 function request(retry=false){if(dead||asset||pending||status==='erreur'&&!retry)return pending;status='chargement';const id=++attempt;pending=deadline(()=>load(id),timeout).then(a=>{if(dead){a.dispose();return;}asset=a;status='blender';},()=>{if(!dead)status='erreur';}).finally(()=>{pending=undefined;});return pending;}
 return {request,status:()=>status,model:()=>asset?.model,dispose(){if(dead)return;dead=true;asset?.dispose();asset=undefined;}};}
