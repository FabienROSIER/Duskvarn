import type {Object3D} from 'three';
import {constructionDeadline} from './construction-blender.ts';
export type CarreletStatus='attente'|'chargement'|'indisponible'|'blender';
export function createCarreletSlot<A extends {scene:Object3D;dispose():void}>(root:Object3D,load:(attempt:number)=>Promise<A>,onStatus:(status:CarreletStatus)=>void=()=>{},timeout=12_000){
  let status:CarreletStatus='attente',asset:A|undefined,pending:Promise<void>|undefined,dead=false,attempt=0;
  const set=(v:CarreletStatus)=>{status=v;onStatus(v);};
  function request(retry=false){
    if(dead||asset||pending||status==='indisponible'&&!retry)return pending;
    set('chargement');const id=++attempt;
    pending=constructionDeadline(()=>load(id),timeout).then(next=>{
      if(dead){next.dispose();return;}asset=next;root.add(next.scene);set('blender');
    },()=>{if(!dead)set('indisponible');}).finally(()=>pending=undefined);
    return pending;
  }
  return {request,status:()=>status,asset:()=>asset,dispose(){if(dead)return;dead=true;if(asset){root.remove(asset.scene);asset.dispose();asset=undefined;}}};
}
