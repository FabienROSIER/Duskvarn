type Asset<T>={model:T;dispose():void};
type Status='attente'|'chargement'|'erreur'|'blender';
export const rackBoardPose=(i:number):[number,number,number]=>[0,.2911+.066*Math.floor(i/2),i%2?.115:-.115];
export const moulinRotation=(angle:number,old:number,energy:number,reduced:boolean)=>
 !reduced&&Number.isFinite(energy-old)&&energy>old?(angle+(energy-old)*2.5)%(Math.PI*2):angle;
export function moulinRetryUrl(source:string,attempt:number){
 const url=new URL(source);if(attempt>1)url.searchParams.set('retry',String(attempt));return url.href;
}
export function newMoulinAssetSlot<T>(load:(attempt:number)=>Promise<Asset<T>>,ms=12000){
 let status:Status='attente',asset:Asset<T>|undefined,pending:Promise<void>|undefined,dead=false,attempt=0;
 function request(retry=false):Promise<void>|undefined{
  if(dead||asset||pending||status==='erreur'&&!retry)return pending;
  status='chargement';const n=++attempt;
  pending=new Promise<Asset<T>>((resolve,reject)=>{
   let expired=false;
   const timer=setTimeout(()=>{expired=true;reject(Error('Délai du moulin dépassé.'));},ms);
   void Promise.resolve().then(()=>load(n)).then(model=>{
    if(expired||dead){model.dispose();if(!expired){clearTimeout(timer);reject(Error('Scène du moulin fermée.'));}return;}
    clearTimeout(timer);resolve(model);
   },error=>{clearTimeout(timer);if(!expired)reject(error);});
  }).then(model=>{if(dead){model.dispose();return;}asset=model;status='blender';},
   ()=>{if(!dead)status='erreur';}).finally(()=>{pending=undefined;});
  return pending;
 }
 return {request,status:()=>status,model:()=>asset?.model,dispose(){dead=true;asset?.dispose();asset=undefined;}};
}
