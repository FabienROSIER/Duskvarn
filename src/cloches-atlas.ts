import {archipelagoSheet,atlasPath,atlasPoint,type ArchipelagoSheet} from './carnet.ts';
import {forgeLearned,forgeView} from './fours.ts';
import {presentationCloches,type ClochesSession} from './cloches-session.ts';
import {clochesIsland} from './cloches-island-trial.ts';
import {atSea,boatPose,stock} from './world.ts';

type View='rivage'|'archipelago'|'shoal';
export function positionAtlasCloches(s:ClochesSession,view:View){
  const w=s.world;
  if(s.excursion){
    if(!s.seen||view!=='archipelago')return null;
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
type AtlasCloches=Omit<ArchipelagoSheet,'coasts'>&{coasts:(ArchipelagoSheet['coasts'][number]|{id:'cloches';path:string})[];explorationHint?:string};
export function atlasCloches(s:ClochesSession,northSeen=false):AtlasCloches|null{
  const sheet=archipelagoSheet(s.world);if(!sheet)return null;
  // Orientation facultative : aucune destination révélée avant le premier vrai accostage.
  const clues:string[]=[];
  if(s.seen&&!forgeLearned(s))clues.push('Piste libre · Un ancien atelier à l’ouest du quai des Cloches.'+(s.excursion?'':' En canot, au sud du Goulet, cherche « Prendre la passe ».'));
  else if(!s.seen&&s.world.shoalVisited&&!s.excursion)clues.push('Piste libre · Au sud du Goulet, une passe vers d’autres terres. En canot, cherche « Prendre la passe ».');
  // A known northern landing remains a real memory even during the first southern passage.
  if(s.world.shoalVisited&&(northSeen||!s.excursion||s.seen))clues.push(northSeen?'Dent Blanche · Retour par la passe au nord du Goulet.':'Une autre passe se devine au nord du Goulet.');
  const w=s.world,a=stock(w);
  if(w.shoalVisited&&w.region==='shoal'&&!s.excursion&&!atSea(w)&&!a.cape&&(a.corde<2||w.bag.fibre<2))clues.push('Si possible, emporte 2 cordes et 2 fibres pour une cape, ou fabrique-la à un établi avant de partir.');
  if(s.seen&&!s.excursion&&!atSea(w)&&!w.bag.bois){const f=forgeView(s);if(f.latteTaken&&(f.work==='cold'||!forgeLearned(s)&&f.work!=='prepared'&&f.rawLeft>0))clues.push('Chauffer un fer demande 1 bois.');else if(f.shelterInstalled&&!f.hearthLit)clues.push('Allumer l’ancien foyer demande 1 bois.');}
  const explorationHint=clues.join(' ');
  const base=explorationHint?{...sheet,explorationHint}:sheet;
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
