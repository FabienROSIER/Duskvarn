/** LAB105 only: truthful, coarse geography, not a navigation itinerary. No save mutation. */
import {massifBaseSite,presentationMassif,type MassifSession} from './massif.ts';
import {combeGeometry} from './massif-combe.ts';
import {massifChantierGeometry} from './ancien-chantier.ts';
import {costs,dist} from './world.ts';
type V=NonNullable<ReturnType<typeof presentationMassif>>;
type Point={x:number;z:number};
const direction=(from:Point,to:Point)=>Math.abs(to.z-from.z)<8?(to.x<from.x?'ouest':'est'):(to.z<from.z?'nord':'sud')+(Math.abs(to.x-from.x)<8?'':to.x<from.x?'-ouest':'-est');
const sector=(p:Point,centre:Point,quay:Point)=>({x:centre.x+Math.round((p.x-centre.x)/16)*16,z:centre.z+Math.round((p.z-centre.z)/16)*16,size:16,direction:direction(quay,p)});
export function massifSurveyHints(s:MassifSession){
 if(!s.combe||!s.massif?.seen)return null;
 const f=massifBaseSite(s),g=combeGeometry(f),yard=massifChantierGeometry(s);
 return {wood:sector(g.center,f.center,f.dock.land),work:yard?sector(yard.full.assise,f.center,f.dock.land):null};
}
export function massifCooling(s:MassifSession,v:V|null=presentationMassif(s)){return !!s.combe&&!!v&&v.thermalRate!==null&&v.thermalRate<0&&s.core.world.player.temp<55;}
function visibleShelters(v:V){if(v.atSea)return [];return v.site.shelters.filter(h=>{
 const L=dist(h.center,v.player);if(L>=30)return false;const eye=v.height(v.player.x,v.player.z)+1.62,n=Math.max(1,Math.ceil(L/.5));for(let i=1;i<n;i++){const t=i/n;if(v.height(v.player.x+(h.center.x-v.player.x)*t,v.player.z+(h.center.z-v.player.z)*t)>eye+(h.roofY-eye)*t)return false;}return true;
 }).sort((a,b)=>dist(a.approach,v.player)-dist(b.approach,v.player));}
function shelterTarget(v:V,h:V['site']['shelters'][number]){
 const L=dist(v.player,h.center),near=dist(v.player,h.approach)<1.9;
 if(!near||v.player.z<h.center.z+.25||!v.site.exposure(h.center,'east').covered)return {point:h.approach,inside:false};
 let prev:Point=v.player;const n=Math.max(1,Math.ceil(L/.05));for(let i=1;i<=n;i++){const t=i/n,q={x:v.player.x+(h.center.x-v.player.x)*t,z:v.player.z+(h.center.z-v.player.z)*t};if(!v.site.walkable(prev,q))return {point:h.approach,inside:false};prev=q;}return {point:h.center,inside:true};
}
const shortDirection=(d:string)=>(RecordDirection[d]??d);
const RecordDirection:Record<string,string>={'nord-ouest':'NO','nord-est':'NE','sud-ouest':'SO','sud-est':'SE','nord':'N','sud':'S','ouest':'O','est':'E'};
const affordable=(s:MassifSession,k:'feu'|'toit')=>{const b=s.core.world.bag,c=costs[k];return b.bois>=c.bois&&b.pierre>=c.pierre&&b.fibre>=c.fibre;};
export type FieldAdvice={kind:'quay'|'cold';hint:string;target:Point;shelter:boolean};
export function massifFieldAdvice(s:MassifSession,v:V|null=presentationMassif(s)):FieldAdvice|null{
 if(!s.combe||!v||v.mode!=='walking'||v.exposure.covered||v.exposure.fire)return null;
 const shore=v.site.dock.land,quayRefuge=v.site.shelters[2],visible=visibleShelters(v),low=s.core.world.player.temp<90,poor=!s.camp?.roof&&!s.camp?.fire&&!affordable(s,'toit')&&!affordable(s,'feu');
 if(low&&dist(shore,v.player)<=9&&visible.includes(quayRefuge)){
  const e=shelterTarget(v,quayRefuge),sector=massifSurveyHints(s)?.wood.direction;const hint=(e.inside?'Avance sous le toit pour te réchauffer':'Entre pour te réchauffer')+(poor&&sector?' · Carte : pins '+shortDirection(sector):'');
  return {kind:'quay',hint,target:e.point,shelter:true};
 }
 if(!massifCooling(s,v))return null;
 const h=visible[0],urgent=s.core.world.player.temp<=35;
 if(h){const e=shelterTarget(v,h);return {kind:'cold',hint:(urgent?'Froid · ':'Chaleur baisse · ')+(e.inside?'avance sous le toit':'entrée de l’abri'),target:e.point,shelter:true};}return {kind:'cold',hint:(urgent?'Froid · ':'Chaleur baisse · ')+'Carte : retour au quai',target:shore,shelter:false};
}
