import {chantierConflict,chantierAssiseConflict,withMassifChantier} from './ancien-chantier.ts';
/** Laboratory transactions: common materials, actual feet and no position injection. */
import {ASSISE_CAPABILITY,assemblyMaterials,assiseBoxes,assiseGeometry,assiseRect,previewAssise,rectsOverlap,validateAssises,withAssises,type Assise,type AssiseRequest,type AssiseGeometry} from './assises-pente.ts';
import {massifResourceSite,massifActiveSite,type MassifSession} from './massif.ts';
import type {MassifSite} from './massif-terrain.ts';
import {assemble,costs,dist,recipes,type State} from './world.ts';
import {furnitureBody} from './solides-usage.ts';
import {frame,occupied,sweep,PLAYER_CLEARANCE} from './solides.ts';
import type {NavPoint as P} from './navigation.ts';
import {campGeometry,type Camp} from './massif-camp.ts';
export {ASSISE_CAPABILITY};
type Bag=State['bag'];
export type LocalBench=P&{a:number};
export type AssisesState={decks:Assise[];bench?:LocalBench};
const body=furnitureBody('etabli')!;
const no=(why:string)=>({ok:false as const,why}),ok=(why:string)=>({ok:true as const,why});
const finite=(p:P)=>Number.isFinite(p.x)&&Number.isFinite(p.z);
const normalize=(a:number)=>Math.atan2(Math.sin(a),Math.cos(a));
const foot=(s:MassifSession)=>s.massif?.seen&&s.massif.trip?.nav.mode==='moored'&&s.sled?.mode!=='riding'?s.massif.trip.foot:null;
const pay=(b:Bag,c:Bag)=>{for(const k of Object.keys(c) as (keyof Bag)[])b[k]-=c[k];};
const enough=(b:Bag,c:Bag)=>Object.entries(c).every(([k,n])=>n>=0&&b[k as keyof Bag]>=n);
const difference=(a:Bag,b:Bag):Bag=>({bois:a.bois-b.bois,pierre:a.pierre-b.pierre,fibre:a.fibre-b.fibre,baies:a.baies-b.baies});
const canRefund=(b:Bag,c:Bag)=>Object.entries(c).every(([k,n])=>n>=0&&b[k as keyof Bag]+n<=1e6);
const refund=(b:Bag,c:Bag)=>{for(const k of Object.keys(c) as (keyof Bag)[])b[k]+=c[k];};
const setState=(s:MassifSession,decks:Assise[],bench=s.assises?.bench)=>{if(decks.length||bench)s.assises={decks,...(bench?{bench}:{})};else delete s.assises;};
const bbox=(p:P,a:number,hx:number,hz:number)=>assiseRect(p,a,hx,hz);
const benBox=(p:LocalBench)=>bbox(p,p.a,1.015,.415);
export const massifFoundationSite=(s:MassifSession)=>withMassifChantier(s,withAssises(massifResourceSite(s),s.assises?.decks));
export const massifAssiseGeometry=(s:MassifSession)=>validateAssises(massifResourceSite(s),s.assises?.decks??[]);
export function rampOverlap(s:MassifSession,p:P,a:number,hx:number,hz:number){const b=bbox(p,a,hx,hz);return !!massifAssiseGeometry(s)?.some(g=>g.ramp&&rectsOverlap(b,g.ramp.box));}
function works(s:MassifSession){
 const b=s.assises?.bench,c=s.camp,shapes=[];
 if(b)shapes.push(benBox(b));if(c?.roof)shapes.push(bbox(c.roof,c.roof.a,1.85,1.34));if(c?.fire)shapes.push(bbox(c.fire,0,.48,.48));
 return shapes;
}
function conflictWork(s:MassifSession,g:AssiseGeometry){return assiseBoxes(g).some(a=>works(s).some(b=>rectsOverlap(a,b)));}
function conflictPlayer(g:AssiseGeometry,p:P){return assiseBoxes(g).some(a=>rectsOverlap(a,bbox(p,0,PLAYER_CLEARANCE,PLAYER_CLEARANCE)));}
export function previewMassifAssise(s:MassifSession,r:AssiseRequest){
 const player=foot(s);if(!player)return no('Accoste et descends du traîneau.');
 if(!finite(r)||dist(player,r)>6)return no('Approche le chantier.');
 const f=massifResourceSite(s),list=s.assises?.decks??[],old=validateAssises(f,list);if(!old)return no('Assises invalides.');
 const p=previewAssise(f,list,r);if(!p.ok)return p;
 if(chantierAssiseConflict(s,p.geometry)||conflictWork(s,p.geometry)||conflictPlayer(p.geometry,player))return no('Laisse libres les ouvrages et ton appui actuel.');
 const gs=validateAssises(f,[...list,p.assise]);if(!gs)return no('Raccord invalide.');
 const cost=difference(assemblyMaterials(gs),assemblyMaterials(old));
 if(!enough(s.core.world.bag,cost))return {...no('Matériaux manquants.'),cost,geometry:p.geometry};
 return {ok:true as const,why:'Quatre appuis et raccord portés.',assise:p.assise,geometry:p.geometry,cost};
}
export function placeMassifAssise(s:MassifSession,r:AssiseRequest){
 const p=previewMassifAssise(s,r);if(!p.ok)return p;
 pay(s.core.world.bag,p.cost);setState(s,[...(s.assises?.decks??[]),p.assise]);
 return p;
}
export function previewRemoveMassifAssise(s:MassifSession,id:number){
 const player=foot(s),list=s.assises?.decks??[],d=list.find(x=>x.id===id);
 if(!player||!d||dist(player,d)>3.5)return no('Approche cette assise à pied.');
 const f=massifResourceSite(s),g=assiseGeometry(f,d);if(!g.ok)return g;
 if(conflictWork(s,g.geometry)||conflictPlayer(g.geometry,player))return no('Retire les ouvrages et libère ton appui avant démontage.');
 const old=validateAssises(f,list),next=list.filter(a=>a.id!==id),ng=validateAssises(f,next);
 if(!old||!ng)return no('Le dernier accès des autres assises doit rester praticable.');
 if(!withAssises(f,next).standable(player))return no('Ton appui disparaîtrait.');
 const returned=difference(assemblyMaterials(old),assemblyMaterials(ng));
 if(!canRefund(s.core.world.bag,returned))return no('Sac plein.');
 return {ok:true as const,why:'Démonter seulement les pièces non partagées.',refund:returned,decks:next};
}
export function removeMassifAssise(s:MassifSession,id:number){
 const r=previewRemoveMassifAssise(s,id);if(!r.ok)return r;
 refund(s.core.world.bag,r.refund);setState(s,r.decks);return r;
}

export function benchGeometry(f:MassifSite&{deckAt?:(p:P)=>boolean},p:LocalBench){
 if(!finite(p)||!Number.isFinite(p.a)||Math.abs(p.a)>Math.PI)return no('Position ou angle invalide.');
 const t=frame(p,-p.a),footprint=Array.from({length:9},(_,i)=>-1.015+i*2.03/8).flatMap(x=>Array.from({length:5},(_,j)=>{const r=t.normal(x,-.415+j*.83/4);return {x:p.x+r.x,z:p.z+r.z};}));
 // For a fully boarded base use the actual furniture footprint, not the old generic ground square
 // which would demand terrain outside a narrow deck even though all four feet are supported.
 const qs=footprint.every(q=>f.deckAt?.(q))?footprint.concat([p]):
  footprint.concat([[-.75,-.75],[-.75,.75],[.75,-.75],[.75,.75]].map(([x,z])=>({x:p.x+x,z:p.z+z})),[p]);
 if(qs.some(q=>f.height(q)<.36||!f.standable(q)&&!f.deckAt?.(q)))return no('Les appuis doivent porter sur sol sec ou plancher.');
 if(dist(p,f.dock.land)<2.5||f.shelters.some(s=>Math.abs(p.x-s.center.x)<s.halfX+1.5&&Math.abs(p.z-s.center.z)<s.halfZ+1.25))return no('Laisse libre le quai et les refuges.');
 const ys=qs.map(f.height);
 if(Math.max(...ys)-Math.min(...ys)>.67)return no('Terrain trop incliné pour cet établi.');
 return {ok:true as const,geometry:{...p,y:f.height(p)}};
}
const benchCache=new WeakMap<LocalBench,WeakMap<object,MassifSite>>();
export function withBench<T extends MassifSite>(f:T,p?:LocalBench):T{
 if(!p)return f;
 let sites=benchCache.get(p);if(!sites){sites=new WeakMap;benchCache.set(p,sites);}
 const old=sites.get(f as object);if(old)return old as T;
 const tr=frame(p,-p.a);
 const standable=(q:P)=>f.standable(q)&&!occupied(body,tr.local(q),PLAYER_CLEARANCE);
 const walkable=(a:P,b:P)=>f.walkable(a,b)&&standable(b)&&!sweep(body,tr.local(a),tr.local(b),PLAYER_CLEARANCE);
 const site={...f,standable,walkable};sites.set(f as object,site);return site;
}
function benchCampConflict(f:MassifSite,p:LocalBench,c?:Camp){
 if(!c)return false;
 const g=campGeometry(f,c);if(!g)return true;
 const tr=frame(p,-p.a);
 return !!g.roof?.feet.some(q=>occupied(body,tr.local(q),g.roof!.postRadius))||!!g.fire&&occupied(body,tr.local(g.fire),g.fire.radius);
}
export function benchOverlapsCamp(s:MassifSession,c:Camp){const p=s.assises?.bench;return !!p&&benchCampConflict(massifFoundationSite(s),p,c);}
export function validateMassifStructures(s:MassifSession){
 const b=s.assises?.bench,base=massifFoundationSite(s),gs=massifAssiseGeometry(s);
 if(!gs)return false;
 if(b&&(!benchGeometry(base,b).ok||benchCampConflict(base,b,s.camp)||rampOverlap(s,b,b.a,1.015,.415)))return false;
 if(s.camp?.roof&&rampOverlap(s,s.camp.roof,s.camp.roof.a,1.85,1.34))return false;
 if(s.camp?.fire&&rampOverlap(s,s.camp.fire,0,.48,.48))return false;
 return !s.camp||!!campGeometry(base,s.camp);
}
export function previewMassifBench(s:MassifSession,p:P,a=0){
 const player=foot(s);if(!player||!finite(p)||dist(player,p)>6)return no('Approche l’emplacement à pied.');
 if(s.assises?.bench)return no('Un établi est déjà installé.');
 if(!Number.isFinite(a))return no('Angle invalide.');
 const b={x:p.x,z:p.z,a:normalize(a)},f=massifFoundationSite(s),g=benchGeometry(f,b);if(!g.ok)return g;
 if(chantierConflict(s,b,b.a,1.015,.415)||benchCampConflict(f,b,s.camp)||rampOverlap(s,b,b.a,1.015,.415)||occupied(body,frame(b,-b.a).local(player),PLAYER_CLEARANCE))return no('Garde libres le joueur, le raccord et les ouvrages.');
 if(!enough(s.core.world.bag,costs.etabli))return no('Matériaux manquants.');
 return {ok:true as const,why:'Établi porté par les appuis.',bench:b,cost:{...costs.etabli}};
}
export function placeMassifBench(s:MassifSession,p:P,a=0){
 const r=previewMassifBench(s,p,a);if(!r.ok)return r;
 pay(s.core.world.bag,r.cost);setState(s,s.assises?.decks??[],r.bench);return r;
}
export function removeMassifBench(s:MassifSession){
 const p=foot(s),b=s.assises?.bench;if(!p||!b||dist(p,b)>3.5)return no('Approche l’établi à pied.');
 if(!canRefund(s.core.world.bag,costs.etabli))return no('Sac plein.');
 refund(s.core.world.bag,costs.etabli);const ds=s.assises!.decks;if(ds.length)s.assises={decks:ds};else delete s.assises;
 return ok('Établi démonté, composants rendus.');
}
export function assembleMassifBench(s:MassifSession,id:string){
 const p=foot(s),b=s.assises?.bench;
 if(!p||!b||dist(p,b)>3.5||!massifActiveSite(s).standable(p))return no('Approche l’établi du Massif à pied.');
 const site=massifFoundationSite(s),geometry=benchGeometry(site,b);
 if(!geometry.ok||site.deckAt?.(b)&&Math.abs(site.height(p)-geometry.geometry.y)>.35)return no('Approche le même niveau que l’établi du Massif.');
 if(!recipes.find(r=>r.id===id&&r.bench))return no('Cette recette ne relève pas de l’établi.');
 return assemble(s.core.world,id,'local-bench');
}
