import {test} from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {createHash} from 'node:crypto';

// Prospective contract, explicitly outside default tests/*.test.ts while the
// additive expedition graph does not resolve on the ordinary .129 branch.
// Do not mistake inability to import this graph for a behavioural RED.
async function graph(){
 try{
  const [save,store,massStore,dentOwner,massOwner,mass,dent,terrain,camp,world]=await Promise.all([
   import('../../src/expedition-save.ts'),import('../../src/expedition-dent-store.ts'),
   import('../../src/expedition-massif-store.ts'),import('../../src/expedition-dent-owner.ts'),
   import('../../src/expedition-massif-owner.ts'),import('../../src/expedition-massif.ts'),
   import('../../src/expedition-dent.ts'),import('../../src/massif-terrain.ts'),
   import('../../src/expedition-massif-camp.ts'),import('../../src/world.ts')
  ]);
  return {save,store,massStore,dentOwner,massOwner,mass,dent,terrain,camp,world};
 }catch(e){throw Error('BLOCKED: exact additive expedition dependency graph not loaded; no behavioural RED established',{cause:e});}
}
const proof=JSON.parse(readFileSync(new URL('./317-consent-source-pairs.json',import.meta.url),'utf8'));
const seed=317,idle={steer:0,throttle:0};
const no=(r)=>assert.equal(r?.ok,false);
const identity=(s)=>({world:s.cloches.world,homeNodes:s.cloches.world.nodes,shoalNodes:s.cloches.world.shoal.nodes,combe:s.massifCamp.nodes});
const digest=s=>createHash('sha256').update(s).digest('hex');
function driver(){
 // Memory protocol fixture only. Real repository validation and pair seals are
 // still used; this does not claim native IDB durability/asset readiness.
 let data=new Map();
 return {async run(write,fn){
  const staged=new Map([...data].map(([k,v])=>[k,structuredClone(v)]));
  const value=await fn({get:async k=>structuredClone(staged.get(k)),
   all:async()=>[...staged.values()].map(v=>structuredClone(v)),
   insert:async r=>{assert.ok(write&&!staged.has(r.id));assert.ok(![...staged.values()].some(v=>v.origin===r.origin));staged.set(r.id,structuredClone(r));},
   put:async r=>{assert.ok(write&&staged.has(r.id));staged.set(r.id,structuredClone(r));}});
  if(write)data=staged;return value;
 }};
}
function modelDouble(terrain){
 let ready=true;
 const profile=terrain.initialMassifProfile(seed);
 return {change(v){ready=v;},status:()=>({seed,profile,
  hero:ready?'blender':'indisponible',canot:ready?'blender':'indisponible',refuges:ready?'blender':'indisponible',
  balise:ready?'blender':'indisponible',combe:ready?'blender':'indisponible',toit:ready?'blender':'indisponible',feu:ready?'blender':'indisponible'}),
  request:async()=>undefined,dent:{status:()=>({seed,model:'blender'}),request:async()=>undefined},ordinaryReady:()=>true,pontonReady:()=>true};
}
async function freshMassif(a){
 const old=a.store.makeDentLabRepository(driver()),row=structuredClone(proof.locked);
 // Original sealed pair from actual 317 consent/timeout proof, at the real
 // Dent alpine passage. Never assign its player or navigation coordinates.
 await old.importCopy(JSON.stringify({format:'duskvarn-dent-pair.v1',record:row}),true);
 const gate=modelDouble(a.terrain);
 const dent=await a.dentOwner.resumeDentOwner(row,old,true,()=>true,()=>true,gate.dent);
 assert.ok(dent);assert.ok(a.mass.nativeMassifPassage(dent.session));
 const repo=a.massStore.makeMassifCampLabRepository(driver());
 const opened=await a.massOwner.handoffMassifOwner(dent,repo,{id:'contract-camp',explicit:true,current:()=>true,locked:()=>true},gate);
 assert.equal(opened.kind,'ready');const owner=opened.owner;
 assert.equal(dent.active(),false);assert.deepEqual(await old.get(row.id),row);
 return {owner,repo,gate,old,row,dent};
}
// Proposed owner-only interface. Existing owner.gather(id?) may remain the
// synchronous fresh-prepare+commit convenience; replay is a repeated old ticket,
// not a new deliberate click on a resource that still has units.
function api(owner){
 assert.equal(typeof owner.prepareGather,'function','owner-bound prepareGather must exist');
 assert.equal(typeof owner.commitGather,'function','owner-bound commitGather must exist');
}
function sail(a,o,q){
 for(let i=0;i<22000;i++){
  const p=a.mass.poseNativeMassif(o.session),dx=q.x-p.x,dz=q.z-p.z,L=Math.hypot(dx,dz);
  if(L<.87&&Math.abs(p.speed)<.35)return;
  const angle=Math.atan2(dx,dz)-p.heading,delta=Math.atan2(Math.sin(angle),Math.cos(angle));
  o.frame(1/60,{steer:Math.max(-1,Math.min(1,delta*3)),throttle:Math.abs(delta)<.3&&L>.74?Math.min(.75,L*.48):0});
 }assert.fail('native Massif sail not reached '+JSON.stringify(q));
}
function walk(a,o,q,gap=.11){
 for(let i=0;i<10000;i++){
  const p=a.mass.presentationNativeMassif(o.session).player,L=a.world.dist(p,q);
  if(L<gap)return;
  o.frame(1/60,idle,{x:(q.x-p.x)/L,z:(q.z-p.z)/L});
 }assert.fail('native Massif foot not reached '+JSON.stringify(q));
}
function prepare(o,id){
 api(o);const result=o.prepareGather(id);assert.ok(result.ok&&result.ticket,result.why);return result.ticket;
}
function refuseUnchanged(a,o,fn){
 const before=a.save.saveExpedition(o.session),result=fn();no(result);assert.equal(a.save.saveExpedition(o.session),before);return result;
}
let routeCheckpoint;
// True route once; each later variant resumes a separately sealed snapshot
// obtained from this actual route, never from constructed coordinates.
async function nearWood(a){
 if(!routeCheckpoint){
  const x=await freshMassif(a),o=x.owner;api(o);
  refuseUnchanged(a,o,()=>o.prepareGather()); // real sea before arrival
  const f=a.terrain.massifIsland(seed,a.terrain.initialMassifProfile(seed)),g=a.camp.combeGeometry(f);
  sail(a,o,f.dock.berth);assert.ok(o.action().ok);
  assert.ok(o.enableCombe(true).ok);
  refuseUnchanged(a,o,()=>o.prepareGather()); // real quay, too far from Combe
  walk(a,o,f.shelters[2].approach);walk(a,o,f.shelters[2].center);
  for(let i=0;o.session.cloches.world.player.temp<99.99&&i<1600;i++)o.frame(.25,idle);
  assert.ok(o.session.cloches.world.player.temp>=96);
  walk(a,o,f.shelters[2].approach);
  for(const q of [f.at(0,122),...f.west.slice(4).reverse(),g.approaches[0],g.center])walk(a,o,q);
  const n=o.session.massifCamp.nodes[0];assert.equal(n.kind,'bois');
  walk(a,o,{x:n.x+1.6,z:n.z},.04);assert.equal(a.camp.reachNativeCombe(o.session),n);
  assert.ok(await o.save());
  routeCheckpoint=o.acknowledged().primary;
  assert.equal(a.save.saveExpedition(o.session),routeCheckpoint);
  assert.ok(await o.leave());assert.equal(o.active(),false);
  assert.deepEqual(await x.old.get(x.row.id),x.row);
 }
 return resumeCheckpoint(a,routeCheckpoint);
}
async function resumeCheckpoint(a,raw,setup=()=>{}){
 const parsed=a.save.readNativeMassifCampSave(raw);assert.equal(parsed.kind,'composite');
 // Declared pre-resume valid stock/skill fixture when requested. The foot/nav
 // and real local nodes are from the lived route. No in-owner stat injection.
 setup(parsed.session.cloches.world);
 const prior=a.save.saveExpedition(parsed.session);
 const verified=a.save.readNativeMassifCampSave(prior);assert.equal(verified.kind,'composite');
 const id='variant',origin='dent-contract-source',revision=1;
 const seal={revision,parent:null,digest:digest(JSON.stringify(['duskvarn-massif-camp-v11-pair-v1',id,origin,revision,null,prior]))};
 const row={schema:1,id,origin,revision,primary:prior,backup:prior,primarySeal:seal,backupSeal:seal};
 const repo=a.massStore.makeMassifCampLabRepository(driver());await repo.importCopy(JSON.stringify({format:'duskvarn-massif-camp-pair.v1',record:row}),true);
 const gate=modelDouble(a.terrain),owner=await a.massOwner.resumeMassifOwner(row,repo,true,()=>true,()=>true,gate);
 assert.ok(owner);api(owner);assert.equal(a.save.saveExpedition(owner.session),prior);
 return {owner,repo,gate,row};
}
test('owner harvest: real guarded route, same world, pure preview and single-use commit',async()=>{
 const a=await graph(),{owner:o}=await nearWood(a),s=o.session,w=s.cloches.world,n=a.camp.reachNativeCombe(s);assert.ok(n);
 const refs=identity(s),before=a.save.saveExpedition(s),bag={...w.bag},stamina=w.player.stamina,left=n.left;
 const dormant={player:{x:w.player.x,z:w.player.z,a:w.player.a},region:w.region,nav:structuredClone(w.nav),t:w.t};
 const ordinaryNodes=structuredClone([...w.nodes,...w.shoal.nodes]);
 assert.equal(a.world.atSea(w),true,'ordinary anchor remains dormant at sea; local Massif foot is not ordinary player');
 assert.equal(a.world.reach(w),undefined);
 assert.equal(a.world.previewLocalSupply(w,'planche','pose-1','pose-2').ok,false);
 const t=prepare(o,n.id);assert.equal(a.save.saveExpedition(s),before);
 assert.ok(o.commitGather(t).ok);
 for(const key of ['world','homeNodes','shoalNodes','combe'])assert.equal(identity(s)[key],refs[key]);assert.equal(w,refs.world);
 assert.deepEqual([...w.nodes,...w.shoal.nodes],ordinaryNodes);
 assert.deepEqual({player:{x:w.player.x,z:w.player.z,a:w.player.a},region:w.region,nav:w.nav,t:w.t},dormant);
 const amount=left-n.left;assert.equal(amount,1);assert.equal(w.player.stamina,stamina-4);assert.deepEqual(w.bag,{...bag,[n.kind]:bag[n.kind]+amount});
 const after=a.save.saveExpedition(s);refuseUnchanged(a,o,()=>o.commitGather(t));assert.equal(a.save.saveExpedition(s),after);
 const fresh=prepare(o,n.id);assert.ok(o.commitGather(fresh).ok);assert.equal(n.left,left-2);
 assert.ok(await o.save());const raw=o.acknowledged().primary;assert.equal(raw,a.save.saveExpedition(s));
});
test('owner ticket staleness on frame, model loss, lock, leave, epoch/reopen and unrelated owner',async()=>{
 const a=await graph(),x=await nearWood(a),o=x.owner,n=a.camp.reachNativeCombe(o.session);assert.ok(n);
 const stepped=prepare(o,n.id);o.frame(1/60,idle);
 refuseUnchanged(a,o,()=>o.commitGather(stepped));
 const unavailable=prepare(o,n.id);x.gate.change(false);refuseUnchanged(a,o,()=>o.commitGather(unavailable));
 x.gate.change(true);refuseUnchanged(a,o,()=>o.commitGather(unavailable));
 const held=prepare(o,n.id);assert.ok(await o.save());const hold=await o.holdExact();assert.ok(hold);
 refuseUnchanged(a,o,()=>o.commitGather(held));hold.cancel();refuseUnchanged(a,o,()=>o.commitGather(held));
 const cross=prepare(o,n.id),next=await resumeCheckpoint(a,a.save.saveExpedition(o.session));
 refuseUnchanged(a,next.owner,()=>next.owner.commitGather(cross));
 const closed=prepare(o,n.id);assert.ok(await o.leave());assert.equal(o.active(),false);
 refuseUnchanged(a,o,()=>o.commitGather(closed));refuseUnchanged(a,next.owner,()=>next.owner.commitGather(closed));
});
test('no raw session or arbitrary Node authorization; cloned selected node invalidates pending ticket',async()=>{
 const a=await graph(),{owner:o}=await nearWood(a),s=o.session,n=a.camp.reachNativeCombe(s);assert.ok(n);
 refuseUnchanged(a,o,()=>o.prepareGather(n)); // deliberately wrong runtime shape; public ID only
 refuseUnchanged(a,o,()=>o.prepareGather('not-real'));
 refuseUnchanged(a,o,()=>o.commitGather({}));
 const raw=a.save.saveExpedition(s);
 if(typeof a.camp.gatherNativeCombe==='function'){
  // Historical raw-session action must no longer grant a debit. Removal of the
  // raw entry is also acceptable; do not require old bypass-shaped signatures.
  no(a.camp.gatherNativeCombe(s,n.id));assert.equal(a.save.saveExpedition(s),raw);
 }
 const t=prepare(o,n.id),idx=s.massifCamp.nodes.indexOf(n);
 s.massifCamp.nodes[idx]={...n}; // intentional negative attack: same bytes, wrong object identity
 assert.equal(a.save.saveExpedition(s),raw);
 refuseUnchanged(a,o,()=>o.commitGather(t));assert.equal(n.left,s.massifCamp.nodes[idx].left);
 // Even a fresh selection on this untrusted replacement cannot mint authority.
 refuseUnchanged(a,o,()=>o.prepareGather(n.id));
 // This contaminated diagnostic owner is deliberately abandoned, never saved.
});
test('spoofed foot coordinate cannot authorize harvest on a live owner, even if reach alone sees a node',async()=>{
 const a=await graph(),{owner:o}=await nearWood(a),s=o.session,n=a.camp.reachNativeCombe(s);assert.ok(n);
 const ticket=prepare(o,n.id),original={...s.massif.trip.foot},seen=identity(s);
 // Negative attack only: mutate public view to another nearby standable foot;
 // the real native path was already walked. No forged pose is accepted or saved.
 const site=a.camp.nativeCampSite(s),candidate=[.01,-.01,.02,-.02].map(dx=>({x:original.x+dx,z:original.z})).find(q=>site.standable(q));
 assert.ok(candidate);s.massif.trip.foot=candidate;assert.equal(a.camp.reachNativeCombe(s),n);
 refuseUnchanged(a,o,()=>o.commitGather(ticket));refuseUnchanged(a,o,()=>o.prepareGather(n.id));
 for(const key of ['world','homeNodes','shoalNodes','combe'])assert.equal(identity(s)[key],seen[key]);
});
test('shared transaction: sealed pre-resume tired/cap controls, upgraded renewable wood and repousse',async()=>{
 const a=await graph();await nearWood(a);
 for(const [scenario,setup] of [['tired',w=>{w.player.stamina=3.99;}],['cap',w=>{w.bag.bois=1_000_000;}]]){
  const {owner:o}=await resumeCheckpoint(a,routeCheckpoint,setup),n=a.camp.reachNativeCombe(o.session);assert.ok(n);
  // Preview may reject immediately, or reserve a valid selection whose native
  // transaction refuses. In both cases the result is refusal and bytes unchanged.
  const before=a.save.saveExpedition(o.session),q=o.prepareGather(n.id),r=q.ok?o.commitGather(q.ticket):q;
  no(r);assert.equal(r.why,scenario==='tired'?'Reprends ton souffle.':'Le sac ne peut pas prendre cette récolte.');assert.equal(a.save.saveExpedition(o.session),before,scenario);
  if(q.ok)refuseUnchanged(a,o,()=>o.commitGather(q.ticket));
 }
 const {owner:o}=await resumeCheckpoint(a,routeCheckpoint,w=>{w.axe=true;w.atelier={...a.world.stock(w),bench2:true,lame:true,axe2:true,pic:true,pick2:true};});
 const w=o.session.cloches.world,n=a.camp.reachNativeCombe(o.session);assert.ok(n&&n.max===6&&n.left===6);
 const b=w.bag.bois,stamina=w.player.stamina,time=w.t;
 assert.ok(o.commitGather(prepare(o,n.id)).ok);assert.equal(n.left,2);assert.equal(w.bag.bois,b+4);assert.equal(w.player.stamina,stamina-7);
 assert.ok(o.commitGather(prepare(o,n.id)).ok);assert.equal(n.left,0);assert.equal(w.bag.bois,b+6);assert.equal(w.player.stamina,stamina-14);
 assert.equal(n.regrowAt,time+1800);assert.equal(w.t,time);
 const raw=a.save.saveExpedition(o.session),read=a.save.readNativeMassifCampSave(raw);assert.equal(read.kind,'composite');assert.equal(a.save.saveExpedition(read.session),raw);
 assert.equal(read.session.massifCamp.nodes.find(x=>x.id===n.id).regrowAt,n.regrowAt);
});
