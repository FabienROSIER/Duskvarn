import {chooseAndInstallSailFixture} from './sail-install-fixture.ts';
import {test} from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import * as W from '../src/world.ts';
import {campJ6,P42,stand,addFixtureJ6} from './j6-codec-fixture.ts';
import {worldPoint} from '../src/construction-mezzanine.ts';
import {worldPoint as j2Point} from '../src/construction-elevation.ts';
import {supportWoodCharge,type AuthorityIntent} from '../src/construction-mezzanine-authority.ts';
import {readClochesSession,saveClochesSession,futureClochesSession} from '../src/cloches-session.ts';
const LIVE={j6LiveLabCodec:true} as const,CAP='construction-mezzanine.v2';
const P233={x:-1,z:-10,a:Math.PI/2};
const price={D:[5,4,2,1],L:[4,4,2,1],B:[5,4,3,1],H:[6,6,4,1]} as const;
const stances={D:[3.5,0],L:[-3.3,-6.42],B:[-3,-1.82],H:[1.6,0]} as const;
type Kind=keyof typeof stances;
function prepare(seed:number){const s=campJ6(seed);for(let i=0;i<4;i++)assert.ok(W.assemble(s,'planche').ok);return s;}
function funds(s:W.State){const a=W.stock(s);return {bois:s.bag.bois,pierre:s.bag.pierre,planche:a.planche,corde:a.corde};}
function checkRaw(s:W.State){const raw=W.serialize(s);const back=W.restore(raw,LIVE);assert.ok(back);assert.equal(W.serialize(back),raw);assert.equal(W.futureCarnet(raw),true);assert.equal(W.restore(raw),null);assert.equal(W.futureCarnet(raw,{j6LabCodec:true}),true);assert.equal(W.restore(raw,{j6LabCodec:true}),null);assert.equal(W.futureCarnet(raw,LIVE),false);assert.equal(futureClochesSession(raw),true);assert.equal(readClochesSession(raw),null);assert.equal(saveClochesSession(readClochesSession(raw,LIVE)!),raw);return raw;}
function quote(s:W.State,i:AuthorityIntent){const raw=W.serialize(s),q=W.previewJ6LiveLab(s,i);assert.ok(q.ok,q.why);assert.equal(W.serialize(s),raw);return q.ticket;}
for(const [seed,p] of [[42,P42],[233,P233]] as const)test('native paid D/L/B/H, actual stock, serial, exact v2 and reverse refunds seed '+seed,()=>{
 const s=prepare(seed),initial=funds(s),bag=s.bag,atelier=s.atelier,serial=s.serial;const ids=new Map<Kind,string>();let refId='';
 for(const kind of ['D','L','B','H'] as const){
  stand(s,worldPoint(p,stances[kind][0],stances[kind][1]));const before=funds(s),n=s.serial,raw=W.serialize(s);
  const intent:AuthorityIntent=kind==='D'?{action:'new',kind,pose:p,mode:'toe'}:{action:'add',refId,kind,...(kind==='L'?{perimeter:'left' as const}:{})};
  const t=quote(s,intent),unit=t.preview.units.find(u=>u.id===t.memberId)!;assert.ok(unit);const charge=supportWoodCharge(unit.stacks.map(x=>({family:x.value.request.family,length:x.value.length})));assert.ok(charge.ok);
  const [bois,pierre,planche,corde]=price[kind];assert.deepEqual(t.cost,{bois:bois+charge.wood,pierre,planche,corde});
  assert.equal(W.commitJ6LiveLab(s,{...t}).ok,false);assert.equal(W.serialize(s),raw);
  const r=W.commitJ6LiveLab(s,t);assert.ok(r.ok,r.why);assert.equal(s.serial,n+1);refId=t.refId;ids.set(kind,t.memberId);assert.equal(r.receipt?.direction,'debit');assert.deepEqual(r.receipt?.cost,t.cost);assert.equal(s.j6?.version,2);assert.ok(Object.isFrozen(s.j6));assert.equal(s.bag,bag);assert.equal(s.atelier,atelier);
  assert.deepEqual(funds(s),Object.fromEntries(Object.entries(before).map(([k,v])=>[k,v-t.cost[k as keyof typeof before]])));
  const paid=checkRaw(s);assert.equal(W.commitJ6LiveLab(s,t).ok,false);assert.equal(W.serialize(s),paid);
 }
 assert.equal(s.j6?.references[0]?.members.length,4);const complete=W.serialize(s);
 assert.equal(W.previewJ6LiveLab(s,{action:'remove',memberId:ids.get('D')!}).ok,false);assert.equal(W.serialize(s),complete);
 for(const kind of ['H','B','L','D'] as const){
  stand(s,worldPoint(p,stances[kind][0],stances[kind][1]));const before=funds(s),t=quote(s,{action:'remove',memberId:ids.get(kind)!}),r=W.commitJ6LiveLab(s,t);assert.ok(r.ok,r.why);assert.equal(t.direction,'refund');assert.deepEqual(funds(s),Object.fromEntries(Object.entries(before).map(([k,v])=>[k,v+t.cost[k as keyof typeof before]])));if(kind!=='D')checkRaw(s);
 }
 assert.deepEqual(funds(s),initial);assert.equal(s.serial,serial+4);assert.equal(s.j6,undefined);assert.equal(W.futureCarnet(W.serialize(s)),false);
});
test('native J6 stale exact epoch, foreign owner, duplicate and v1 protected',()=>{
 const s=prepare(42);stand(s,worldPoint(P42,...stances.D));const i={action:'new',kind:'D',pose:P42,mode:'toe'} as const;
 const one=quote(s,i),two=quote(s,i),before=W.serialize(s);assert.equal(W.commitJ6LiveLab(s,one).ok,false);assert.equal(W.commitJ6LiveLab(structuredClone(s),two).ok,false);assert.equal(W.serialize(s),before);
 W.step(s,0,{x:0,z:0});assert.equal(W.serialize(s),before);assert.equal(W.commitJ6LiveLab(s,two).ok,false);assert.equal(W.serialize(s),before);
 const fresh=quote(s,i);assert.ok(W.commitJ6LiveLab(s,fresh).ok);const raw=checkRaw(s),j=JSON.parse(raw);
 for(const patch of [(x:any)=>x.requires.push(CAP),(x:any)=>x.requires.push(W.CONSTRUCTION_MEZZANINE_CAPABILITY),(x:any)=>delete x.requires,(x:any)=>x.j6.version=1,(x:any)=>x.j6.references[0].members[0].paid.bois--]){let x=structuredClone(j);patch(x);assert.equal(W.restore(JSON.stringify(x),LIVE),null);}
 const old=campJ6();addFixtureJ6(old,'D');const oldRaw=W.serialize(old);assert.equal(W.previewJ6LiveLab(old,i).ok,false);assert.equal(W.serialize(old),oldRaw);assert.equal(W.restore(oldRaw,LIVE),null);assert.equal(W.serialize(W.restore(oldRaw,{j6LabCodec:true})!),oldRaw);
});

test('native J6 refuses a non-writable payment slot before mutation, cancel cannot replay',()=>{
 const s=prepare(42);stand(s,worldPoint(P42,...stances.D));const i={action:'new',kind:'D',pose:P42,mode:'toe'} as const;
 let t=quote(s,i);W.cancelJ6LiveLab(s,t);const before=W.serialize(s);assert.equal(W.commitJ6LiveLab(s,t).ok,false);assert.equal(W.serialize(s),before);
 t=quote(s,i);Object.defineProperty(s.bag,'pierre',{writable:false});assert.equal(W.commitJ6LiveLab(s,t).ok,false);assert.equal(W.serialize(s),before);assert.equal(s.j6,undefined);
 Object.defineProperty(s.bag,'pierre',{writable:true});t=quote(s,i);assert.ok(W.commitJ6LiveLab(s,t).ok);checkRaw(s);
});
for(const [version,file] of [[7,'fours-ancien-dans-four.v7.json'],[8,'cloches-retour-neutre.v8.json'],[9,'fours-abri-neutre.v9.json']] as const)test('actual paid J6 v2 in old wrapper '+version+' keeps native annex and opt-in',()=>{
 const old=readFileSync(new URL('./fixtures/'+file,import.meta.url),'utf8'),session=readClochesSession(old)!;
 const s=campJ6(session.world.seed,session.world.buildings,session.world.serial);stand(s,worldPoint(P42,...stances.D));const t=quote(s,{action:'new',kind:'D',pose:P42,mode:'toe'});assert.ok(W.commitJ6LiveLab(s,t).ok);
 Object.assign(session.world,{buildings:s.buildings,atelier:s.atelier,bag:s.bag,serial:s.serial,j6:s.j6});
 const raw=saveClochesSession(session),j=JSON.parse(raw);assert.equal(j.version,version);assert.equal(j.requires.at(-1),CAP);assert.deepEqual({...j.cloches,prior:JSON.parse(old).cloches.prior},JSON.parse(old).cloches);
 assert.equal(futureClochesSession(raw),true);assert.equal(futureClochesSession(raw,{j6LabCodec:true}),true);assert.equal(readClochesSession(raw),null);assert.equal(readClochesSession(raw,{j6LabCodec:true}),null);assert.equal(futureClochesSession(raw,LIVE),false);assert.equal(saveClochesSession(readClochesSession(raw,LIVE)!),raw);
});
test('native J6 v2 paid D coexists with paid window II and exact capability order',()=>{
 const s=prepare(42),p={x:s.spawn.x,z:s.spawn.z+2.2};stand(s,s.spawn);let bench=false;
 for(const dx of [-2.8,-2.4,2.4,2.8]){if(bench)break;for(const dz of [-1,-.5,.5,1]){const q={x:p.x+dx,z:p.z+dz};if(W.dist(q,p)>3.5||W.dist(q,s.player)>3.5)continue;if(W.canPlace(s,'etabli',q,0).ok){assert.ok(W.place(s,'etabli',q,0).ok);bench=true;break;}}}
 assert.ok(bench);const localBench=s.buildings.at(-1)!;assert.equal(localBench.kind,'etabli');assert.equal(localBench.benchBasic,true);assert.equal(W.benchPhysicalII(s,localBench),false);assert.ok(W.place(s,'fenetre',p,0).ok);const w=s.buildings.at(-1)!;assert.ok(W.manage(s,w.id,'upgrade-window').ok);assert.ok(W.manage(s,w.id,'close-window').ok);assert.equal(w.windowShutters,'closed');
 stand(s,worldPoint(P42,...stances.D));const t=quote(s,{action:'new',kind:'D',pose:P42,mode:'toe'});assert.ok(W.commitJ6LiveLab(s,t).ok);
 const raw=checkRaw(s),j=JSON.parse(raw);assert.deepEqual(j.requires,[W.CONSTRUCTION_WINDOW_CAPABILITY,W.CONSTRUCTION_WINDOW_SHUTTERS_CAPABILITY,CAP,W.WORKBENCH_LOCAL_CAPABILITY]);const restored=W.restore(raw,LIVE)!;assert.equal(restored.buildings.find(b=>b.id===w.id)?.windowShutters,'closed');const loadedBench=restored.buildings.find(b=>b.id===localBench.id)!;assert.equal(loadedBench.benchBasic,true);assert.equal(W.benchPhysicalII(restored,loadedBench),false);assert.deepEqual(restored.j6,s.j6);
 const mutated=structuredClone(j);mutated.requires.reverse();assert.equal(W.restore(JSON.stringify(mutated),LIVE),null);
});
test('native J6 v2 is paid part 100, historical free sail 101 stays authentic',()=>{
 const s=prepare(42),p={x:-18.5,z:7.5,a:0};stand(s,j2Point(p,0,-2.65));assert.ok(W.placeJ2Kit(s,p).ok);const id=s.j2!.kits[0]!.id;assert.ok(W.attachJ2Ramp(s,id).ok);stand(s,j2Point(p,1.35,.75));assert.ok(W.attachJ3Extension(s,id).ok);
 s.bag={bois:1000,pierre:1000,fibre:100,baies:0};outer:for(let x=-40;x<=40;x+=2.5)for(let z=-40;z<=40;z+=2.5){if(s.buildings.length===96)break outer;const q={x,z};if(W.constructionGround(s,x,z)<.5||W.dist(q,p)<7||W.dist(q,P42)<8||W.dist(q,s.rack)<5||W.dist(q,s.shelter)<5)continue;stand(s,q);W.place(s,'feu',q,0);}assert.equal(s.buildings.length,96);
 stand(s,worldPoint(P42,...stances.D));const t=quote(s,{action:'new',kind:'D',pose:P42,mode:'toe'});assert.ok(W.commitJ6LiveLab(s,t).ok);checkRaw(s);
 assert.equal(W.previewJ6LiveLab(s,{action:'add',refId:t.refId,kind:'L',perimeter:'left'}).ok,false);
 stand(s,s.rack);const b={...s.bag};assert.ok(chooseAndInstallSailFixture(s).ok);assert.deepEqual(s.bag,b);const raw=checkRaw(s),j=JSON.parse(raw);j.buildings.at(-1).roofPaid=true;assert.equal(W.restore(JSON.stringify(j),LIVE),null);
});
