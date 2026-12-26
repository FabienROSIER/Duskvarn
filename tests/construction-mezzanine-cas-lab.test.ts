import {test} from 'node:test';
import assert from 'node:assert/strict';
import * as g from '../src/world.ts';
import {worldPoint} from '../src/construction-mezzanine.ts';
import {legacyBuildingShore} from '../src/rive-ouvrages.ts';
import {campJ6,P42,stand} from './j6-codec-fixture.ts';
import {createJ6CasLab,type CasPorts} from '../src/construction-mezzanine-cas-lab.ts';
import {type AuthorityIntent,type AuthorityContext} from '../src/construction-mezzanine-authority.ts';
const intent:AuthorityIntent={action:'new',kind:'D',pose:P42,mode:'toe'};
const digest='1'.repeat(64); // synthetic registry receipt, NOT an actual Blender model proof
function fixture(){
 const s=campJ6();stand(s,worldPoint(P42,3.5,0));
 let ready=true,guard=true,generation=1,wrongDigest=false,registryHook:(()=>void)|undefined;const context=(w:g.State):AuthorityContext=>({revision:1,terrain:(x,z)=>{const y=g.constructionGround(w,x,z);return {y,dry:y>=.36};},options:()=>({obstacles:[],permitted:(x,z)=>{const q={x,z};return legacyBuildingShore(q)==='home'&&g.dist(q,w.chart.docks.home.land)>=4.4&&g.dist(q,w.shelter)>=4&&g.dist(q,w.ruins)>=3&&g.dist(q,w.rack)>=3&&!w.nodes.some(n=>n.max>=5&&(n.kind==='bois'||n.kind==='pierre')&&g.dist(n,q)<1.17);}}),guard:()=>guard});
 const ports:CasPorts<g.State>={
  read:(w,epoch)=>{const a=g.auditJ6NativeReadOnly(w);if(!a.ok||!a.stock||!a.legacy)return;return {bytes:g.serialize(w),facts:JSON.stringify({player:w.player,choice:w.choice,mission:w.visits,nav:w.nav,region:w.region,j2:w.j2}),authority:{epoch,serial:w.serial,stock:a.stock,legacy:a.legacy,player:{owner:'player',x:w.player.x,z:w.player.z,region:w.region,atSea:g.atSea(w),bench2:!!w.atelier?.bench2,occupation:null},references:w.j6?.references??[]},context:context(w)};},
  requirements:(_owner,ticket)=>ticket.preview.units.map(u=>({id:u.id,artifact:'synthetic-'+u.kind,sha256:digest})),
  registry:(_owner,requirements)=>{registryHook?.();return {generation,entries:ready?requirements.map(q=>({...q,sha256:wrongDigest?'2'.repeat(64):q.sha256,loaded:true})):[]};}
 };
 const cas=createJ6CasLab(ports);cas.bind(s);return {s,cas,setReady:(v:boolean)=>{ready=v;},setGuard:(v:boolean)=>{guard=v;},nextGeneration:()=>{generation++;},setWrongDigest:(v:boolean)=>{wrongDigest=v;},setRegistryHook:(f:()=>void)=>{registryHook=f;}};
}
test('CAS owner identity, opaque one-shot, actual P1a quote/commit candidate, native bytes stay unchanged',()=>{
 const {s,cas}=fixture(),before=g.serialize(s),actual=g.previewJ6NativeReadOnly(s,{kind:'D',pose:P42,mode:'toe'});assert.ok(actual.ok);
 const q=cas.preview(s,intent);assert.ok(q.ok);assert.deepEqual(q.quote.cost,actual.quote?.cost);assert.equal(q.quote.memberId,actual.quote?.memberId);assert.deepEqual(Object.keys(q.token),[]);assert.equal(cas.confirm(s,{}).ok,false);assert.equal(cas.confirm(structuredClone(s),q.token).ok,false);
 const c=cas.confirm(s,q.token);assert.ok(c.ok);assert.equal(c.candidate.serial,s.serial+1);assert.equal(c.candidate.stock.bag.bois,s.bag.bois-q.quote.cost.bois);assert.equal(c.candidate.references[0].members[0].kind,'D');assert.equal(cas.confirm(s,q.token).ok,false);assert.equal(g.serialize(s),before);
 // Success only returns a pure candidate: old State remains authoritative and may not be reused until bind.
 assert.equal(cas.preview(s,intent).ok,false);
});
test('explicit event A→B→A, cancelled preview, stale slot, fresh cloned owner reject old opaque token',()=>{
 const {s,cas}=fixture();const raw=g.serialize(s),q=cas.preview(s,intent);assert.ok(q.ok);s.bag.bois++;cas.invalidate(s);s.bag.bois--;cas.invalidate(s);assert.equal(g.serialize(s),raw);assert.equal(cas.confirm(s,q.token).ok,false);
 const r=cas.preview(s,intent);assert.ok(r.ok);cas.cancel(s);assert.equal(cas.confirm(s,r.token).ok,false);
 const b=cas.preview(s,intent);assert.ok(b.ok);const clone=structuredClone(s);cas.bind(clone);assert.equal(cas.confirm(s,b.token).ok,false);assert.equal(cas.confirm(clone,b.token).ok,false);cas.bind(s);assert.equal(cas.confirm(s,b.token).ok,false);
});
test('changed native snapshot without event, readiness missing/changed, rederived guard denies and consumes token',()=>{
 const {s,cas,setReady,setGuard,nextGeneration}=fixture();let q=cas.preview(s,intent);assert.ok(q.ok);s.bag.fibre++;assert.equal(cas.confirm(s,q.token).ok,false);s.bag.fibre--;
 setReady(false);assert.equal(cas.preview(s,intent).ok,false);setReady(true);q=cas.preview(s,intent);assert.ok(q.ok);nextGeneration();assert.equal(cas.confirm(s,q.token).ok,false);
 q=cas.preview(s,intent);assert.ok(q.ok);setGuard(false);assert.equal(cas.confirm(s,q.token).ok,false);setGuard(true);assert.equal(cas.confirm(s,q.token).ok,false);
});

test('manifest receipt mismatch and late reentrant input fail closed, exact owner is retired after candidate',()=>{
 const {s,cas,setWrongDigest,setRegistryHook}=fixture();setWrongDigest(true);assert.equal(cas.preview(s,intent).ok,false);setWrongDigest(false);
 let q=cas.preview(s,intent);assert.ok(q.ok);s.visits.ruins=!s.visits.ruins;assert.equal(cas.confirm(s,q.token).ok,false);s.visits.ruins=!s.visits.ruins;
 q=cas.preview(s,intent);assert.ok(q.ok);setRegistryHook(()=>{cas.invalidate(s);});assert.equal(cas.confirm(s,q.token).ok,false);
 setRegistryHook(()=>{});q=cas.preview(s,intent);assert.ok(q.ok);let calls=0;setRegistryHook(()=>{if(++calls===2)s.bag.fibre++;});
 assert.equal(cas.confirm(s,q.token).ok,false);s.bag.fibre--;setRegistryHook(()=>{});
 q=cas.preview(s,intent);assert.ok(q.ok);assert.ok(cas.confirm(s,q.token).ok);assert.equal(cas.bind(s),false);
});
