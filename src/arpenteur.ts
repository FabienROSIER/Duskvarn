import {atSea,canPlace,constructionGround,dist,type P,type Build,type State} from './world.ts';
import {clochesIsland} from './cloches-island-trial.ts';
import type {ClochesSession} from './cloches-session.ts';
export type ChalkMark={region:'home'|'shoal'|'cloches';x:number;z:number;a:number};
export type Arpentage={traits:ChalkMark[];basic?:true};
export const BASIC_SURVEY_CAPABILITY='basic-survey.v1';
type Result={ok:boolean;why:string};
const ok=(why:string):Result=>({ok:true,why}),refuse=(why:string):Result=>({ok:false,why});
const REACH=1.4,SELECT=.45,ERASE=1,MAX_TRAITS=128,TAU=Math.PI*2;
const quant=(n:number)=>Math.round(n*100)/100;
const angle=(a:number)=>a>=0&&a<TAU?a:(a%TAU+TAU)%TAU;
const regions=['home','shoal','cloches'] as const;
export const chalkSite=(seed:number):P=>{const c=clochesIsland(seed).center;return {x:c.x-2,z:c.z+1};};
function foot(s:ClochesSession):{p:P;region:ChalkMark['region']}|null{
 if(s.excursion)return s.excursion.nav.mode==='moored'&&s.excursion.foot?{p:s.excursion.foot,region:'cloches'}:null;
 return atSea(s.world)||s.world.j2?.on||s.world.j6?.version===2&&s.world.j6.on?null:{p:s.world.player,region:s.world.region};
}
export function chalkAvailable(s:ClochesSession):boolean{
 const f=foot(s);return (!s.arpentage||s.arpentage.basic===true)&&!!s.seen&&f?.region==='cloches'&&dist(f.p,chalkSite(s.world.seed))<=REACH;
}
export function learnChalk(s:ClochesSession):Result{
 if(!chalkAvailable(s))return refuse(s.arpentage&&!s.arpentage.basic?'Tu connais déjà cette manière de tracer.':'Approche la veine calcaire des Cloches.');
 s.arpentage={traits:s.arpentage?.traits??[]};return ok('Tu sais maintenant tracer précisément une implantation.');
}
export function basicSurveyAvailable(s:ClochesSession){const f=foot(s);return !!f&&(!s.arpentage||s.arpentage.basic===true)&&f.region==='home';}
const finitePoint=(p:P)=>Number.isFinite(p.x)&&Number.isFinite(p.z);
function dry(s:State,m:ChalkMark){
 // The separate island has its own ground, not the historical world projection.
 const site=m.region==='cloches'?clochesIsland(s.seed):null;
 const height=(x:number,z:number)=>{
  if(site)return site.height({x,z});
  if(m.region==='home'&&(Math.abs(x)>74||Math.abs(z)>74)||m.region==='shoal'&&(x<118||x>209||Math.abs(z)>60))return 0;
  return constructionGround(s,x,z);
 };
 // A short mark is a drawn line, not a walkable surface; its entire footprint must stay on dry terrain.
 const c=Math.cos(m.a),sin=Math.sin(m.a);
 return [-.55,-.4,-.25,-.1,.05,.2,.35,.5,.55].every(x=>[-.4,-.25,-.1,.05,.2,.35,.4].every(z=>height(m.x+x*c-z*sin,m.z+x*sin+z*c)>=.36));
}
function nearest(traits:readonly ChalkMark[],p:P,radius:number){
 if(!finitePoint(p)||!Number.isFinite(radius)||radius<0)return null;
 let found:ChalkMark|null=null,gap=radius;
 for(const m of traits){const d=dist(m,p);if(d<=radius&&(!found||d<gap-1e-9)){found=m;gap=d;}}
 return found;
}
export function chalkVisible(s:ClochesSession):readonly ChalkMark[]{
 const f=foot(s);return f&&s.arpentage?s.arpentage.traits.filter(m=>m.region===f.region):[];
}
export function chalkAt(s:ClochesSession,p:P,radius=SELECT):ChalkMark|null{
 return nearest(chalkVisible(s),p,radius);
}
function drawPlan(s:ClochesSession,p:P,a:number):{result:Result;next?:ChalkMark;old?:ChalkMark}{
 const f=foot(s),basic=!s.arpentage||s.arpentage.basic===true;if(!f||basic&&f.region!=='home')return {result:refuse('Les repères simples se tracent sur le Rivage, à terre.')};
 if(!finitePoint(p)||!Number.isFinite(a)||dist(f.p,p)>REACH)return {result:refuse('Approche le sol à marquer.')};
 const proposed:ChalkMark={region:f.region,x:quant(p.x),z:quant(p.z),a:angle(basic?Math.round(a/(Math.PI/2))*Math.PI/2:a)};
 if(dist(f.p,proposed)>REACH)return {result:refuse('Approche le sol à marquer.')};
 const old=chalkAt(s,proposed),next=old?{...old,a:proposed.a}:proposed;
 if(dist(f.p,next)>REACH||!dry(s.world,next))return {result:refuse('Le trait doit rester sur un sol sec à portée.')};
 if(!old&&(s.arpentage?.traits.length??0)>=MAX_TRAITS)return {result:refuse('Carnet de repères plein : efface un trait de ton choix.')};
 return {result:ok(old?'Trait réorienté.':'Trait tracé.'),next,...(old?{old}:{})};
}
export function canDrawChalk(s:ClochesSession,p:P,a:number):Result{return drawPlan(s,p,a).result;}
export function drawChalk(s:ClochesSession,p:P,a:number):Result{
 const plan=drawPlan(s,p,a);if(!plan.result.ok||!plan.next)return plan.result;
 if(!s.arpentage)s.arpentage={traits:[],basic:true};
 if(plan.old)s.arpentage.traits[s.arpentage.traits.indexOf(plan.old)]=plan.next;
 else s.arpentage.traits.push(plan.next);
 return plan.result;
}
export function canEraseChalk(s:ClochesSession,p:P):Result{
 const f=foot(s),m=chalkAt(s,p,ERASE);return !f||!m||!s.arpentage||dist(f.p,m)>REACH?refuse('Approche un de tes traits pour l’effacer.'):ok('Trait effacé.');
}
export function eraseChalk(s:ClochesSession,p:P):Result{
 const r=canEraseChalk(s,p);if(r.ok)s.arpentage!.traits.splice(s.arpentage!.traits.indexOf(chalkAt(s,p,ERASE)!),1);return r;
}
/** An explicit preview alignment. Never places an object or relaxes native conditions. */
export function alignChalk(s:ClochesSession,kind:Build,p:P,allowCrate=false):{point:P;angle:number;check:Result}|null{
 if(s.excursion||atSea(s.world)||s.arpentage?.basic)return null;
 const choices=chalkVisible(s).filter(m=>dist(m,s.world.player)<=9),mark=nearest(choices,p,1.3);
 if(!mark)return null;
 const point={x:mark.x,z:mark.z};return {point,angle:mark.a,check:canPlace(s.world,kind,point,mark.a,allowCrate)};
}
/** Strict read-only validation. No relocation/recovery of marks from corrupt input. */
export function readArpentage(raw:unknown,s:State):Arpentage|null{
 if(!raw||typeof raw!=='object'||!('traits' in raw)||!Array.isArray(raw.traits)||raw.traits.length>MAX_TRAITS)return null;
 const basic='basic' in raw&&raw.basic===true;if(Object.keys(raw).length!==(basic?2:1)||('basic' in raw&&!basic))return null;
 const traits:ChalkMark[]=[];
 for(const m of raw.traits){
  if(!m||typeof m!=='object'||Object.keys(m).length!==4||!regions.includes(m.region)||
    !Number.isFinite(m.x)||!Number.isFinite(m.z)||quant(m.x)!==m.x||quant(m.z)!==m.z||
    !Number.isFinite(m.a)||m.a<0||m.a>=TAU||basic&&(m.region!=='home'||![0,Math.PI/2,Math.PI,3*Math.PI/2].includes(m.a))||!dry(s,m)||traits.some(v=>v.region===m.region&&dist(v,m)<=SELECT))return null;
  traits.push({region:m.region,x:m.x,z:m.z,a:m.a});
 }
 return basic?{traits,basic:true}:{traits};
}
