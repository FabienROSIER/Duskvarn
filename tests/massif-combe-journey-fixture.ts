import assert from 'node:assert/strict';
import {arriveMassif,walkMassif,returnMassif,rowMassif} from './massif-recovery-fixture.ts';
import {marcher,avancer,sousRoche,bouche} from './premiere-nuit-fixture.ts';
import {assemble,gather,reach,stock,dist,workshopNear,type State,type Node} from '../src/world.ts';
import {massifBaseSite,massifActiveSite,saveMassifSession,readMassifSession,presentationMassif,stepMassifSession,interactMassifSession,massifPassageDisponible,type MassifSession} from '../src/massif.ts';
import {combeGeometry,enableCombe,combeNodes,reachCombe,gatherCombe,combeActionReady} from '../src/massif-combe.ts';
import {placeMassifCamp,massifCampFireBurns} from '../src/massif-camp.ts';
import {enableAncienChantier,reparerAncienChantier,atelierAncienAccessible,assembleAncienChantier,massifChantierGeometry} from '../src/ancien-chantier.ts';
import {interactDentSession} from '../src/dent.ts';
import {dentIsland} from '../src/dent-terrain.ts';
import {row} from './arpenteur-fixture.ts';
import {walkDent} from './dent-recovery-fixture.ts';
const idle={steer:0,throttle:0};
type K='bois'|'pierre'|'fibre';type P={x:number;z:number};
const metrics=(s:MassifSession)=>({t:s.core.world.t,hp:s.core.world.player.hp,temp:s.core.world.player.temp,bag:{...s.core.world.bag},stock:{...stock(s.core.world)},player:presentationMassif(s)?.player??null});
const amount=(w:State,n:Node)=>Math.min(n.left,n.kind==='bois'&&w.axe?3:n.kind==='pierre'&&stock(w).pic?3:1);
function possible(w:State,k:K,need:number,used:Node,spent:number){
 let sums=new Set([0]);for(const n of w.nodes){if(n.kind!==k)continue;const left=n.left-(n===used?spent:0);if(left<=0)continue;const cap=k==='bois'&&w.axe||k==='pierre'&&stock(w).pic?3:1;const totals=[0];for(let q=cap;q<left;q+=cap)totals.push(q);totals.push(left);
 const prev=[...sums];for(const v of prev)for(const x of totals)if(v+x<=need)sums.add(v+x);}
 return sums.has(need);
}
function homeGather(w:State,k:K,target:number,exact=false){
 let acts=0,attempted=new Set<string>();
 while(w.bag[k]<target){
  const remaining=target-w.bag[k];
  const n=w.nodes.filter(n=>n.kind===k&&n.left>0&&!attempted.has(n.id)&&(!exact||amount(w,n)<=remaining&&possible(w,k,remaining-amount(w,n),n,amount(w,n)))).sort((a,b)=>dist(w.player,a)-dist(w.player,b))[0];
  assert.ok(n,'aucun '+k+' exact '+remaining);attempted.add(n.id);
  try{marcher(w,n,n.kind==='pierre'?1.65:1.55);}catch{continue;}
  if(reach(w)?.id!==n.id)continue;
  while(w.player.stamina<12)avancer(w,.25);
  assert.ok(gather(w).ok);acts++;avancer(w,.1);attempted.clear();
 }
 if(exact)assert.equal(w.bag[k],target);
 return acts;
}
function warmHome(w:State){sousRoche(w);while(w.player.temp<99.99)avancer(w,.25);}
function prepareTools(s:MassifSession){
 const w=s.core.world;
 const acts={bois:homeGather(w,'bois',4),pierre:homeGather(w,'pierre',5),fibre:homeGather(w,'fibre',4)};
 for(let i=0;i<2;i++){assert.ok(assemble(w,'planche').ok);assert.ok(assemble(w,'corde').ok);}
 const bench=w.buildings.find(b=>b.kind==='etabli')!;marcher(w,bench,1.9);assert.ok(workshopNear(w));assert.ok(assemble(w,'pic').ok);
 assert.ok(w.axe&&stock(w).pic&&stock(w).cape);assert.equal(stock(w).planche,1);assert.equal(stock(w).corde,1);
 warmHome(w);return acts;
}
function prepareIntegrated(s:MassifSession,order:K[],goal:State['bag']){
 const w=s.core.world,targets={bois:goal.bois+4,pierre:5,fibre:goal.fibre+4},acts={bois:0,pierre:0,fibre:0};
 for(const k of order)acts[k]+=homeGather(w,k,targets[k],true);
 for(let i=0;i<2;i++){assert.ok(assemble(w,'planche').ok);assert.ok(assemble(w,'corde').ok);}
 const bench=w.buildings.find(b=>b.kind==='etabli')!;marcher(w,bench,1.9);assert.ok(workshopNear(w));assert.ok(assemble(w,'pic').ok);
 acts.pierre+=homeGather(w,'pierre',goal.pierre,true);warmHome(w);
 assert.deepEqual(w.bag,goal);assert.ok(stock(w).pic&&stock(w).cape);assert.equal(stock(w).planche,1);assert.equal(stock(w).corde,1);
 return acts;
}
function approach(s:MassifSession){
 const f=massifBaseSite(s),g=combeGeometry(f);walkMassif(s,f.at(0,122));for(const p of f.west.slice(4).reverse())walkMassif(s,p);walkMassif(s,g.approaches[0]);return {f,g};
}
function deplete(s:MassifSession,g:ReturnType<typeof combeGeometry>){
 const count:number[]=[];
 for(let i=0;i<4;i++){
  const n=combeNodes(s)[i];walkMassif(s,g.center,.05);
  const target=i===0?{x:n.x+1.6,z:n.z}:i===1?{x:n.x-1.6,z:n.z}:{x:g.center.x,z:g.center.z+2.03};
  walkMassif(s,target,.04);let acts=0;
  while(n.left){assert.equal(reachCombe(s)?.id,n.id);for(let ticks=0;!combeActionReady(s)&&ticks<100;ticks++)stepMassifSession(s,.25,idle);assert.ok(combeActionReady(s));assert.ok(gatherCombe(s,n.id).ok);acts++;stepMassifSession(s,.1,idle);}
  count.push(acts);
 }
 return count;
}
function campAndYard(s:MassifSession,f:ReturnType<typeof massifBaseSite>,g:ReturnType<typeof combeGeometry>){
 walkMassif(s,g.approaches[0],.04);const before=metrics(s);
 assert.ok(placeMassifCamp(s,'toit',g.camp,0).ok);assert.ok(placeMassifCamp(s,'feu',g.camp).ok);
 assert.ok(massifCampFireBurns(s));const temp=s.core.world.player.temp;for(let i=0;i<12;i++)stepMassifSession(s,.25,idle);assert.ok(s.core.world.player.temp>=temp);
 const heatAfter=s.core.world.player.temp;const camp=saveMassifSession(s);assert.equal(saveMassifSession(readMassifSession(camp)!),camp);
 const route=f.profile==='bifurque'?f.east:f.west;
 walkMassif(s,{x:g.center.x+4,z:g.center.z+8},.05);walkMassif(s,route[4]);walkMassif(s,route[3]);
 const yard=massifChantierGeometry(s)!;walkMassif(s,yard.full.ramp!.approach,.05);assert.ok(reparerAncienChantier(s).ok);
 const p={x:yard.full.assise.x,z:yard.full.assise.z-.43};walkMassif(s,p,.04);
 assert.ok(atelierAncienAccessible(s));assert.ok(assembleAncienChantier(s,'lame').ok);
 assert.ok(stock(s.core.world).lame);const end=metrics(s),raw=saveMassifSession(s);assert.equal(saveMassifSession(readMassifSession(raw)!),raw);
 return {before,camp,heatBefore:temp,heatAfter,end,raw};
}
export function combeJourney(seed:number,local:boolean,integrated?:{order:K[];goal:State['bag']}){
 let prepStart:ReturnType<typeof metrics>|undefined,common:ReturnType<typeof metrics>|undefined,departure:ReturnType<typeof metrics>|undefined,homeActs={bois:0,pierre:0,fibre:0};
 const {s}=arriveMassif(seed,true,false,ss=>{
  prepStart=metrics(ss);const w=ss.core.world;
  if(integrated){homeActs=prepareIntegrated(ss,integrated.order,integrated.goal);common=metrics(ss);}
  else{homeActs=prepareTools(ss);common=metrics(ss);}
  if(!local&&!integrated){
   const initial={...w.bag};for(const [k,n] of [['bois',11],['pierre',5],['fibre',3]] as const)homeActs[k]+=homeGather(w,k,initial[k]+n,true);
   warmHome(w);
  }departure=metrics(ss);
 });
 assert.ok(prepStart&&common&&departure);if(!integrated)assert.ok(common.bag.bois<4&&common.bag.pierre<3&&common.bag.fibre<3,JSON.stringify(common));
 assert.ok(enableCombe(s).ok);assert.ok(enableAncienChantier(s).ok);
 const quai=saveMassifSession(s),arrival=metrics(s),{f,g}=approach(s),beforeHarvest=metrics(s);
 let acts:number[]=[];if(local)acts=deplete(s,g);
 const afterHarvest=metrics(s),harvest=saveMassifSession(s); const work=campAndYard(s,f,g);
 return {s,prepStart,common,departure,arrival,quai,beforeHarvest,afterHarvest,harvest,acts,homeActs,work};
}

export function compareCombe(seed:number){
 const a=combeJourney(seed,true),b=combeJourney(seed,false),goal=a.afterHarvest.bag;
 const orders:K[][]=[['bois','pierre','fibre'],['bois','fibre','pierre'],['pierre','bois','fibre'],['pierre','fibre','bois'],['fibre','bois','pierre'],['fibre','pierre','bois']];
 const variants:{order:K[];run?:ReturnType<typeof combeJourney>;failure?:string}[]=[];
 for(const order of orders){try{variants.push({order,run:combeJourney(seed,false,{order,goal})});}catch(e){variants.push({order,failure:String(e)});}}
 const good=variants.filter(v=>v.run&&v.run.work.end.hp===100).sort((a,b)=>a.run!.work.end.t-b.run!.work.end.t),best=good[0]?.run&&good[0].run.work.end.t<b.work.end.t?good[0].run:b;
 return {a,b,variants,best,bestOrder:best===b?null:good[0].order};
}
/** A second real excursion: work persists, two pins refill, camp blocks local stone/fibre. */
export function revisitCombe(s:MassifSession){
 const f=massifBaseSite(s),g=combeGeometry(f),yard=massifChantierGeometry(s)!,route=f.profile==='bifurque'?f.east:f.west;
 assert.equal(s.chantier?.phase,'restaure');assert.ok(s.camp?.roof&&s.camp.fire);
 walkMassif(s,yard.full.ramp!.approach,.05);for(let i=3;i<route.length;i++)walkMassif(s,route[i]);
 const out=returnMassif(s),next=readMassifSession(out)!;assert.ok(next&&!next.massif?.trip);
 const d=dentIsland(s.core.world.seed);for(const q of d.west.slice(1))walkDent(next.core,q);
 const due=Math.max(...combeNodes(next).map(n=>n.regrowAt??0)),begin=metrics(next);
 while(next.core.world.t<due+1)stepMassifSession(next,.25,idle);
 const after=metrics(next),regrown=saveMassifSession(next);
 assert.deepEqual(combeNodes(next).map(n=>n.left),[6,5,0,0]);assert.equal(next.core.world.player.hp,100);
 assert.equal(saveMassifSession(readMassifSession(regrown)!),regrown);
 for(const q of d.east)walkDent(next.core,q);assert.ok(interactDentSession(next.core).ok);
 for(const q of [{x:d.center.x+26,z:d.dock.berth.z},{x:d.center.x+26,z:-126}])row(next.core,q);
 assert.ok(massifPassageDisponible(next));assert.ok(interactMassifSession(next).ok);rowMassif(next,f.dock.berth);assert.ok(interactMassifSession(next).ok);
 walkMassif(next,f.at(0,122));for(const q of f.west.slice(4).reverse())walkMassif(next,q);walkMassif(next,{x:g.center.x+4,z:g.center.z+8},.05);const arrived=metrics(next);
 assert.ok(next.camp?.roof&&next.camp.fire&&next.chantier?.phase==='restaure'&&stock(next.core.world).lame);
 assert.deepEqual(combeNodes(next).map(n=>n.left),[6,5,0,0]);
 // Worksite itself obstructs direct route: go round its east side and around the pin.
 for(const p of [{x:g.center.x+4,z:g.center.z+8},{x:g.center.x+4,z:g.center.z+2},{x:g.center.x+1.5,z:g.center.z+2},g.center])walkMassif(next,p,.05);
 const pin=combeNodes(next)[0],p={x:pin.x+1.6,z:pin.z};walkMassif(next,p,.04);
 assert.equal(reachCombe(next)?.id,pin.id);const start=metrics(next);assert.ok(gatherCombe(next).ok);assert.equal(next.core.world.bag.bois-start.bag.bois,3);assert.equal(pin.left,3);
 const second=saveMassifSession(next);assert.equal(saveMassifSession(readMassifSession(second)!),second);
 return {out,regrown,second,begin,after,arrived,start,end:metrics(next),nodes:combeNodes(next).map(n=>({id:n.id,left:n.left,regrowAt:n.regrowAt}))};
}
