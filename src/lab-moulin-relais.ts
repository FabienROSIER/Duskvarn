/** Laboratory only. No live APP import, new collision shape or world migration. */
import {atSea,assemble,constructionGround,crateTotal,CRATE_LIMIT,dist,manage,recipes,seaWeather,stock,transferCrate,step,type P,type State} from './world.ts';
import {frame,sweep,occupied,WALL} from './solides.ts';
import {furnitureBody} from './solides-usage.ts';
import {legacyBuildingShore} from './rive-ouvrages.ts';
import {readClochesSession,saveClochesSession,stepClochesSession,type ClochesSession} from './cloches-session.ts';
import type {Helm} from './navigation.ts';

export const MOULIN_COST=Object.freeze({bois:2,pierre:2,planche:2,corde:1});
export const MOULIN_TOKEN='lab-moulin-relais.v1',MOULIN_SAVE_VERSION=120;
const RACK_LIMIT=12,REACH=3.5,EPS=1e-8,MATERIAL_LIMIT=1_000_000;
type Result={ok:boolean;why:string};
type Machine={sawId:string;crateId:string;duration:45|22.5;enabled:boolean;completed:number;issued:number;rack:number;job?:{dose:number}};
export type MoulinSession={cloches:ClochesSession;activated?:true;moulin?:Machine};
export const moulinSession=(cloches:ClochesSession):MoulinSession=>({cloches});
const accepted=(why:string):Result=>({ok:true,why}),refused=(why:string):Result=>({ok:false,why});
const sameShore=(p:P)=>legacyBuildingShore(p)==='shoal';
const local=(s:MoulinSession,p:P)=>!s.cloches.excursion&&s.cloches.world.region==='shoal'&&s.cloches.world.shoalVisited&&!atSea(s.cloches.world)&&dist(s.cloches.world.player,p)<=REACH;
const whole=(v:unknown,min:number,max:number):v is number=>typeof v==='number'&&Number.isSafeInteger(v)&&v>=min&&v<=max;
const exact=(v:unknown,keys:readonly string[])=>!!v&&typeof v==='object'&&!Array.isArray(v)&&Object.keys(v).every(k=>keys.includes(k));
function dryFoot(s:State,p:P){
 const heights=[constructionGround(s,p.x,p.z),...[-.75,.75].flatMap(x=>[-.75,.75].map(z=>constructionGround(s,p.x+x,p.z+z)))];
 return heights.every(Number.isFinite)&&Math.min(...heights)>=.36&&Math.max(...heights)-Math.min(...heights)<=.67;
}
// A straight .24m feed beam requires actual dry, continuous ground, not only proximity.
export function moulinLinkClear(s:State,from:P,to:P){
 const len=dist(from,to);if(!Number.isFinite(len)||len<.5||len>REACH||!sameShore(from)||!sameShore(to))return false;
 const dx=(to.x-from.x)/len,dz=(to.z-from.z)/len,n=Math.ceil(len/.20);
 for(const offset of [-.12,0,.12]){
  const a={x:from.x-dz*offset,z:from.z+dx*offset},b={x:to.x-dz*offset,z:to.z+dx*offset};
  let min=Infinity,max=-Infinity,last=NaN;
  for(let i=0;i<=n;i++){const x=a.x+(b.x-a.x)*i/n,z=a.z+(b.z-a.z)*i/n,h=constructionGround(s,x,z);
   if(!Number.isFinite(h)||h<.36||Number.isFinite(last)&&Math.abs(h-last)>.20)return false;
   min=Math.min(min,h);max=Math.max(max,h);last=h;
  }
  if(max-min>.67)return false;
 }
 for(const o of s.buildings){
  if((dist(o,from)<1e-6&&o.kind==='scierie')||(dist(o,to)<1e-6&&o.kind==='casier'))continue;
  const wall=o.kind==='mur'||o.kind==='porte',h=wall?WALL:furnitureBody(o.kind);if(!h)continue;
  const f=frame(o,wall?o.a:-o.a);if(occupied(h,f.local(from),.12)||occupied(h,f.local(to),.12)||sweep(h,f.local(from),f.local(to),.12)||sweep(h,f.local(to),f.local(from),.12))return false;
  // sweep intentionally permits an inherited position inside a solid; the feed cannot start there.
  if(dist(o,from)<.1||dist(o,to)<.1)return false;
 }
 for(const o of s.shoal.nodes){const r=o.left>0&&o.max>=5?(o.kind==='pierre'?1.15:o.kind==='bois'?.64:0):0;if(!r)continue;
  const t=Math.max(0,Math.min(len,(o.x-from.x)*dx+(o.z-from.z)*dz));if(Math.hypot(o.x-from.x-t*dx,o.z-from.z-t*dz)<r+.12)return false;
 }
 return true;
}
function links(world:State,m:Pick<Machine,'sawId'|'crateId'>){
 const saw=world.buildings.find(o=>o.id===m.sawId&&o.kind==='scierie'),box=world.buildings.find(o=>o.id===m.crateId&&o.kind==='casier');
 return saw&&box&&sameShore(saw)&&sameShore(box)&&dist(saw,box)<=REACH&&dryFoot(world,saw)?{saw,box}:null;
}
const durationFor=(saw:{improved?:true}):45|22.5=>saw.improved?22.5:45;
function attached(s:MoulinSession){
 const m=s.moulin;if(!m)return null;const p=links(s.cloches.world,m);
 return p&&!p.saw.batch&&durationFor(p.saw)===m.duration?{m,...p}:null;
}
const hasBench=(s:State,p:P)=>s.buildings.some(b=>b.kind==='etabli'&&sameShore(b)&&dist(s.player,b)<=REACH&&dist(p,b)<=REACH);

// The world already has north wind shelter at the Goulet. Sample the *actual* local relief,
// not the avatar or a selected sailing route. Cache terrain-only rays; a built windscreen
// is evaluated each step so a newly placed wall can change exposure.
const terrainCache=new WeakMap<State,Map<string,number>>();
export function moulinExposure(s:State,p:P){
 const ground=constructionGround(s,p.x,p.z),rotorY=ground+2.55;
 if(!Number.isFinite(ground)||ground<.36||!sameShore(p))return {rotorY,terrainClear:0,clearFraction:0,screen:false};
 let cache=terrainCache.get(s);if(!cache){cache=new Map();terrainCache.set(s,cache);}
 const key=p.x+'|'+p.z+'|'+(s.cite?.ouvrage??'');let mask=cache.get(key);
 if(mask===undefined){
  mask=0;
  for(const [i,x] of [-.35,0,.35].entries()){
   let visible=true;
   for(let d=.5;d<=9;d+=.5){if(constructionGround(s,p.x+x,p.z-d)>rotorY){visible=false;break;}}
   if(visible)mask|=1<<i;
  }
  cache.set(key,mask);
 }
 // The original wall reaches 2.23m. Only actual elevated closed walls that
 // intersect the rotor-height ray can shadow the raised rotor, not a low fence.
 let blocked=0,terrainClear=0,clear=0;
 for(const [i,x] of [-.35,0,.35].entries()){
  if(!(mask&(1<<i)))continue;terrainClear++;
  const a={x:p.x+x,z:p.z},b={x:p.x+x,z:p.z-3.2};
  if(s.buildings.some(o=>sameShore(o)&&(o.kind==='mur'||o.kind==='porte'&&!o.doorOpen)&&constructionGround(s,o.x,o.z)+2.23>=rotorY&&!!sweep(WALL,frame(o,o.a).local(a),frame(o,o.a).local(b),.02)))blocked++;else clear++;
 }
 const screen=blocked>0;
 return {rotorY,terrainClear:terrainClear/3,clearFraction:clear/3,screen};
}
export function moulinWind(s:State,p:P,time=s.t){
 const e=moulinExposure(s,p),wind=Number.isFinite(time)?seaWeather(time).wind:0;
 return {...e,wind,power:Math.max(0,Math.min(1,wind/.41*e.clearFraction))};
}

export function moulinInstallBlocker(s:MoulinSession,sawId:string,crateId:string,exposureRequired=false){
 if(s.moulin)return 'Un moulin est déjà monté.';
 const w=s.cloches.world,p=links(w,{sawId,crateId});
 if(!p||p.saw.batch||!local(s,p.saw)||!local(s,p.box)||!hasBench(w,p.saw))return 'Scierie vide, casier et établi proches, au Goulet et sur sol sec.';
 if(!moulinLinkClear(w,p.saw,p.box))return 'Liaison au casier obstruée ou sol discontinu.';
 if(exposureRequired&&moulinExposure(w,p.saw).clearFraction===0)return 'Rotor à l’ombre : trouve un emplacement exposé au nord.';
 return '';
}
export function installMoulin(s:MoulinSession,sawId:string,crateId:string):Result{
 const blocker=moulinInstallBlocker(s,sawId,crateId);
 if(blocker)return refused(blocker);
 const w=s.cloches.world,p=links(w,{sawId,crateId})!;

 const a=stock(w);
 if(w.bag.bois<MOULIN_COST.bois||w.bag.pierre<MOULIN_COST.pierre||a.planche<MOULIN_COST.planche||a.corde<MOULIN_COST.corde)
  return refused('Il faut 2 bois, 2 pierre, 2 planches et 1 corde.');
 w.bag.bois-=MOULIN_COST.bois;w.bag.pierre-=MOULIN_COST.pierre;
 w.atelier={...a,planche:a.planche-MOULIN_COST.planche,corde:a.corde-MOULIN_COST.corde};
 s.activated=true;s.moulin={sawId,crateId,duration:durationFor(p.saw),enabled:false,completed:0,issued:0,rack:0};
 return accepted('Transmission montée. Approvisionne le casier.');
}
export function setMoulinEnabled(s:MoulinSession,enabled:boolean):Result{
 const p=attached(s);if(!p||!local(s,p.saw)||typeof enabled!=='boolean')return refused('Approche du moulin.');
 p.m.enabled=enabled;return accepted(enabled?'Moulin prêt : le vent entraîne les lots.':'Transmission arrêtée ; le lot garde sa dose.');
}
export function chargeMoulin(s:MoulinSession,n:number):Result{
 const p=attached(s),w=s.cloches.world;
 if(!p||!local(s,p.saw)||!local(s,p.box))return refused('Approche du moulin et de son casier.');
 if(!whole(n,1,CRATE_LIMIT)||w.bag.bois<n||crateTotal(p.box.crate)+n>CRATE_LIMIT)return refused('Quantité refusée : sac ou casier insuffisant.');
 // Same native unit deposits after one all-or-none check. No remote or automatic harvest.
 const oldBag=w.bag.bois,oldCrate=p.box.crate?{...p.box.crate}:undefined;
 for(let i=0;i<n;i++)if(!transferCrate(w,p.box.id,'bois','deposit').ok){
  w.bag.bois=oldBag;if(oldCrate)p.box.crate=oldCrate;else delete p.box.crate;
  return refused('Le dépôt n’a pas abouti.');
 }
 return accepted(n+' bois déposés dans le casier lié.');
}
function advanceMoulin(s:MoulinSession,dt:number,time:number){
 const p=attached(s);if(!p||!moulinLinkClear(s.cloches.world,p.saw,p.box)||!p.m.enabled||!Number.isFinite(dt)||dt<=0)return;
 const m=p.m;
 let energy=dt*moulinWind(s.cloches.world,p.saw,time).power;
 while(energy>EPS){
  if(!m.job){
   if(m.rack+3>RACK_LIMIT||(p.box.crate?.bois??0)<3||m.completed>=MATERIAL_LIMIT)return;
   const source=p.box.crate!;source.bois-=3;
   if(!crateTotal(source))delete p.box.crate;
   m.job={dose:0};
  }
  const need=m.duration-m.job.dose,used=Math.min(energy,need);
  m.job.dose+=used;energy-=used;
  if(m.job.dose>=m.duration-EPS){m.rack+=3;m.completed++;delete m.job;}
  else break;
 }
}
export function stepMoulinSession(s:MoulinSession,dt:number,helm:Helm,dir:P={x:0,z:0},sprint=false):MoulinSession{
 const before=s.cloches.world.t;
 if(sprint&&!s.cloches.excursion&&s.cloches.world.nav.mode!=='sailing')step(s.cloches.world,dt,dir,true,helm);
 else stepClochesSession(s.cloches,dt,helm,dir);
 const elapsed=s.cloches.world.t-before;
 // No Date.now, no catch-up on open; only actually advanced world time.
 if(elapsed>0)advanceMoulin(s,elapsed,before+elapsed/2);
 return s;
}
export function moulinView(s:MoulinSession){
 const m=s.moulin;if(!m)return null;
 const p=attached(s),source=p?.box.crate?.bois??0,wind=p?moulinWind(s.cloches.world,p.saw):null;
 const status=!p?'liaison':!moulinLinkClear(s.cloches.world,p.saw,p.box)?'liaison-bloquee':!m.enabled?'arret':!m.job&&m.rack+3>RACK_LIMIT?'rack-plein':!m.job&&source<3?'source-vide':!wind?.power?'sans-vent':'travail';
 return {status,source,rack:m.rack,completed:m.completed,issued:m.issued,debited:3*(m.completed+(m.job?1:0)),dose:m.job?.dose??0,energy:m.completed*m.duration+(m.job?.dose??0),duration:m.duration,enabled:m.enabled,wind};
}
export function takeMoulinPlanks(s:MoulinSession,n:number):Result{
 const p=attached(s),w=s.cloches.world,a=stock(w);
 if(!p||!local(s,p.saw))return refused('Approche du rack du moulin.');
 if(!whole(n,1,RACK_LIMIT)||p.m.rack<n||a.planche+n>99)return refused('Quantité refusée : rack ou place insuffisante.');
 w.atelier={...a,planche:a.planche+n};p.m.rack-=n;p.m.issued+=n;
 return accepted(n+' planches retirées au moulin.');
}
export function assembleFromMoulin(s:MoulinSession,recipeId:string):Result{
 const p=attached(s),w=s.cloches.world,r=recipes.find(q=>q.id===recipeId),need=r?.cost.planche??0;
 if(!p||!local(s,p.saw)||!hasBench(w,p.saw)||!r?.bench||need<=0)return refused('Recette à planches et établi local requis.');
 const use=Math.min(need,p.m.rack),a=stock(w);
 if(!use||a.planche+use<need)return refused('Le rack et le sac ne suffisent pas.');
 // Temporarily expose only the actual rack portion to the native transaction, never to the interface
 // or another tick. On refusal the original atelier reference is restored; no debit or gain.
 const prior=w.atelier;w.atelier={...a,planche:a.planche+use};
 const result=assemble(w,recipeId);
 if(!result.ok){if(prior)w.atelier=prior;else delete w.atelier;return result;}
 p.m.rack-=use;p.m.issued+=use;
 return accepted(result.why+' · '+use+' planches du rack local.');
}
export function manageMoulinSession(s:MoulinSession,id:string,action:Parameters<typeof manage>[2]):Result{
 const m=s.moulin;
 if(s.cloches.excursion||m&&(id===m.sawId||id===m.crateId&&action==='remove'))return refused('Ouvrage lié au moulin ; démonte sa transmission d’abord.');
 return manage(s.cloches.world,id,action);
}
export function uninstallMoulin(s:MoulinSession):Result{
 const p=attached(s),w=s.cloches.world,a=stock(w);
 if(!p||!local(s,p.saw)||p.m.enabled||p.m.job||p.m.rack)return refused('Arrête le moulin, termine le lot et vide le rack avant démontage.');
 if(w.bag.bois+MOULIN_COST.bois>MATERIAL_LIMIT||w.bag.pierre+MOULIN_COST.pierre>MATERIAL_LIMIT||a.planche+MOULIN_COST.planche>99||a.corde+MOULIN_COST.corde>99)return refused('Libère de la place.');
 w.bag.bois+=MOULIN_COST.bois;w.bag.pierre+=MOULIN_COST.pierre;w.atelier={...a,planche:a.planche+MOULIN_COST.planche,corde:a.corde+MOULIN_COST.corde};
 delete s.moulin;return accepted('Transmission démontée ; les matériaux ont été rendus.');
}
export function validMoulinMachine(w:State,v:unknown):v is Machine{
 if(!exact(v,['sawId','crateId','duration','enabled','completed','issued','rack','job']))return false;
 const m=v as Machine;
 if(typeof m.sawId!=='string'||typeof m.crateId!=='string'||typeof m.enabled!=='boolean'||!whole(m.completed,0,MATERIAL_LIMIT)||!whole(m.issued,0,3*m.completed)||!whole(m.rack,0,RACK_LIMIT)||m.rack!==3*m.completed-m.issued)return false;
 const p=links(w,m);if(!p||p.saw.batch||durationFor(p.saw)!==m.duration)return false;
 if(m.job!==undefined){
  if(m.completed>=MATERIAL_LIMIT||!exact(m.job,['dose'])||typeof m.job.dose!=='number'||!Number.isFinite(m.job.dose)||m.job.dose<0||m.job.dose>=m.duration||m.rack+3>RACK_LIMIT)return false;
 }
 return true;
}
export function saveMoulinSession(s:MoulinSession):string{
 const prior=saveClochesSession(s.cloches);if(!s.activated&&!s.moulin)return prior;
 if(s.moulin&&!validMoulinMachine(s.cloches.world,s.moulin))throw Error('Moulin incohérent.');
 return JSON.stringify({version:MOULIN_SAVE_VERSION,requires:[MOULIN_TOKEN],prior:JSON.parse(prior),moulin:s.moulin??null});
}
export function readMoulinSession(raw:string):MoulinSession|null{
 if(typeof raw!=='string'||raw.length>340_000)return null;
 try{
  const j=JSON.parse(raw);
  if(j?.version!==MOULIN_SAVE_VERSION){const cloches=readClochesSession(raw);return cloches?{cloches}:null;}
  if(!exact(j,['version','requires','prior','moulin'])||!Array.isArray(j.requires)||j.requires.length!==1||j.requires[0]!==MOULIN_TOKEN||!Object.hasOwn(j,'moulin'))return null;
  const cloches=readClochesSession(JSON.stringify(j.prior));if(!cloches)return null;
  if(j.moulin===null)return {cloches,activated:true};
  if(!validMoulinMachine(cloches.world,j.moulin))return null;
  return {cloches,activated:true,moulin:j.moulin};
 }catch{return null;}
}
