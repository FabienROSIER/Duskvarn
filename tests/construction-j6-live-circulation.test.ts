import {test} from 'node:test';
import assert from 'node:assert/strict';
import * as W from '../src/world.ts';
import {campJ6,P42,stand} from './j6-codec-fixture.ts';
import {worldPoint,localPoint} from '../src/construction-mezzanine.ts';
import type {AuthorityIntent} from '../src/construction-mezzanine-authority.ts';
import type {AssemblyPlan} from '../src/construction-mezzanine-assembly.ts';
const LIVE={j6LiveLabCodec:true} as const,P233={x:-1,z:-10,a:Math.PI/2};
const stances={D:[3.5,0],L:[-3.3,-6.42],B:[-3,-1.82],H:[1.6,0]} as const;
function build(seed:number,p:typeof P42){
 const s=campJ6(seed);for(let i=0;i<4;i++)assert.ok(W.assemble(s,'planche').ok);
 let ref='',plan:AssemblyPlan|undefined;
 for(const kind of ['D','L','B','H'] as const){stand(s,worldPoint(p,stances[kind][0],stances[kind][1]));const intent:AuthorityIntent=kind==='D'?{action:'new',kind,pose:p,mode:'toe'}:{action:'add',refId:ref,kind,...(kind==='L'?{perimeter:'left' as const}:{})};const q=W.previewJ6LiveLab(s,intent);assert.ok(q.ok,q.why);ref=q.ticket.refId;plan=q.ticket.preview.plans.find(x=>x.refId===ref)!.plan;assert.ok(W.commitJ6LiveLab(s,q.ticket).ok);}
 assert.ok(plan);return {s,ref,plan};
}
const surface=(s:W.State)=>s.j6?.version===2?s.j6.on?.surfaceId??'ground':'ground';
for(const [seed,p] of [[42,P42],[233,P233]] as const)test('actual native step up/down 48 J6 portal transitions, saved occupied support seed '+seed,()=>{
 const f=build(seed,p);let s=f.s;const {ref,plan}=f,raws=new Set<string>(),transitions:string[]=[];let last='ground',firstTread:string|undefined;
 // Declared initial stance only; all circulation after here is real world.step.
 stand(s,worldPoint(p,-3,-1.82));const oldSerial=s.serial,oldBag={...s.bag},oldRef=JSON.stringify(s.j6?.references);
 function checkpoint(){const raw=W.serialize(s);const back=W.restore(raw,LIVE);assert.ok(back,'native occupation restore');assert.equal(W.serialize(back),raw);assert.equal(W.futureCarnet(raw),true);assert.equal(W.restore(raw),null);assert.equal(W.restore(raw,{j6LabCodec:true}),null);assert.equal(surface(back),surface(s));assert.equal(W.playerFootHeight(back),W.playerFootHeight(s));s=back;raws.add(surface(s));}
 function drive(x:number,z:number){
  const q=worldPoint(p,x,z);
  for(let i=0;i<2400;i++){
   const dx=q.x-s.player.x,dz=q.z-s.player.z;const len=Math.hypot(dx,dz);if(len<1e-7)return;
   const before={...s.player},distance=len;W.step(s,Math.min(1/60,len/4.7),{x:dx/len,z:dz/len});
   const now=surface(s);if(now!==last){transitions.push(now);last=now;if(now==='low:1'&&!firstTread)firstTread=W.serialize(s);if(now!=='ground'){assert.equal(s.j6?.version===2?s.j6.on?.refId:undefined,ref);assert.ok(Number.isFinite(W.playerFootHeight(s)));}}
   if(['low:3','landing:low','landing:high','high:4','deck'].includes(now)&&!raws.has(now))checkpoint();
   const after=Math.hypot(q.x-s.player.x,q.z-s.player.z);assert.ok(after<distance-1e-9,'blocked native path '+JSON.stringify({seed,target:[x,z],from:localPoint(p,before.x,before.z),at:localPoint(p,s.player.x,s.player.z),now,transitions}));
  }assert.fail('native waypoint timed out');
 }
 drive(-1.37,-1.82);drive(-1.37,-2.05);if(!raws.has('ground'))checkpoint();drive(-1.37,-6.62);drive(.65,-6.62);drive(.65,.1);
 assert.equal(surface(s),'deck');assert.ok(Math.abs(W.playerFootHeight(s)-plan.top)<1e-7);assert.ok(W.playerFootHeight(s)>W.walkingHeight(s,s.player.x,s.player.z)+2);
 const topRaw=W.serialize(s);assert.equal(JSON.stringify(s.j6?.references),oldRef);
 assert.equal(W.readJ6OccupiedSupport(s)?.surfaceId,'deck');assert.equal(W.readJ6OccupiedSupport(s)?.y,W.playerFootHeight(s));
 const envelope=JSON.parse(topRaw);for(const mutate of [(j:any)=>j.j6.on.refId='j6-999',(j:any)=>j.j6.on.surfaceId='ground',(j:any)=>j.j6.on.surfaceId='unknown',(j:any)=>j.j6.on.extra=1,(j:any)=>j.player.x+=10,(j:any)=>j.j6.version=1]){
  const j=structuredClone(envelope);mutate(j);assert.equal(W.restore(JSON.stringify(j),LIVE),null);
 }
 const top=W.restore(topRaw,LIVE)!;top.enemy={x:top.player.x+.5,z:top.player.z,a:Math.PI/2,phase:'charge',hp:42,timer:.67,spent:false};const hp=top.player.hp;
 W.step(top,.1,{x:0,z:0});assert.equal(top.player.hp,hp,'no native charge through high slab');const enemy=top.enemy;assert.ok(enemy);assert.equal(W.attack(top).ok,false);assert.equal(enemy.hp,42,'no player attack through high slab');
 const dead=W.restore(topRaw,LIVE)!;dead.player.hp=0;W.step(dead,1/60,{x:0,z:0});assert.equal(surface(dead),'ground');assert.equal(dead.died,s.died+1);assert.equal(W.playerFootHeight(dead),W.walkingHeight(dead,dead.player.x,dead.player.z));assert.ok(W.restore(W.serialize(dead),LIVE));
 const guard=W.restore(topRaw,LIVE)!;const beforeGuard=W.serialize(guard);assert.equal(W.place(guard,'feu',{x:guard.player.x+1,z:guard.player.z},0).ok,false);assert.equal(W.gather(guard).ok,false);assert.equal(W.workshopNear(guard),false);assert.equal((W.act(guard) as {ok:boolean}).ok,false);assert.equal(W.manage(guard,guard.buildings[0]!.id,'remove').ok,false);assert.equal(W.serialize(guard),beforeGuard);
 // Real rail: step until blocked, keep actual occupied surface, then return to the center.
 const side=worldPoint(p,plan.surfaces.find(v=>v.id==='deck')!.bounds.xMax+1,.1);let moved=0,stopped=false;
 for(let i=0;i<180;i++){const dx=side.x-s.player.x,dz=side.z-s.player.z,L=Math.hypot(dx,dz),before={x:s.player.x,z:s.player.z};W.step(s,1/60,{x:dx/L,z:dz/L});assert.equal(surface(s),'deck');if(Math.hypot(s.player.x-before.x,s.player.z-before.z)<1e-8){stopped=true;break;}moved++;}
 assert.ok(stopped&&moved>0);drive(.65,.1);

 const afterRail=W.serialize(s);
 // Ground native commands cannot buy or dismantle J6 while occupied.
 assert.equal(W.previewJ6LiveLab(s,{action:'remove',memberId:s.j6!.references[0]!.members[0]!.id}).ok,false);
 assert.equal(W.serialize(s),afterRail);
 drive(.65,-6.62);drive(-1.37,-6.62);drive(-1.37,-1.82);drive(-3,-1.82);
 assert.equal(surface(s),'ground');assert.equal(W.readJ6OccupiedSupport(s),undefined);assert.equal(W.playerFootHeight(s),W.walkingHeight(s,s.player.x,s.player.z));assert.equal(s.serial,oldSerial);assert.deepEqual(s.bag,oldBag);assert.equal(JSON.stringify(s.j6?.references),oldRef);
 const up=plan.routes.find(r=>r.id==='up')!.crossings.map(c=>c.to),down=plan.routes.find(r=>r.id==='down')!.crossings.map(c=>c.to);
 assert.equal(up.length,24);assert.equal(down.length,24);assert.deepEqual(transitions,[...up,...down]);
 assert.ok(raws.has('deck')&&raws.has('landing:low')&&raws.has('landing:high')&&raws.has('low:3')&&raws.has('high:4'));
 // Actual ground route through the deck footprint, never a hidden snap upward.
 drive(-3,-1.7);drive(0,-1.7);drive(0,0);drive(2.5,0);assert.equal(surface(s),'ground');assert.equal(W.playerFootHeight(s),W.walkingHeight(s,s.player.x,s.player.z));assert.equal(transitions.length,48);
 // An invalid real geometry mutation must not reuse a stale traversal cache.
 const bench=s.buildings.find(o=>o.kind==='etabli')!,savedBench={x:bench.x,z:bench.z};Object.assign(bench,{x:p.x,z:p.z});const at={x:s.player.x,z:s.player.z};W.step(s,.04,{x:1,z:0});assert.deepEqual({x:s.player.x,z:s.player.z},at);Object.assign(bench,savedBench);W.step(s,.04,{x:1,z:0});assert.notDeepEqual({x:s.player.x,z:s.player.z},at);
 // A genuine low tread does not grant blanket immunity: enemy on real ground approach.
 assert.ok(firstTread);const first=W.restore(firstTread,LIVE)!;const epos=worldPoint(p,-1.37,-1.65),beforeHP=first.player.hp;
 first.enemy={...epos,a:Math.atan2(first.player.x-epos.x,first.player.z-epos.z),phase:'charge',hp:42,timer:.67,spent:false};W.step(first,.05,{x:0,z:0});assert.ok(first.player.hp<beforeHP,'first tread still has fair native contact');

 console.log('actual J6 native movement',JSON.stringify({seed,transitions:transitions.length,saves:[...raws],height:plan.top}));
});

test('actual native D/L/H without B cannot restore an unreachable elevated record or infer occupation from XZ',()=>{
 const s=campJ6(42);for(let i=0;i<4;i++)assert.ok(W.assemble(s,'planche').ok);let ref='';
 for(const kind of ['D','L','H'] as const){stand(s,worldPoint(P42,stances[kind][0],stances[kind][1]));
  const q=W.previewJ6LiveLab(s,kind==='D'?{action:'new',kind,pose:P42,mode:'toe'}:{action:'add',refId:ref,kind,...(kind==='L'?{perimeter:'left' as const}:{})});
  assert.ok(q.ok,q.why);ref=q.ticket.refId;assert.ok(W.commitJ6LiveLab(s,q.ticket).ok);
 }
 // Test fixture places the actor in an actual certified under-deck ground route,
 // not on the deck; the persisted marker cannot be inferred merely from XZ.
 stand(s,worldPoint(P42,.65,.1));const raw=W.serialize(s),back=W.restore(raw,LIVE);assert.ok(back);assert.equal(surface(back),'ground');assert.equal(W.playerFootHeight(back),W.walkingHeight(back,back.player.x,back.player.z));
 const j=JSON.parse(raw);j.j6.on={refId:ref,surfaceId:'deck'};assert.equal(W.restore(JSON.stringify(j),LIVE),null);
});
