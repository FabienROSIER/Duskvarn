import assert from 'node:assert/strict';
import {arriveMassif,walkMassif,returnMassif,rowMassif} from './massif-recovery-fixture.ts';
import {marcher,avancer,sousRoche,bouche} from './premiere-nuit-fixture.ts';
import {dist,stock,gather,reach,assemble,atSea,walkingHeight,type State} from '../src/world.ts';
import {presentationMassif,stepMassifSession,readMassifSession,saveMassifSession,interactMassifSession,massifPassageDisponible,massifBaseSite,type MassifSession} from '../src/massif.ts';
import {dentIsland} from '../src/dent-terrain.ts';
import {interactDentSession} from '../src/dent.ts';
import {row} from './arpenteur-fixture.ts';
import {frame,occupied,REFUGE} from '../src/solides.ts';
import {VESTIGES_BODIES,furnitureBody} from '../src/solides-usage.ts';
import {previewMassifAssise,placeMassifAssise,previewMassifBench,placeMassifBench,assembleMassifBench,massifAssiseGeometry,benchGeometry} from '../src/massif-assises.ts';
import {placeMassifCamp,fireGeometry} from '../src/massif-camp.ts';
const idle={steer:0,throttle:0};
function gatherTo(w:State,kind:'bois'|'pierre'|'fibre',limit:number){
 let acts=0,attempted=new Set<string>();
 while(w.bag[kind]<limit){
  const n=w.nodes.filter(n=>n.kind===kind&&n.left>0&&!attempted.has(n.id)).sort((a,b)=>dist(w.player,a)-dist(w.player,b))[0];assert.ok(n,'aucun '+kind);
  attempted.add(n.id);
  try{marcher(w,n,1.5);}catch{continue;}
  for(let i=0;i<20&&w.bag[kind]<limit&&n.left>0;i++){
   const r=reach(w);if(r?.id!==n.id)break;
   while(w.player.stamina<12)avancer(w,.25);
   const action=gather(w);assert.ok(action.ok,JSON.stringify({kind,n,action,bag:w.bag}));acts++;avancer(w,.1);
  }
  if(reach(w)?.id===n.id&&n.left>0)attempted.delete(n.id);
 }
 return acts;
}
// Witness pathfinding proposes points only; all motion is through the existing step via marcher.
function walkByMap(w:State,target:{x:number;z:number}){
 const grid=.6,goal=target,origin={...w.player},toCell=(p:{x:number;z:number})=>[Math.round(p.x/grid),Math.round(p.z/grid)] as const,key=(x:number,z:number)=>x+':'+z;
 const point=(x:number,z:number)=>({x:x*grid,z:z*grid});
 const pass=(p:{x:number;z:number})=>{
  if(walkingHeight(w,p.x,p.z)<.36)return false;
  if(w.nodes.some(n=>n.left>0&&n.max>=5&&(n.kind==='pierre'||n.kind==='bois')&&dist(n,p)<(n.kind==='pierre'?1.15:.64)+.22))return false;
  if(REFUGE.some(b=>occupied(b,frame(w.shelter).local(p),.36))||VESTIGES_BODIES.some(b=>occupied(b,frame(w.ruins).local(p),.36)))return false;
  if(w.buildings.some(b=>{const shape=furnitureBody(b.kind);return shape&&occupied(shape,frame(b,-b.a).local(p),.34);}))return false;
  return true;
 };
 const [sx,sz]=toCell(origin),[gx,gz]=toCell(goal),start=key(sx,sz);
 const open=[{x:sx,z:sz,g:0,f:dist(point(sx,sz),goal)}],from=new Map<string,string>(),score=new Map([[start,0]]);let end='';
 for(let i=0;i<18000&&open.length;i++){
  open.sort((a,b)=>a.f-b.f);const v=open.shift()!,k=key(v.x,v.z),p=point(v.x,v.z);
  if(dist(p,goal)<.65&&pass(p)){end=k;break;}
  if(v.g!==score.get(k))continue;
  for(const [dx,dz] of [[1,0],[-1,0],[0,1],[0,-1],[1,1],[1,-1],[-1,1],[-1,-1]]){
   const x=v.x+dx,z=v.z+dz,q=point(x,z),nk=key(x,z);if(x<Math.min(sx,gx)-30||x>Math.max(sx,gx)+30||z<Math.min(sz,gz)-30||z>Math.max(sz,gz)+30||!pass(q)||!pass({x:(p.x+q.x)/2,z:(p.z+q.z)/2})||Math.abs(walkingHeight(w,p.x,p.z)-walkingHeight(w,q.x,q.z))>Math.hypot(dx,dz)*grid*1.6)continue;
   const g=v.g+Math.hypot(dx,dz);if(g>=(score.get(nk)??Infinity))continue;score.set(nk,g);from.set(nk,k);open.push({x,z,g,f:g+dist(q,goal)/grid});
  }
 }
 assert.ok(end,'aucune approche témoin '+JSON.stringify({origin,target}));
 const path=[];for(let k=end;k!==start;k=from.get(k)!){const [x,z]=k.split(':').map(Number);path.push(point(x,z));}
 for(const q of path.reverse())marcher(w,q,.16);
 marcher(w,target,.65);
}
export function supply(s:MassifSession){
 const w=s.core.world,begin=w.t,bag={...w.bag},acts={bois:gatherTo(w,'bois',35),pierre:gatherTo(w,'pierre',14),fibre:gatherTo(w,'fibre',10)};
 assert.ok(assemble(w,'planche').ok);assert.ok(assemble(w,'corde').ok);
 const gathering=w.t-begin;
 // Real return to base fireplace and warm enough to navigate; no weather/stock/pose assignment.
 walkByMap(w,bouche(w));
 sousRoche(w);while(w.player.temp<99.99)avancer(w,.25);
 return {bag,acts,gathering,warmup:w.t-begin-gathering,after:{...w.bag},stock:{...stock(w)}};
}
export function slopeProject(seed=317){
 let supplyMetrics:ReturnType<typeof supply>|undefined;
 const {s}=arriveMassif(seed,true,true,ss=>{supplyMetrics=supply(ss);});
 assert.ok(supplyMetrics);const f=massifBaseSite(s),o=f.at(-60,-84),a=Math.PI/4;
 const p=(x:number,z:number)=>({x:o.x+x*Math.cos(a)+z*Math.sin(a),z:o.z-x*Math.sin(a)+z*Math.cos(a)});
 return {s,f,p,a,supplyMetrics,quai:saveMassifSession(s)};
}
export type SlopeProject=ReturnType<typeof slopeProject>;
export function climbToProject(s:MassifSession,p:SlopeProject['p']){
 const f=massifBaseSite(s),low=f.shelters[2],upper=f.shelters[0];
 walkMassif(s,low.approach);walkMassif(s,low.center);
 while(s.core.world.player.temp<99.99)stepMassifSession(s,.25,idle);
 walkMassif(s,low.approach);walkMassif(s,f.at(0,122));
 for(let i=f.west.length-1;i>=3;i--)walkMassif(s,f.west[i]);
 // Real high shelter, not an injected temperature.
 walkMassif(s,upper.approach);walkMassif(s,upper.center);
 while(s.core.world.player.temp<99.99)stepMassifSession(s,.25,idle);
 walkMassif(s,upper.approach);walkMassif(s,{x:upper.center.x+3,z:upper.approach.z});
 for(let i=2;i>=0;i--)walkMassif(s,f.west[i]);
 for(const q of [f.at(-52,-76),f.at(-57,-80),p(-1.1,2.48)])walkMassif(s,q);
}
export function constructProject(project:SlopeProject){
 const {s,p,a}=project;climbToProject(s,p);
 const old=saveMassifSession(s),t=s.core.world.t;
 const r1=previewMassifAssise(s,{...p(-1.1,0),a,kind:'bois',entry:'north'});
 assert.ok(r1.ok,JSON.stringify(r1));assert.equal(saveMassifSession(s),old);
 const first=placeMassifAssise(s,{...p(-1.1,0),a,kind:'bois',entry:'north'});assert.ok(first.ok);
 assert.ok(first.geometry.ramp);
 walkMassif(s,first.geometry.ramp.approach);walkMassif(s,p(-1.1,.55),.035);
 const bench=placeMassifBench(s,p(-1.1,-.25),a);assert.ok(bench.ok,JSON.stringify(bench));
 const result=assembleMassifBench(s,'pic');assert.ok(result.ok,JSON.stringify({result,bag:s.core.world.bag,stock:stock(s.core.world)}));
 assert.equal(stock(s.core.world).pic,true);
 const single=saveMassifSession(s);assert.equal(saveMassifSession(readMassifSession(single)!),single);
 const r2=placeMassifAssise(s,{...p(1.1,0),a,kind:'bois',join:first.assise.id});assert.ok(r2.ok,JSON.stringify(r2));
 const fire=placeMassifCamp(s,'feu',p(1.1,0));assert.ok(fire.ok,JSON.stringify(fire));
 const before=s.core.world.player.temp;
 for(let i=0;i<10;i++)stepMassifSession(s,.25,idle);
 const deck=saveMassifSession(s);
 assert.equal(saveMassifSession(readMassifSession(deck)!),deck);
 return {old,single,deck,first,r2,bench,fire,elapsed:s.core.world.t-t,heatBefore:before,heatAfter:s.core.world.player.temp};
}
export function goDown(s:MassifSession,p:SlopeProject['p']){
 const f=massifBaseSite(s),gs=massifAssiseGeometry(s)!;
 walkMassif(s,p(-1.1,.55),.04);walkMassif(s,gs[0].ramp!.approach);
 for(const q of [f.at(-57,-80),f.at(-52,-76),...f.west,f.at(0,122)])walkMassif(s,q);
}
export function revisit(s:MassifSession,project:SlopeProject){
 goDown(s,project.p);const out=returnMassif(s),next=readMassifSession(out)!;assert.ok(next.assises?.bench&&next.camp?.fire);
 const site=dentIsland(next.core.world.seed);assert.ok(interactDentSession(next.core).ok);
 for(const q of [{x:site.center.x+26,z:site.dock.berth.z},{x:site.center.x+26,z:-126}])row(next.core,q);
 assert.ok(massifPassageDisponible(next));assert.ok(interactMassifSession(next).ok);
 rowMassif(next,massifBaseSite(next).dock.berth);assert.ok(interactMassifSession(next).ok);
 climbToProject(next,project.p);walkMassif(next,massifAssiseGeometry(next)![0].ramp!.approach);walkMassif(next,project.p(-1.1,.55),.035);
 assert.ok(presentationMassif(next)!.site.deckAt?.(presentationMassif(next)!.player));
 assert.equal(stock(next.core.world).pic,true);assert.equal(saveMassifSession(readMassifSession(saveMassifSession(next))!),saveMassifSession(next));
 return {next,out};
}

/** Best sampled natural workshop+fire within the same slope sector, with no deck. */
export function naturalWorkshop(raw:string,project:SlopeProject){
 const s=readMassifSession(raw)!,f=massifBaseSite(s),target=project.p(-1.1,-.25),start=s.core.world.t;
 let best:{d:number;q:{x:number;z:number};a:number;fire:{x:number;z:number}}|undefined;
 for(let dx=-14;dx<=14;dx+=.5)for(let dz=-14;dz<=14;dz+=.5){
  const d=Math.hypot(dx,dz);if(best&&d>best.d)continue;
  const q={x:target.x+dx,z:target.z+dz};
  for(let k=0;k<8;k++){let a=k*Math.PI/4;if(a>Math.PI)a-=2*Math.PI;
   if(!benchGeometry(f,{...q,a}).ok)continue;
   for(const [u,v] of [[2,0],[-2,0],[0,2],[0,-2],[2,1],[-2,1]]){
    const fire={x:q.x+u*Math.cos(a)+v*Math.sin(a),z:q.z-u*Math.sin(a)+v*Math.cos(a)};
    if(fireGeometry(f,fire).ok){best={d,q,a,fire};break;}
   }
   if(best?.q===q)break;
  }
 }
 assert.ok(best,'aucune zone normale à comparer');const candidate=best;
 const stand={x:candidate.q.x+1.6,z:candidate.q.z};
 walkMassif(s,stand,.08);
 assert.ok(placeMassifBench(s,candidate.q,candidate.a).ok);
 assert.ok(placeMassifCamp(s,'feu',candidate.fire).ok);
 const result=assembleMassifBench(s,'pic');assert.ok(result.ok,JSON.stringify(result));
 const beforeHeat=s.core.world.player.temp;
 for(let i=0;i<10;i++)stepMassifSession(s,.25,idle);
 return {s,candidate,elapsed:s.core.world.t-start,bag:{...s.core.world.bag},heatBefore:beforeHeat,heatAfter:s.core.world.player.temp,hp:s.core.world.player.hp,raw:saveMassifSession(s)};
}
