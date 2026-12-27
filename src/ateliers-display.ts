import * as T from 'three';
import type {AtelierPack,AtelierPart} from './ateliers-blender.ts';
import {constructionDeadline} from './construction-blender.ts';
import {legacyBuildingShore} from './rive-ouvrages.ts';
import {atSea,dist,benchPhysicalII,type State} from './world.ts';

export type AtelierKind='etabli'|'casier'|'caillebotis';
export type AtelierStatus='attente'|'chargement'|'indisponible'|'blender';
type Models={bench?:AtelierPart;casier?:AtelierPart;pack?:AtelierPack};
export function atelierVariant(kind:AtelierKind,up:boolean,models:Models):{part:AtelierPart|undefined;label:string}{
  if(kind==='casier')return {part:models.casier,label:models.casier?'casier':'aucun'};
  if(kind==='caillebotis')return {part:models.pack?.Caillebotis,label:models.pack?'caillebotis':'aucun'};
  if(up&&models.pack)return {part:models.pack.WorkbenchII,label:'II'};
  return {part:models.bench,label:models.bench?(up?'I provisoire':'I'):'aucun'};
}

/** A fresh placement is I; a moved source retains its actual paid tier. */
export function benchPreviewII(s:State,sourceId?:string|null){const b=sourceId?s.buildings.find(x=>x.id===sourceId):undefined;return !!b&&benchPhysicalII(s,b);}

export function atelierAssetBarrier(s:State,ready:{bench:boolean;pack:boolean;casier:boolean;triangles?:boolean},excursion:boolean){
  if(excursion||atSea(s))return false;
  return s.buildings.some(b=>legacyBuildingShore(b)===s.region&&dist(b,s.player)<=6&&
    (b.kind==='casier'?!ready.casier:b.kind==='caillebotis'&&b.angleSol!==undefined?!ready.triangles:b.floorBearing?!ready.pack:b.kind==='etabli'&&!(ready.bench||benchPhysicalII(s,b)&&ready.pack)));
}

/** Retry is manual; a late completion has no renderer owner. */
export function createAtelierAssetSlot<A extends {dispose():void}>(load:(attempt:number)=>Promise<A>,onStatus:(status:AtelierStatus)=>void,timeout=12000){
  let status:AtelierStatus='attente',asset:A|undefined,pending:Promise<void>|undefined,dead=false,attempt=0;
  const set=(s:AtelierStatus)=>{status=s;onStatus(s);};
  function request(retry=false){
    if(dead||asset||pending||status==='indisponible'&&!retry)return pending;
    set('chargement');
    const n=++attempt;
    pending=constructionDeadline(()=>load(n),timeout).then(next=>{
      if(dead){next.dispose();return;}
      asset=next;set('blender');
    },()=>{if(!dead)set('indisponible');}).finally(()=>{pending=undefined;});
    return pending;
  }
  return {request,status:()=>status,asset:()=>asset,dispose(){if(dead)return;dead=true;asset?.dispose();asset=undefined;}};
}

/** Asset owner retains geometry/material ownership; neither placement nor ghost bakes a duplicate. */
export function mountAtelierPart(root:T.Group,current:T.Mesh|undefined,part:AtelierPart|undefined,material?:T.Material){
  if(!part){if(current)current.visible=false;return current;}
  const child=current??new T.Mesh(part.geometry,material??part.material);
  if(!current){child.castShadow=child.receiveShadow=!material;root.add(child);}
  if(child.geometry!==part.geometry)child.geometry=part.geometry;
  if(child.material!==(material??part.material))child.material=material??part.material;
  child.visible=true;
  return child;
}
