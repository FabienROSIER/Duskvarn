/** LAB native camp + Combe capability. Shares the canonical world/inventory and route owner. */
import type {ExpeditionSession} from './expedition-session.ts';
import {massifIsland,initialMassifProfile,type MassifSite} from './massif-terrain.ts';
import {costs,dist,isWet,invalidateLocalSupply,type Node} from './world.ts';
import {regrowDelay,regrowSavedLimit,shortenRegrowTimer,solidRadius,planSelectedResourceGather,applySelectedResourceGather,resourceNames} from './resource-gather.ts';
import {ancienChantierGeometry,ancienChantierSite,chantierOverlaps,chantierFloorAt,chantierMissingOverlaps,chantierMayUseBench} from './ancien-chantier-geometry.ts';
import {PLAYER_CLEARANCE} from './solides.ts';
import type {NavPoint} from './navigation.ts';
export const MASSIF_CAMP_TOKEN='massif-camp-combe.v1';
export type CampKind='toit'|'feu';
export type Camp={roof?:NavPoint&{a:number};fire?:NavPoint};
export type MassifCampModule=Camp&{nodes?:Node[]};
const bases=new WeakMap<ExpeditionSession,MassifSite>();
function base(s:ExpeditionSession){let site=bases.get(s);if(!site){site=massifIsland(s.cloches.world.seed,s.massif!.profile);bases.set(s,site);}return site;}
const foot=(s:ExpeditionSession)=>s.massif?.seen&&s.massif.trip?.nav.mode==='moored'?s.massif.trip.foot:undefined;
const halfX=1.85,halfZ=1.34,postRadius=.11,fireRadius=.48,playerRadius=.29;
const world=(p:NavPoint&{a:number},x:number,z:number)=>({x:p.x+x*Math.cos(p.a)+z*Math.sin(p.a),z:p.z-x*Math.sin(p.a)+z*Math.cos(p.a)});
const local=(p:NavPoint&{a:number},q:NavPoint)=>({x:(q.x-p.x)*Math.cos(p.a)-(q.z-p.z)*Math.sin(p.a),z:(q.x-p.x)*Math.sin(p.a)+(q.z-p.z)*Math.cos(p.a)});
const finite=(p:NavPoint)=>Number.isFinite(p.x)&&Number.isFinite(p.z);const no=(code:string,why:string)=>({ok:false as const,code,why});
function fixedAccess(f:MassifSite,p:NavPoint,r:number){return dist(p,f.dock.land)<=r+1.1||f.shelters.some(s=>Math.abs(p.x-s.center.x)<=s.halfX+r+.2&&Math.abs(p.z-s.center.z)<=s.halfZ+r+.2||Math.abs(p.x-s.center.x)<=r+.8&&p.z>=s.center.z&&p.z<=s.approach.z+r+.4);}
export function roofGeometry(f:MassifSite,p:NavPoint&{a:number}){if(!finite(p)||!Number.isFinite(p.a)||Math.abs(p.a)>Math.PI)return no('invalid','Position ou angle invalide.');const points=Array.from({length:17},(_,i)=>-halfX+i*halfX/8).flatMap(x=>Array.from({length:13},(_,j)=>world(p,x,-halfZ+j*halfZ/6)));
 if(points.some(q=>f.height(q)<.36))return no('water','Les quatre appuis et toute la toile doivent être sur la terre.');if(points.some(q=>fixedAccess(f,q,.08)))return no('passage','Laisse libre le quai ou l’entrée du refuge.');if(points.some(q=>!f.standable(q)))return no('obstacle','La toile rencontre un obstacle réel.');const heights=points.map(f.height),max=Math.max(...heights),min=Math.min(...heights),underside=max+2.15,feet=[[-1.7,-1.24],[-1.7,1.24],[1.7,-1.24],[1.7,1.24]].map(([x,z])=>{const q=world(p,x,z);return {...q,y:f.height(q)};});if(max-min>1.85||feet.some(q=>!f.standable(q)||q.y<.36||underside-q.y>4.2))return no('slope','Pente trop forte pour quatre appuis stables.');return {ok:true as const,code:'ready',why:'Toile stable sur quatre appuis.',geometry:{...p,feet,underside,halfX,halfZ,postRadius}};}
export function fireGeometry(f:MassifSite,p:NavPoint){if(!finite(p))return no('invalid','Position invalide.');const points=[p,...Array.from({length:16},(_,i)=>({x:p.x+fireRadius*Math.cos(i*Math.PI/8),z:p.z+fireRadius*Math.sin(i*Math.PI/8)}))];if(points.some(q=>f.height(q)<.36))return no('water','Le foyer doit rester au sec.');if(points.some(q=>fixedAccess(f,q,.08)))return no('passage','Laisse libre le quai ou l’entrée du refuge.');if(points.some(q=>!f.standable(q)))return no('obstacle','Le foyer rencontre un obstacle réel.');const heights=points.map(f.height);if(Math.max(...heights)-Math.min(...heights)>.67)return no('slope','Le foyer exige un replat.');return {ok:true as const,code:'ready',why:'Foyer stable.',geometry:{...p,y:f.height(p),radius:fireRadius}};}
type Roof=Extract<ReturnType<typeof roofGeometry>,{ok:true}>['geometry'];type Fire=Extract<ReturnType<typeof fireGeometry>,{ok:true}>['geometry'];
const covered=(f:MassifSite,r:Roof|undefined,p:NavPoint,head=1.9)=>!!r&&Math.abs(local(r,p).x)<=r.halfX&&Math.abs(local(r,p).z)<=r.halfZ&&f.height(p)+head<=r.underside;
const hitsPost=(r:Roof|undefined,p:NavPoint,radius:number)=>!!r&&r.feet.some(q=>dist(p,q)<r.postRadius+radius);
const hitsFire=(r:Fire|undefined,p:NavPoint,radius:number)=>!!r&&dist(p,r)<r.radius+radius;
export function campGeometry(f:MassifSite,c:Camp){const r=c.roof&&roofGeometry(f,c.roof),b=c.fire&&fireGeometry(f,c.fire);if(r&&!r.ok||b&&!b.ok)return null;const roof=r?.ok?r.geometry:undefined,fire=b?.ok?b.geometry:undefined;if(fire&&hitsPost(roof,fire,fire.radius))return null;return {roof,fire};}
const geomCache=new WeakMap<MassifSite,ReturnType<typeof deriveGeometry>>();
function deriveGeometry(f:MassifSite){
 const center=f.profile==='legacy'?f.at(-48,49):f.at(-50,51);
 const at=(x:number,z:number)=>({x:center.x+x,z:center.z+z});
 const nodes:Node[]=[
  {...at(-3,0),id:'combe-bois-1',kind:'bois',max:6,left:6},
  {...at(3,0),id:'combe-bois-2',kind:'bois',max:5,left:5},
  {...at(-2,3),id:'combe-pierre-4',kind:'pierre',max:5,left:5},
  {...at(2,3),id:'combe-fibre-5',kind:'fibre',max:3,left:3}
 ];
 return Object.freeze({center:Object.freeze(center),resources:Object.freeze(nodes.map(n=>Object.freeze(n))),decorative:Object.freeze([Object.freeze({...at(0,-3),id:'combe-pin-tordu',radius:.64})]),approaches:Object.freeze([Object.freeze(at(0,8)),Object.freeze(at(6,5))]),camp:Object.freeze(at(0,6))});
}
export function combeGeometry(f:MassifSite){let g=geomCache.get(f);if(!g){g=deriveGeometry(f);geomCache.set(f,g);}return g;}
function pointSegment(p:NavPoint,a:NavPoint,b:NavPoint){const vx=b.x-a.x,vz=b.z-a.z,h=vx*vx+vz*vz,t=h?Math.max(0,Math.min(1,((p.x-a.x)*vx+(p.z-a.z)*vz)/h)):0;
 return Math.hypot(p.x-a.x-vx*t,p.z-a.z-vz*t);}

const radius=(n:Node|{radius:number})=>'radius' in n?n.radius:solidRadius(n);
const combeSites=new WeakMap<MassifCampModule,{base:MassifSite;nodes:Node[];site:MassifSite}>();
function combeSite(s:ExpeditionSession,f:MassifSite):MassifSite{
 const m=s.massifCamp;if(!m?.nodes)return f;
 const prior=combeSites.get(m);if(prior?.base===f&&prior.nodes===m.nodes)return prior.site;
 const bodies=[...m.nodes,...combeGeometry(f).decorative];
 const solid=(p:NavPoint)=>bodies.some(n=>radius(n)>0&&dist(n,p)<radius(n)+PLAYER_CLEARANCE-1e-8);
 const standable=(p:NavPoint)=>f.standable(p)&&!solid(p);
 const walkable=(a:NavPoint,b:NavPoint)=>f.walkable(a,b)&&standable(b)&&!bodies.some(n=>radius(n)>0&&pointSegment(n,a,b)<radius(n)+PLAYER_CLEARANCE-1e-8);
 const site={...f,standable,walkable};combeSites.set(m,{base:f,nodes:m.nodes,site});return site;
}
const campSites=new WeakMap<MassifCampModule,{base:MassifSite;roof:Camp['roof'];fire:Camp['fire'];geo:NonNullable<ReturnType<typeof campGeometry>>;site:MassifSite;fireCovered:boolean}>();
function derive(s:ExpeditionSession,f:MassifSite){
 const m=s.massifCamp;if(!m?.nodes)return null;
 const c=combeSite(s,f),old=campSites.get(m);
 if(old?.base===c&&old.roof===m.roof&&old.fire===m.fire)return old;
 const geo=campGeometry(c,m);if(!geo)return null;
 const standable=(p:NavPoint)=>c.standable(p)&&!hitsPost(geo.roof,p,playerRadius)&&!hitsFire(geo.fire,p,playerRadius);
 const walkable=(a:NavPoint,b:NavPoint)=>c.walkable(a,b)&&standable(b);
 const site={...c,standable,walkable};const b=geo.fire,fireCovered=!!b&&Array.from({length:16},(_,i)=>({x:b.x+b.radius*Math.cos(i*Math.PI/8),z:b.z+b.radius*Math.sin(i*Math.PI/8)})).every(p=>covered(f,geo.roof,p,.3));const next={base:c,roof:m.roof,fire:m.fire,geo,site,fireCovered};campSites.set(m,next);return next;
}
export function nativeChantierGeometry(s:ExpeditionSession){return s.massifChantier&&s.massif?ancienChantierGeometry(base(s)):null;}
export function nativeChantierConflict(s:ExpeditionSession,p:NavPoint,a:number,hx:number,hz:number){return chantierOverlaps(nativeChantierGeometry(s),p,a,hx,hz);}
export function validateNativeChantier(s:ExpeditionSession){
 if(!s.massifChantier)return true;
 const g=nativeChantierGeometry(s);if(!s.massifCamp||!g)return false;
 const m=s.massifCamp;
 return !(m.roof&&chantierOverlaps(g,m.roof,m.roof.a,1.85,1.34)||m.fire&&chantierOverlaps(g,m.fire,0,.48,.48)||[...combeGeometry(base(s)).resources,...combeGeometry(base(s)).decorative].some(n=>chantierOverlaps(g,n,0,1.3,1.3)));
}
export function nativeCampSite(s:ExpeditionSession,f=base(s)){
 const b=s.massifCamp?.nodes?base(s):f,local=s.massifCamp?.nodes?(derive(s,b)?.site??combeSite(s,b)):f;
 const g=nativeChantierGeometry(s);return g&&s.massifChantier?ancienChantierSite(local,g,s.massifChantier.phase):local;
}
/** Optional LAB native repair at the real southern ramp. No crafting or app caller. */
export function previewNativeChantierRepair(s:ExpeditionSession){
 const p=foot(s),m=s.massifChantier,w=s.cloches.world;
 if(!p||!finite(p)||!s.massifCamp||!m||s.massif!.profile!==initialMassifProfile(w.seed))return no('foot','Accoste au vrai chantier.');
 if(m.phase!=='ruine')return no('restored','Plancher déjà réparé.');
 const g=nativeChantierGeometry(s),r=g?.full.ramp;
 if(!g||!r||!validateNativeChantier(s))return no('unsafe','Appuis du chantier invalides.');
 if(dist(p,r.inner)>.60)return no('reach','Approche par la rampe du chantier.');
 const current=nativeCampSite(s);
 if(Math.abs(p.x-r.inner.x)>r.box.hx-PLAYER_CLEARANCE||p.z>=r.inner.z||!current.standable(p)||!current.deckAt?.(p)||chantierFloorAt(g,'ruine',p)===null||chantierMissingOverlaps(g,p,PLAYER_CLEARANCE))return no('unsafe','Reste sur la rampe, hors des planches manquantes.');
 const next:ExpeditionSession={...s,massifChantier:{phase:'restaure'}},restored=nativeCampSite(next);
 if(!validateNativeChantier(next)||!restored.standable(p)||Math.abs(restored.height(p)-current.height(p))>1e-6||!chantierMayUseBench(restored,g,p))return no('unsafe','La réparation doit conserver un appui et un accès sûrs.');
 if(!Number.isSafeInteger(w.bag.bois)||w.bag.bois<g.repairCost)return no('materials','3 bois requis pour les trois planches.');
 return {ok:true as const,code:'ready',why:'Trois planches à réparer.',cost:g.repairCost};
}
export function repairNativeChantier(s:ExpeditionSession,explicit:boolean){
 if(explicit!==true)return no('declined','Réparation non confirmée.');
 const plan=previewNativeChantierRepair(s);if(!plan.ok)return plan;
 const w=s.cloches.world;w.bag.bois-=plan.cost;s.massifChantier={phase:'restaure'};invalidateLocalSupply(w);
 return {ok:true as const,code:'restored',why:'Plancher réparé.',cost:plan.cost};
}
export function nativeCampGeometry(s:ExpeditionSession){return s.massifCamp?.nodes?derive(s,base(s))?.geo??null:null;}
export function nativeCampFireCovered(s:ExpeditionSession){return !!(s.massifCamp?.nodes&&derive(s,base(s))?.fireCovered);}
export function nativeCampFireBurns(s:ExpeditionSession){return !!nativeCampGeometry(s)?.fire&&(!isWet(s.cloches.world.t)||nativeCampFireCovered(s));}
export function nativeCampExposure(s:ExpeditionSession,f:MassifSite,p:NavPoint,wind:'east'|'west'){
 const e=f.exposure(p,wind),g=s.massifCamp?.nodes?derive(s,base(s))?.geo:undefined;
 return {...e,covered:e.covered||covered(f,g?.roof,p),fire:!!g?.fire&&nativeCampFireBurns(s)&&dist(p,g.fire)<5.4};
}
export function previewNativeCombe(s:ExpeditionSession){
 const m=s.massifCamp,p=foot(s);if(!m||m.nodes||!p)return no('activation','Combe déjà connue ou arrivée à pied requise.');
 const f=base(s);if(!nativeCampSite(s).standable(p))return no('quai','Reste sur un sol sûr.');
 const g=combeGeometry(f);if([...g.resources,...g.decorative].some(n=>!f.standable(n)))return no('terrain','Ressources hors sol.');
 const next={...m,nodes:g.resources.map(n=>({...n}))};
 if(!nativeCampSite({...s,massifCamp:next}).standable(p))return no('collision','Écarte-toi des ressources.');
 return {ok:true as const,why:'Combe accessible.',next};
}
export function enableNativeCombe(s:ExpeditionSession,explicit:boolean){
 if(explicit!==true)return no('activation','Arrivée non confirmée.');const plan=previewNativeCombe(s);if(!plan.ok)return plan;s.massifCamp=plan.next;return {ok:true as const,why:plan.why};
}
function reachableGeometry(s:ExpeditionSession,p:NavPoint,n:Node){
 if(dist(n,p)>2.65)return false;
 const f=nativeCampSite(s),g=base(s);if(!f.standable(p)||Math.abs(g.height(p)-g.height(n))>.9)return false;
 const len=dist(p,n),end=solidRadius(n)+PLAYER_CLEARANCE+.04,d=Math.max(0,len-end),steps=Math.max(1,Math.ceil(d/.05));
 let last=p;for(let i=1;i<=steps;i++){const t=len?d*i/(len*steps):0,q={x:p.x+(n.x-p.x)*t,z:p.z+(n.z-p.z)*t};if(!f.walkable(last,q))return false;last=q;}return true;
}
export function reachNativeCombe(s:ExpeditionSession){const p=foot(s);return p?s.massifCamp?.nodes?.filter(n=>n.left>0&&reachableGeometry(s,p,n)).sort((a,b)=>dist(a,p)-dist(b,p))[0]:undefined;}
// Same clearance for the prospective construction and actual regrowth.
const campBlocksRegrowth=(m:Camp|undefined,n:Node)=>!!m&&[m.roof,m.fire].some(q=>q&&dist(q,n)<4);
function combeRegrowthBlockers(s:ExpeditionSession,n:Node){
 const p=foot(s);return {player:!!p&&dist(p,n)<2,building:campBlocksRegrowth(s.massifCamp,n)};
}
/** Read the real local resource without authorizing or advancing a harvest.
 * Callers with a current native selection supply its id to avoid walking the
 * same reachability ray twice in a frame; null means none is selected. */
export function nativeCombeResourceHint(s:ExpeditionSession,selectedId?:string|null):string{
 const p=foot(s),nodes=s.massifCamp?.nodes;if(!p||!nodes)return '';
 const active=selectedId===undefined?reachNativeCombe(s):nodes.find(n=>n.id===selectedId&&n.left>0);
 const n=active??nodes.filter(n=>n.left===0&&reachableGeometry(s,p,n)).sort((a,b)=>dist(a,p)-dist(b,p))[0];if(!n)return '';
 const material=resourceNames[n.kind],name=material[0].toUpperCase()+material.slice(1),delay=regrowDelay(n);
 const building=!!delay&&campBlocksRegrowth(s.massifCamp,n);
 if(n.left>0)return name+' : '+n.left+' · '+(building?'repousse bloquée':delay?'renouvelable':'non renouvelable');
 if(!delay)return name+(n.kind==='bois'?' épuisé définitivement':' épuisée définitivement');
 if(building)return name+' · ouvrage bloque la repousse';
 if(n.regrowAt===undefined)return name+' · repousse à venir';
 const seconds=Math.max(0,Math.ceil(Math.min(n.regrowAt-s.cloches.world.t,n.kind==='bois'?delay:Infinity)));
 if(seconds>0)return name+' · repousse : '+Math.ceil(seconds/60)+' min jeu';
 const b=combeRegrowthBlockers(s,n);return name+(b.player?' · repousse : éloigne-toi':' · repousse à venir');
}
export function gatherNativeCombe(s:ExpeditionSession,id?:string){
 const w=s.cloches.world;invalidateLocalSupply(w);
 const n=reachNativeCombe(s);if(!n||id!==undefined&&n.id!==id)return no('reach','Approche une vraie ressource à pied.');
 return applySelectedResourceGather(w,planSelectedResourceGather(w,n));
}
export function previewNativeMassifCamp(s:ExpeditionSession,kind:CampKind,p:NavPoint,a=0){
 const walker=foot(s),m=s.massifCamp;if(!walker||!m?.nodes)return no('foot','Accoste au Massif et retrouve la Combe.');
 if(!finite(p)||!Number.isFinite(a)||!['toit','feu'].includes(kind))return no('invalid','Pose invalide.');
 if(dist(p,walker)>6)return no('reach','Approche le chantier.');
 if(nativeChantierConflict(s,p,kind==='toit'?a:0,kind==='toit'?1.85:.48,kind==='toit'?1.34:.48))return no('obstacle','Préserve les appuis du chantier ancien.');
 if(kind==='toit'?!!m.roof:!!m.fire)return no('exists','Déjà monté.');
 const f=combeSite(s,base(s)),angle=Math.atan2(Math.sin(a),Math.cos(a)),q={x:p.x,z:p.z},r=kind==='toit'?roofGeometry(f,{...q,a:angle}):fireGeometry(f,q);if(!r.ok)return r;
 const next={...m,...(kind==='toit'?{roof:{...q,a:angle}}:{fire:q})},g=campGeometry(f,next);
 if(!g)return no('obstacle','Garde libres les appuis et le foyer.');
 if(hitsPost(g.roof,walker,playerRadius)||hitsFire(g.fire,walker,playerRadius))return no('occupied','Ne construis pas sur ton appui.');
 // A nearby inherited ramp needs its full continuous foot clearance, not just the centre point.
 if(s.massifChantier&&!nativeCampSite({...s,massifCamp:next}).standable(walker))return no('occupied','Préserve tout ton appui actuel.');
 const b=s.cloches.world.bag,price=costs[kind];if(b.bois<price.bois||b.pierre<price.pierre||b.fibre<price.fibre)return no('materials','Matériaux manquants.');
 // Warn before the paid gesture, including living resources that would fail
 // to regrow later. Only new blockage is attributed to the proposed piece.
 const blocked=[...new Set(m.nodes.filter(n=>regrowDelay(n)>0&&!campBlocksRegrowth(m,n)&&campBlocksRegrowth(next,n)).map(n=>resourceNames[n.kind]))];
 return {ok:true as const,why:r.why+(blocked.length?' Empêche la repousse : '+blocked.join(', ')+'.':''),geometry:r.geometry,next};
}
export function placeNativeMassifCamp(s:ExpeditionSession,kind:CampKind,p:NavPoint,a=0){
 const r=previewNativeMassifCamp(s,kind,p,a);if(!r.ok)return r;
 const b=s.cloches.world.bag,cost=costs[kind];b.bois-=cost.bois;b.pierre-=cost.pierre;b.fibre-=cost.fibre;s.massifCamp=r.next;return r;
}
/** One call after the actual world's elapsed tick, even when Massif is dormant. */
export function advanceNativeCombe(s:ExpeditionSession){
 const m=s.massifCamp;if(!m?.nodes)return;
 const t=s.cloches.world.t;
 for(const n of m.nodes){
  if(n.left!==0||!regrowDelay(n)||n.regrowAt===undefined)continue;
  shortenRegrowTimer(n,t);
  if(n.regrowAt>t)continue;const blockers=combeRegrowthBlockers(s,n);if(blockers.player||blockers.building)continue;
  n.left=n.max;
  if(!campGeometry(combeSite(s,base(s)),m)){n.left=0;continue;}
  delete n.regrowAt;
 }
}
const exact=(o:unknown,keys:string[]):o is Record<string,unknown>=>!!o&&typeof o==='object'&&!Array.isArray(o)&&Object.keys(o).length===keys.length&&keys.every(k=>Object.hasOwn(o,k));
const point=(o:unknown):o is NavPoint=>exact(o,['x','z'])&&typeof o.x==='number'&&Number.isFinite(o.x)&&typeof o.z==='number'&&Number.isFinite(o.z);
export const encodeNativeMassifCamp=(m:MassifCampModule)=>({nodes:m.nodes??null,roof:m.roof??null,fire:m.fire??null});
export function attachNativeMassifCamp(s:ExpeditionSession,raw:unknown){
 if(!s.massif||!exact(raw,['nodes','roof','fire']))return false;
 const f=base(s),fixed=combeGeometry(f).resources,rawNodes=raw.nodes;
 if(rawNodes===null){if(raw.roof!==null||raw.fire!==null)return false;s.massifCamp={};return true;}
 if(!s.massif.seen||!Array.isArray(rawNodes)||rawNodes.length!==fixed.length)return false;
 const nodes:Node[]=[];
 for(let i=0;i<fixed.length;i++){
  const n=rawNodes[i],v=fixed[i],delay=regrowDelay(v);
  if(!exact(n,n?.regrowAt===undefined?['x','z','id','kind','max','left']:['x','z','id','kind','max','left','regrowAt'])||n.x!==v.x||n.z!==v.z||n.id!==v.id||n.kind!==v.kind||n.max!==v.max||typeof n.left!=='number'||!Number.isInteger(n.left)||n.left<0||n.left>v.max)return false;
  if(n.left===0&&delay){if(typeof n.regrowAt!=='number'||!Number.isFinite(n.regrowAt)||n.regrowAt<delay||n.regrowAt>s.cloches.world.t+regrowSavedLimit(v)+1e-8)return false;}
  else if(n.regrowAt!==undefined)return false;
  nodes.push({...v,left:n.left,...(typeof n.regrowAt==='number'?{regrowAt:n.regrowAt}:{})});
 }
 const m:MassifCampModule={nodes};
 if(raw.roof!==null){if(!exact(raw.roof,['x','z','a'])||!point({x:raw.roof.x,z:raw.roof.z})||typeof raw.roof.a!=='number'||!Number.isFinite(raw.roof.a)||Math.abs(raw.roof.a)>Math.PI)return false;m.roof={x:raw.roof.x as number,z:raw.roof.z as number,a:raw.roof.a};}
 if(raw.fire!==null){if(!point(raw.fire))return false;m.fire=raw.fire;}
 const previous=s.massifCamp;s.massifCamp=m;
 if(!campGeometry(combeSite(s,f),m)){s.massifCamp=previous;return false;}return true;
}
