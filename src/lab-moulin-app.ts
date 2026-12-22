import {atSea,crateTotal,CRATE_LIMIT,dist,recipeState,recipes,stock,type P} from './world.ts';
import {moulinInstallBlocker,readMoulinSession,type MoulinSession} from './lab-moulin-relais.ts';
export const isMoulinLab=(query:URLSearchParams)=>query.getAll('lab').length===1&&query.get('lab')==='moulin';
export const moulinSlot=(id:string)=>'duskvarn-lab120-moulin-'+id;
export const readMoulinCopy=readMoulinSession;
const text:Record<string,string>={
 'liaison':'Scierie ou casier lié indisponible.',
 'liaison-bloquee':'Un obstacle coupe la liaison au casier.',
 'arret':'Transmission arrêtée ; le lot garde sa progression.',
 'rack-plein':'Rack plein : retire des planches.',
 'source-vide':'Moins de 3 bois dans le casier lié.',
 'travail':'Le vent entraîne le moulin.'
};
export function moulinStatusText(status:string,shade:number,screen=false){
 return status==='sans-vent'?(shade<=0?(screen?'Un mur coupe le vent du rotor.':'Rotor à l’ombre du relief.'):'Vent insuffisant.'):(text[status]??'');
}
const near=(s:MoulinSession,p:P)=>!s.cloches.excursion&&s.cloches.world.region==='shoal'&&s.cloches.world.shoalVisited&&!atSea(s.cloches.world)&&dist(s.cloches.world.player,p)<=3.5;
export function inspectMoulinInstall(s:MoulinSession,sawId:string){
 const w=s.cloches.world,saw=w.buildings.find(o=>o.kind==='scierie'&&o.id===sawId);
 if(!saw||!near(s,saw))return {candidates:[],reason:'Approche d’une scierie du Goulet.'};
 const boxes=w.buildings.filter(b=>b.kind==='casier'&&near(s,b)).sort((a,b)=>dist(a,saw)-dist(b,saw));
 const candidates=boxes.filter(b=>!moulinInstallBlocker(s,sawId,b.id,true));
 return {candidates,reason:boxes.length?moulinInstallBlocker(s,sawId,boxes[0].id,true):'Rapproche un casier et un établi sur la même rive.'};
}
export function maxMoulinCharge(s:MoulinSession){
 const m=s.moulin,w=s.cloches.world,saw=w.buildings.find(o=>o.id===m?.sawId),box=w.buildings.find(o=>o.id===m?.crateId);
 return saw&&box&&near(s,saw)&&near(s,box)?Math.max(0,Math.min(w.bag.bois,CRATE_LIMIT-crateTotal(box.crate))):0;
}
export function rackRecipe(s:MoulinSession,id:string){
 const m=s.moulin,w=s.cloches.world,saw=w.buildings.find(o=>o.id===m?.sawId);
 const r=recipes.find(r=>r.id===id),need=r?.cost.planche??0;
 if(!m||!r?.bench||!need||!saw||!near(s,saw)||!w.buildings.some(b=>b.kind==='etabli'&&near(s,b)&&dist(saw,b)<=3.5))return null;
 const use=Math.min(need,m.rack),a=stock(w);
 if(!use||recipeState({...w,atelier:{...a,planche:a.planche+use}},r).why)return null;
 return use;
}
