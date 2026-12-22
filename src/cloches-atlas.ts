import {archipelagoSheet,atlasPath,atlasPoint} from './carnet.ts';
import {presentationCloches,type ClochesSession} from './cloches-session.ts';
import {clochesIsland} from './cloches-island-trial.ts';
import {atSea,boatPose} from './world.ts';

type View='rivage'|'archipelago'|'shoal';
export function positionAtlasCloches(s:ClochesSession,view:View){
  const w=s.world;
  if(s.excursion){
    if(s.excursion.kind==='dent'||!s.seen||view!=='archipelago')return null;
    const displayed=presentationCloches(s)!;
    return {player:displayed.player,atSea:displayed.atSea};
  }
  const sea=atSea(w);
  if(view!=='archipelago'&&(sea||w.region!==(view==='shoal'?'shoal':'home')))return null;
  const boat=sea?boatPose(w):null;
  return {player:boat?{x:boat.x,z:boat.z,a:boat.heading}:w.player,atSea:sea};
}

// Keep the baseline beyond the south coast, the 7-unit heading arrow and the 10-unit letter box.
export const clochesLabelY=(centerY:number)=>centerY+13+8+11+2;
const coastLines=new Map<number,string>();
export function atlasCloches(s:ClochesSession){
  const base=archipelagoSheet(s.world);if(!base)return null;
  if(!s.seen&&!s.excursion)return base;
  const marks=base.marks.filter(m=>m.id!=='joueur'),position=positionAtlasCloches(s,'archipelago');
  if(position)marks.unshift({id:'joueur',label:'Toi',...atlasPoint(position.player)});
  if(!s.seen)return {...base,marks};
  const {center,outline,dock}=clochesIsland(s.world.seed);
  let path=coastLines.get(s.world.seed);
  if(!path){
    path=atlasPath(outline,true);coastLines.set(s.world.seed,path);
    if(coastLines.size>32)coastLines.delete(coastLines.keys().next().value!);
  }
  return {...base,height:Math.max(base.height,clochesLabelY(atlasPoint(center).y)+9),coasts:[...base.coasts,{id:'cloches' as const,path}],
    marks:[...marks,{id:'cloches',label:'Cloches creuses',...atlasPoint(center)},
      {id:'cloches-quai',label:'Quai des Cloches',...atlasPoint(dock.berth)}]};
}
