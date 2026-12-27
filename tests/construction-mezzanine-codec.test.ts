import {chooseAndInstallSailFixture} from './sail-install-fixture.ts';
import {test} from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import * as g from '../src/world.ts';
import {futureClochesSession,readClochesSession,saveClochesSession} from '../src/cloches-session.ts';
import {readCarnet,saveKey} from '../src/carnets-accueil.ts';
import {worldPoint} from '../src/construction-mezzanine.ts';
import {worldPoint as j2Point} from '../src/construction-elevation.ts';
import {addFixtureJ6,campJ6,P42,stand} from './j6-codec-fixture.ts';
const CAP='construction-mezzanine.v1',LAB={j6LabCodec:true} as const;
function invalid(raw:string,mutate:(j:any)=>void){const j=JSON.parse(raw);mutate(j);assert.equal(g.restore(JSON.stringify(j),LAB),null);}
function fresh(){const s=campJ6();addFixtureJ6(s,'D');return s;}
test('v6 J6 D/L optional native record only, LAB opt-in exact roundtrip, default future and no runtime resume',()=>{
 const s=fresh();addFixtureJ6(s,'L');const raw=g.serialize(s),j=JSON.parse(raw);assert.equal(g.CONSTRUCTION_MEZZANINE_CAPABILITY,CAP);assert.equal(j.version,6);assert.equal(j.baseVersion,1);assert.deepEqual(j.requires,[CAP]);assert.deepEqual(j.j6,s.j6);assert.equal(g.futureCarnet(raw),true);assert.equal(g.restore(raw),null);assert.equal(g.futureCarnet(raw,LAB),false);const r=g.restore(raw,LAB);assert.ok(r);assert.equal(g.serialize(r),raw);assert.deepEqual(r.j6,s.j6);assert.equal(readClochesSession(raw),null);assert.equal(saveClochesSession(readClochesSession(raw,LAB)!),raw);
});
test('v6 ordinary and v7/8/9 archived fixtures byte-exact without J6 in default and LAB readers',()=>{
 const s=campJ6(),old=g.serialize(s);assert.equal(JSON.parse(old).version,6);assert.ok(!JSON.parse(old).j6);assert.equal(g.serialize(g.restore(old)!),old);assert.equal(g.serialize(g.restore(old,LAB)!),old);
 for(const file of ['fours-ancien-dans-four.v7.json','cloches-retour-neutre.v8.json','fours-abri-neutre.v9.json']){const raw=readFileSync(new URL('./fixtures/'+file,import.meta.url),'utf8');assert.equal(saveClochesSession(readClochesSession(raw)!),raw);assert.equal(saveClochesSession(readClochesSession(raw,LAB)!),raw);}
});
for(const [version,file] of [[7,'fours-ancien-dans-four.v7.json'],[8,'cloches-retour-neutre.v8.json'],[9,'fours-abri-neutre.v9.json']] as const)test('J6 wrapped native record v'+version+' default future, explicit codec exact annexes',()=>{
 const old=readFileSync(new URL('./fixtures/'+file,import.meta.url),'utf8'),session=readClochesSession(old)!;const camp=campJ6(session.world.seed,session.world.buildings,session.world.serial);addFixtureJ6(camp);Object.assign(session.world,{buildings:camp.buildings,atelier:camp.atelier,bag:camp.bag,serial:camp.serial,j6:camp.j6});
 const raw=saveClochesSession(session),j=JSON.parse(raw);assert.equal(j.version,version);assert.equal(j.cloches.prior,6);assert.equal(j.requires.at(-1),CAP);assert.deepEqual({...j.cloches,prior:JSON.parse(old).cloches.prior},JSON.parse(old).cloches);assert.equal(futureClochesSession(raw),true);assert.equal(readClochesSession(raw),null);assert.equal(futureClochesSession(raw,LAB),false);const restored=readClochesSession(raw,LAB);assert.ok(restored);assert.equal(saveClochesSession(restored),raw);
 for(const requires of [j.requires.filter((v:string)=>v!==CAP),[...j.requires,CAP],[CAP,...j.requires.filter((v:string)=>v!==CAP)]])assert.equal(readClochesSession(JSON.stringify({...j,requires}),LAB),null);
});
test('J6 forged payload, orphan, duplicates/unknown/order/stock/id/serial/support/geometry/dependency and no high member',()=>{
 const s=fresh();addFixtureJ6(s,'L');const raw=g.serialize(s);for(const fn of [
  (j:any)=>delete j.requires,(j:any)=>delete j.j6,(j:any)=>j.requires.push(CAP),(j:any)=>j.requires.push('construction-future.v9'),(j:any)=>j.j6=null,(j:any)=>j.j6.references=[],(j:any)=>j.j6.version=2,(j:any)=>j.j6.extra=1,
  (j:any)=>j.j6.references[0].reference.datum+=.01,(j:any)=>j.j6.references[0].reference.mode='auto',(j:any)=>j.j6.references[0].reference.pose.x+=100,(j:any)=>j.j6.references[0].reference.pose.a=101,(j:any)=>j.j6.references[0].reference.id='j6-1',(j:any)=>j.j6.references[0].owner='other',(j:any)=>j.j6.references[0].perimeter=null,
  (j:any)=>j.j6.references[0].members.push(j.j6.references[0].members[0]),(j:any)=>j.j6.references[0].members[0].id=j.buildings[0].id,(j:any)=>j.j6.references[0].members[0].id='pose-99999',(j:any)=>j.serial-=1,(j:any)=>j.serial+=.5,(j:any)=>j.j6.references[0].members[0].paid.bois-=1,(j:any)=>j.j6.references[0].members[0].priceRevision=2,(j:any)=>j.j6.references[0].members[0].supports[0].length+=.05,(j:any)=>j.j6.references[0].members[0].supports[0].family='P18',(j:any)=>j.j6.references[0].members[0].kind='B',(j:any)=>j.j6.references[0].members[0].kind='H',(j:any)=>j.j6.on={surfaceId:'deck'},(j:any)=>j.atelier.planche=100,(j:any)=>j.bag.bois=-1
 ])invalid(raw,fn);
 const unmarked=JSON.parse(raw);delete unmarked.requires;assert.equal(g.futureCarnet(JSON.stringify(unmarked)),true);assert.equal(g.restore(JSON.stringify(unmarked),LAB),null);
 const player=JSON.parse(raw);Object.assign(player.player,worldPoint(P42,1.5,1.2));assert.equal(g.restore(JSON.stringify(player),LAB),null);
});
test('J6 with actual historical J2/J3 and paid cap100 plus authentic native free-sail101; forged last witness fails',()=>{
 const s=campJ6(),p={x:-18.5,z:7.5,a:0};stand(s,j2Point(p,0,-2.65));assert.ok(g.placeJ2Kit(s,p).ok);const id=s.j2!.kits[0].id;assert.ok(g.attachJ2Ramp(s,id).ok);stand(s,j2Point(p,1.35,.75));assert.ok(g.attachJ3Extension(s,id).ok);
 s.bag={bois:1000,pierre:1000,fibre:100,baies:0};outer:for(let x=-40;x<=40;x+=2.5)for(let z=-40;z<=40;z+=2.5){if(s.buildings.length===96)break outer;const q={x,z};if(g.constructionGround(s,x,z)<.5||g.dist(q,p)<7||g.dist(q,P42)<8||g.dist(q,s.rack)<5||g.dist(q,s.shelter)<5)continue;stand(s,q);g.place(s,'feu',q,0);}assert.equal(s.buildings.length,96);addFixtureJ6(s,'D');let raw=g.serialize(s);assert.deepEqual(JSON.parse(raw).requires,[g.CONSTRUCTION_J2_CAPABILITY,g.CONSTRUCTION_J3_CAPABILITY,CAP]);assert.equal(g.serialize(g.restore(raw,LAB)!),raw);
 stand(s,s.rack);const b={...s.bag};assert.ok(chooseAndInstallSailFixture(s).ok);assert.deepEqual(s.bag,b);raw=g.serialize(s);assert.equal(g.serialize(g.restore(raw,LAB)!),raw);for(const fn of [(j:any)=>j.buildings.at(-1).roofPaid=true,(j:any)=>j.buildings.at(-1).x+=.001,(j:any)=>j.serial++,(j:any)=>j.choice='treuil',(j:any)=>j.j6.references[0].members[0].id=j.j2.kits[0].extension.id])invalid(raw,fn);
});
test('default title reader refuses J6 in either slot and never rotates valid old copy (v6 and wrapped)',()=>{
 const s=fresh(),raw=g.serialize(s),old=g.serialize(campJ6()),key=saveKey('1');for(const [one,two] of [[raw,old],[old,raw]]){const bytes=new Map([[key,one],[key+'-backup',two]]);let writes=0;Object.defineProperty(globalThis,'localStorage',{configurable:true,value:{getItem:(k:string)=>bytes.get(k)??null,setItem:()=>{writes++;}}});try{for(const withCloches of [false,true]){const r=readCarnet('1',withCloches);assert.equal(r.future,true);assert.equal(r.state,null);assert.equal(r.canRotate(old),false);assert.equal(r.bytes.raw,one);assert.equal(r.bytes.backup,two);}assert.equal(writes,0);}finally{Reflect.deleteProperty(globalThis,'localStorage');}}
});

test('actual independent refs ordered, global overlap and malformed record fail closed; invalid serializer cannot drop J6',()=>{
 const s=fresh();addFixtureJ6(s,'L',P42,true);const raw=g.serialize(s);assert.equal(s.j6?.references.length,2);assert.equal(g.serialize(g.restore(raw,LAB)!),raw);invalid(raw,j=>j.j6.references.reverse());invalid(raw,j=>{const r=structuredClone(j.j6.references[0]);r.reference.id='j6-'+(j.serial+1);r.members[0].id='pose-'+(++j.serial);j.j6.references.push(r);});
 const bad=structuredClone(s);bad.j6!.references[0].members[0].supports[0].length+=.05;assert.throws(()=>g.serialize(bad),/J6 LAB incohérente/);const empty=structuredClone(s);empty.j6!.references=[];assert.throws(()=>g.serialize(empty),/J6 LAB incohérente/);
});
test('default title raw/backup alternation protects wrapped J6 v7–9 and even unmarked payload from LAB activation',()=>{
 for(const file of ['fours-ancien-dans-four.v7.json','cloches-retour-neutre.v8.json','fours-abri-neutre.v9.json']){const old=readFileSync(new URL('./fixtures/'+file,import.meta.url),'utf8'),session=readClochesSession(old)!;const s=campJ6(session.world.seed,session.world.buildings,session.world.serial);addFixtureJ6(s);Object.assign(session.world,{buildings:s.buildings,atelier:s.atelier,bag:s.bag,serial:s.serial,j6:s.j6});const raw=saveClochesSession(session),j=JSON.parse(raw);j.requires=j.requires.filter((v:string)=>v!==CAP);const unmarked=JSON.stringify(j);assert.equal(futureClochesSession(unmarked),true);assert.equal(readClochesSession(unmarked,LAB),null);
 for(const protectedBytes of [raw,unmarked])for(const [one,two] of [[protectedBytes,old],[old,protectedBytes]]){const key=saveKey('1'),bytes=new Map([[key,one],[key+'-backup',two]]);let writes=0;Object.defineProperty(globalThis,'localStorage',{configurable:true,value:{getItem:(k:string)=>bytes.get(k)??null,setItem:()=>{writes++;}}});try{const r=readCarnet('1',true);assert.equal(r.future,true);assert.equal(r.state,null);assert.equal(r.session,null);assert.equal(r.canRotate(old),false);assert.equal(r.bytes.raw,one);assert.equal(r.bytes.backup,two);assert.equal(writes,0);}finally{Reflect.deleteProperty(globalThis,'localStorage');}}}
});
test('J6 appended after genuine historical triangle marker, no unmarked old angle allowed in new J6 envelope',()=>{
 const s=campJ6(),p={x:s.spawn.x,z:s.spawn.z+2.2,angleSol:90};stand(s,{x:p.x+2.4,z:p.z});assert.ok(g.place(s,'caillebotis',p,Math.PI/4).ok);const ordinary=g.serialize(s),unmarked=JSON.parse(ordinary);delete unmarked.requires;assert.ok(g.restore(JSON.stringify(unmarked)));
 addFixtureJ6(s);const raw=g.serialize(s),j=JSON.parse(raw);assert.deepEqual(j.requires,[g.CONSTRUCTION_ANGLE_CAPABILITY,CAP]);assert.equal(g.serialize(g.restore(raw,LAB)!),raw);invalid(raw,j=>j.requires.reverse());invalid(raw,j=>j.requires=[CAP]);invalid(raw,j=>j.requires.push(g.CONSTRUCTION_ANGLE_CAPABILITY));
});
