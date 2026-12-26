import assert from 'node:assert/strict';
import {createHash} from 'node:crypto';
import {readFileSync} from 'node:fs';
import * as W from '../../../src/world.ts';
import {readClochesSession,saveClochesSession} from '../../../src/cloches-session.ts';

const sha=s=>createHash('sha256').update(s).digest('hex');
const snapshot=s=>W.serialize(s);
const log=(scenario,data)=>console.log(JSON.stringify({scenario,...data}));
const discover=(s,p)=>{Object.assign(s.player,{x:p.x,z:p.z});W.discover(s);};
const roundtrip=s=>{const raw=snapshot(s),restored=W.restore(raw);assert.ok(restored,'native readable fixture');assert.equal(snapshot(restored),raw);return sha(raw);};
const all=s=>[...s.nodes,...s.shoal.nodes];
const nodesView=s=>all(s).map(n=>[n.id,n.left,n.regrowAt??null]);
const untouched=(before,s,target)=>assert.deepEqual(nodesView(s).filter(([id])=>id!==target.id),before.filter(([id])=>id!==target.id));
function upgrades(s,mode){
 if(mode==='bare')return;
 s.axe=true;
 s.atelier={...W.stock(s),pic:true,...(mode==='II'?{bench2:true,lame:true,axe2:true,pick2:true}:{})};
}
function shoal(seed){
 const s=W.newWorld(seed);s.t=1100;s.dawn=s.axe=s.visits.ruins=s.shoalVisited=true;s.region='shoal';
 s.nav={version:1,mode:'moored',dock:'shoal'};return s;
}
const delay=n=>n.kind==='fibre'||n.kind==='baies'?900:n.max<5||n.id.includes('basalte')||Number(n.id.split('-').at(-1))%3===0?0:n.kind==='bois'?1800:2700;
// All four resource categories, valid generated nodes and full arrays (unlike historical oracle).
for(const kind of ['bois','pierre','fibre','baies'])for(const progression of ['bare','I','II'])for(const scenario of ['ordinary','last','tired','full','cap-edge']){
 const s=W.newWorld(42),n=s.nodes.find(n=>n.kind===kind&&n.max>=3);
 assert.ok(n);discover(s,n);assert.equal(W.reach(s),n);upgrades(s,progression);
 if(scenario==='last')n.left=1;
 const cost=kind==='bois'&&s.axe?7:4;
 if(scenario==='tired')s.player.stamina=cost-.01;
 if(scenario==='full')s.bag[kind]=1_000_000;
 const power=kind==='bois'&&s.axe||kind==='pierre'&&s.atelier?.pic;
 const expected=Math.min(n.left,power?(delay(n)>0&&progression==='II'?4:3):1);
 if(scenario==='cap-edge')s.bag[kind]=1_000_000-expected;
 const before=snapshot(s),nodes=nodesView(s),bag={...s.bag},stamina=s.player.stamina,left=n.left;
 const result=W.gather(s),after=snapshot(s);
 if(scenario==='tired'||scenario==='full'){
  assert.equal(result.ok,false);assert.equal(after,before);
 }else{
  assert.ok(result.ok);assert.equal(n.left,left-expected);assert.equal(s.player.stamina,stamina-cost);
  assert.deepEqual(s.bag,{...bag,[kind]:bag[kind]+expected});untouched(nodes,s,n);
  assert.equal(n.regrowAt,n.left===0&&delay(n)?s.t+delay(n):undefined);
 }
 assert.equal(s.region,'home');assert.equal(s.nav.mode,'moored');
 log('generated-'+scenario,{kind,progression,seed:s.seed,node:n.id,before:sha(before),after:roundtrip(s),result,left:n.left,regrow:n.regrowAt??null});
}
// Finite deposits/branches and renewable trees/boulders with upgraded tool.
for(const kind of ['bois','pierre'])for(const renewable of [false,true]){
 const s=W.newWorld(42),n=s.nodes.find(n=>n.kind===kind&&n.max>=5&&Boolean(delay(n))===renewable);
 assert.ok(n);discover(s,n);assert.equal(W.reach(s),n);upgrades(s,'II');n.left=2;
 const before=snapshot(s),result=W.gather(s);assert.ok(result.ok);assert.equal(s.bag[kind],2);assert.equal(n.left,0);
 assert.equal(n.regrowAt,renewable?s.t+delay(n):undefined);
 log('finite-renewable',{kind,renewable,node:n.id,before:sha(before),after:roundtrip(s),result,regrow:n.regrowAt??null});
}
// Upgrade distinction is observed on full native trees/deposits, not only the last two units.
for(const kind of ['bois','pierre'])for(const renewable of [false,true]){
 const s=W.newWorld(42),n=s.nodes.find(n=>n.kind===kind&&n.max>=5&&Boolean(delay(n))===renewable);
 assert.ok(n);discover(s,n);assert.equal(W.reach(s),n);upgrades(s,'II');
 const before=snapshot(s),left=n.left,result=W.gather(s);assert.ok(result.ok);
 assert.equal(s.bag[kind],renewable?4:3);assert.equal(n.left,left-(renewable?4:3));
 log('upgrade-finite-renewable',{kind,renewable,node:n.id,before:sha(before),after:roundtrip(s),result});
}
// Timer persists through a real legacy restore, then ordinary step regrows exactly that resource.
{
 const s=W.newWorld(42),n=s.nodes.find(n=>n.kind==='fibre'&&n.max>=3);assert.ok(n);
 discover(s,n);assert.equal(W.reach(s),n);n.left=1;assert.ok(W.gather(s).ok);
 const due=n.regrowAt;assert.equal(due,s.t+900);const before=snapshot(s),resumed=W.restore(before);assert.ok(resumed);
 const node=resumed.nodes.find(x=>x.id===n.id);assert.ok(node);assert.equal(node.regrowAt,due);
 discover(resumed,resumed.shelter);assert.ok(W.dist(resumed.player,node)>2);
 // Declared elapsed-clock fixture, then actual ordinary step runs regrowth.
 resumed.t=due-.01;W.step(resumed,.02,{x:0,z:0});assert.equal(node.left,node.max);assert.equal(node.regrowAt,undefined);
 log('regrowth-step',{node:n.id,before:sha(before),after:roundtrip(resumed),due});
}
// Goulet reserve is recognized by actual identity, never renewable nor boostable by Pic II.
{
 const s=shoal(233),n=s.shoal.reserve;upgrades(s,'II');discover(s,n);assert.equal(W.reach(s),n);
 const before=snapshot(s),nodes=nodesView(s);let left=n.left;assert.ok(left>=3);
 const result=W.gather(s);assert.ok(result.ok);assert.equal(n.left,left-3);assert.equal(s.bag.pierre,3);untouched(nodes,s,n);
 n.left=1;assert.ok(W.gather(s).ok);assert.equal(n.left,0);assert.equal(n.regrowAt,undefined);
 log('shoal-reserve',{node:n.id,before:sha(before),after:roundtrip(s),result});
}
// Ordinary source ownership: nearest live node in active region only; detached node untouched.
{
 const s=shoal(233),n=s.shoal.reserve;assert.ok(n);discover(s,n);assert.equal(W.reach(s),n);
 const detached={...n},before=snapshot(s),nodes=nodesView(s);const result=W.gather(s);assert.ok(result.ok);
 assert.equal(detached.left,n.left+1);untouched(nodes,s,n);
 log('shoal-source',{node:n.id,before:sha(before),after:roundtrip(s),result});
}
{
 const s=W.newWorld(42),n=s.nodes.find(n=>n.kind==='fibre'&&n.max>=3);assert.ok(n);discover(s,n);
 const old={...n},before=snapshot(s);const result=W.gather(s);assert.ok(result.ok);assert.equal(n.left,old.left-1);
 assert.equal(old.left,old.max);log('native-reference',{node:n.id,before:sha(before),after:roundtrip(s),result});
}
// Exact practical reach boundary searched on unchanged generated terrain, without removing nodes.
{
 const s=W.newWorld(42);let found;
 outer:for(const n of s.nodes.filter(n=>n.left>0))for(const a of [0,Math.PI/2,Math.PI,3*Math.PI/2]){
  const p=r=>({x:n.x+r*Math.cos(a),z:n.z+r*Math.sin(a)});
  const inside=p(2.6499),outside=p(2.6501);
  if([inside,outside].some(q=>W.constructionGround(s,q.x,q.z)<.36))continue;
  discover(s,inside);if(W.reach(s)!==n)continue;
  discover(s,outside);if(W.reach(s))continue;found={n,inside,outside};break outer;
 }
 assert.ok(found,'measured native range fixture');const {n,inside,outside}=found;
 discover(s,outside);const before=snapshot(s),denied=W.gather(s);assert.equal(denied.ok,false);assert.equal(snapshot(s),before);
 discover(s,inside);assert.equal(W.reach(s),n);const result=W.gather(s);assert.ok(result.ok);
 log('reach-boundary',{node:n.id,inside,outside,denied,result,after:roundtrip(s)});
}
{
 const s=shoal(233);discover(s,s.chart.docks.shoal.land);const depart=W.act(s);
 assert.ok(depart!=='voile'&&depart.ok);assert.ok(W.atSea(s));assert.equal(W.reach(s),undefined);
 const before=snapshot(s),result=W.gather(s);assert.deepEqual(result,{ok:false,why:'Il faut être à terre pour récolter.'});assert.equal(snapshot(s),before);
 log('at-sea',{before:sha(before),after:roundtrip(s),result});
}
// Same bytes after denied harvest still revoke a prepared local-supply ticket, not just raw comparison.
function supplyCamp(seed,actor,bench,crate){
 const s=W.newWorld(seed);discover(s,actor);s.axe=true;s.bag={bois:100,pierre:100,fibre:100,baies:30};
 assert.ok(W.place(s,'etabli',bench,0).ok);assert.ok(W.place(s,'casier',crate,0).ok);
 for(let i=0;i<3;i++)assert.ok(W.transferCrate(s,'pose-2','bois','deposit').ok);
 s.bag={bois:1,pierre:4,fibre:0,baies:3};return s;
}
{
 const s=supplyCamp(118,{x:-9,z:19.8},{x:-9,z:17},{x:-7,z:18});assert.equal(W.reach(s),undefined);
 const q=W.previewLocalSupply(s,'planche','pose-1','pose-2');assert.ok(q.plan,q.why);
 const before=snapshot(s),result=W.gather(s);assert.equal(result.ok,false);assert.equal(snapshot(s),before);
 const stale=W.commitLocalSupply(s,q.plan);assert.equal(stale.ok,false);assert.equal(snapshot(s),before);assert.match(stale.why,/camp ou le carnet a changé/);
 const fresh=W.previewLocalSupply(s,'planche','pose-1','pose-2');assert.ok(fresh.plan);assert.ok(W.commitLocalSupply(s,fresh.plan).ok);
 log('local-supply-denial-epoch',{before:sha(before),after:roundtrip(s),result,stale});
}
{
 const p={x:6.575574198700487,z:24.766989616481588},s=supplyCamp(42,p,{x:p.x,z:p.z-2.4},{x:p.x+2,z:p.z-1.2});
 const n=W.reach(s);assert.ok(n&&n.id==='start-5'&&n.kind==='fibre');
 const q=W.previewLocalSupply(s,'planche','pose-1','pose-2');assert.ok(q.plan,q.why);
 const before=snapshot(s),old={left:n.left,stamina:s.player.stamina,fibre:s.bag.fibre,regrow:n.regrowAt};
 const result=W.gather(s);assert.ok(result.ok);const harvested=snapshot(s);
 // Diagnostic ABA: reset ONLY the changed fixture fields, not a game action or a save operation.
 n.left=old.left;s.player.stamina=old.stamina;s.bag.fibre=old.fibre;if(old.regrow===undefined)delete n.regrowAt;else n.regrowAt=old.regrow;
 assert.equal(snapshot(s),before);const stale=W.commitLocalSupply(s,q.plan);assert.equal(stale.ok,false);assert.match(stale.why,/camp ou le carnet a changé/);assert.equal(snapshot(s),before);
 const fresh=W.previewLocalSupply(s,'planche','pose-1','pose-2');assert.ok(fresh.plan);assert.ok(W.commitLocalSupply(s,fresh.plan).ok);
 log('local-supply-success-epoch',{before:sha(before),harvested:sha(harvested),after:roundtrip(s),result,stale});
}
for(const file of ['carnet-0.1.8.json','bac-halte-233.v5.json','fours-ancien-dans-four.v7.json','cloches-retour-neutre.v8.json','fours-abri-neutre.v9.json']){
 const raw=readFileSync(new URL('../../../tests/fixtures/'+file,import.meta.url),'utf8').trim();
 const session=readClochesSession(raw);assert.ok(session);assert.equal(saveClochesSession(session),raw);
 log('legacy-exact',{file,sha:sha(raw)});
}
