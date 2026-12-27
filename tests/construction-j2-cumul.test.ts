import {chooseAndInstallSailFixture} from './sail-install-fixture.ts';
// Prospective integration tests; intentionally NOT *.test.ts until cumul+J2 exist.
// Run individual test by --test-name-pattern. Do not suppress the RED on f69.
import {test} from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import * as g from '../src/world.ts';
import {worldPoint} from '../src/construction-elevation.ts';
import {clochesSession,readClochesSession,saveClochesSession,interactClochesSession} from '../src/cloches-session.ts';
import {row} from './arpenteur-fixture.ts';
const KIT={x:-20,z:9,a:3*Math.PI/2},FLOOR={x:-16.5,z:3.5},CANOPY={x:-26.5,z:21},SAW={x:-26.5,z:20.55},TRI={x:-35,z:4,angleSol:90};
const angle='construction-angle.v1',floor='construction-floor-support.v1',canopy='construction-work-canopy.v1',j2='construction-j2-060.v1';
const expected=[angle,floor,canopy,j2];
function camp(){
 const s=g.newWorld(42);s.atelier={...g.stock(s),bench2:true,corde:20,planche:20};s.bag={bois:100,pierre:100,fibre:100,baies:0};return s;
}
function stand(s:g.State,p:{x:number,z:number}){Object.assign(s.player,p);g.discover(s);}
function buildKit(s:g.State){
 stand(s,worldPoint(KIT,0,-2.65));assert.ok(g.placeJ2Kit(s,KIT).ok);
 const kit=s.j2!.kits.at(-1)!;assert.ok(g.attachJ2Ramp(s,kit.id).ok);return kit.id;
}
function buildTriangle(s:g.State){stand(s,{x:TRI.x,z:TRI.z-2});assert.ok(g.place(s,'caillebotis',TRI,0).ok);}
function rejectAltered(raw:string,restore:(v:string)=>unknown,tokens:string[]){
 const j=JSON.parse(raw);
 for(const t of tokens)assert.equal(restore(JSON.stringify({...j,requires:j.requires.filter((v:string)=>v!==t)}))===null,true,'missing '+t);
 assert.equal(restore(JSON.stringify({...j,requires:[...j.requires,j.requires.at(-1)]})),null,'duplicate');
 assert.equal(restore(JSON.stringify({...j,requires:[...j.requires].reverse()})),null,'order');
}
test('J2 + vrai triangle : jeton angle obligatoire pour une nouvelle capacité',()=>{
 const s=camp();buildKit(s);buildTriangle(s);
 const raw=g.serialize(s);assert.deepEqual(JSON.parse(raw).requires,[angle,j2]);assert.equal(g.serialize(g.restore(raw)!),raw);
 // RED réel sur f69 : l'absence du seul angle est actuellement acceptée.
 rejectAltered(raw,g.restore,[angle,j2]);
});
test('Ancien triangle non marqué, sans nouvelle capacité : migration historique conservée',()=>{
 const s=camp();buildTriangle(s);const canonical=g.serialize(s),old=JSON.parse(canonical);delete old.requires;
 const r=g.restore(JSON.stringify(old));assert.ok(r);assert.equal(g.serialize(r),canonical);
});
function mix(kitFirst:boolean){
 const s=camp();let id=kitFirst?buildKit(s):'';
 stand(s,{x:FLOOR.x,z:FLOOR.z-2});
 assert.ok(g.place(s,'caillebotis',FLOOR,0).ok);
 const square=s.buildings.at(-1)!;assert.ok(g.place(s,'casier',FLOOR,0,false,false,{kind:'floor',ids:[square.id]}).ok);
 stand(s,{x:CANOPY.x,z:CANOPY.z+2.7});
 assert.ok(g.place(s,'auvent',CANOPY,0).ok);assert.ok(g.place(s,'scierie',SAW,0).ok);
 buildTriangle(s);if(!kitFirst)id=buildKit(s);
 assert.deepEqual(s.bag,{bois:69,pierre:91,fibre:93,baies:0});assert.equal(s.atelier!.corde,18);assert.equal(s.atelier!.planche,18);
 return {s,id};
}
for(const kitFirst of [true,false])test('Vrai cumul triangle + P1 casier + auvent scierie + J2, ordre J2 premier='+kitFirst,()=>{
 const {s,id}=mix(kitFirst);stand(s,worldPoint(KIT,0,-2.65));const dir=worldPoint({...KIT,x:0,z:0},0,1);
 for(let i=0;i<32;i++)g.step(s,1/60,dir);
 assert.deepEqual(s.j2?.on,{id,part:'deck'});assert.ok(Math.abs(g.playerFootHeight(s)-g.constructionGround(s,KIT.x,KIT.z)-.72)<1e-7);
 const raw=g.serialize(s);assert.deepEqual(JSON.parse(raw).requires,expected);assert.equal(g.serialize(g.restore(raw)!),raw);rejectAltered(raw,g.restore,expected);
 for(let i=0;i<32;i++)g.step(s,1/60,{x:-dir.x,z:-dir.z});
 assert.equal(s.j2?.on,undefined);
});
for(const [version,file] of [[7,'fours-ancien-dans-four.v7.json'],[8,'cloches-retour-neutre.v8.json'],[9,'fours-abri-neutre.v9.json']] as const)test('Cumul canonique J2/angle/floor/auvent en enveloppe historique v'+version,()=>{
 const old=readFileSync(new URL('./fixtures/'+file,import.meta.url),'utf8'),session=readClochesSession(old)!;assert.equal(saveClochesSession(session),old);
 const {s:past}=mix(false),w=session.world;
 assert.equal(w.seed,past.seed);
 const offsets=w.serial;
 const newId=(id:string)=>'pose-'+(Number(id.slice(5))+offsets);
 w.buildings.push(...past.buildings.map(b=>({...b,id:newId(b.id),...(b.support?{support:{floors:b.support.floors.map(newId)}}:{})})));
 w.j2={kits:past.j2!.kits.map(k=>({...k,id:newId(k.id)}))};w.serial+=past.serial;w.atelier={...g.stock(w),bench2:true};
 const raw=saveClochesSession(session),tokens=JSON.parse(raw).requires;assert.equal(JSON.parse(raw).version,version);assert.deepEqual(tokens.slice(-4),expected);
 assert.equal(saveClochesSession(readClochesSession(raw)!),raw);rejectAltered(raw,readClochesSession,expected);
});
test('Ordre côtier réel → angle → floor → canopy → J2, passage Rivage hors bande',()=>{
 const {s}=mix(false);s.t=1200;s.dawn=true;s.axe=true;s.visits.ruins=true;
 stand(s,s.chart.docks.home.land);const session=clochesSession(s);assert.ok(interactClochesSession(session).ok);
 const berth=s.chart.docks.home.berth,a0=Math.atan2(berth.z,berth.x);
 const ring=Array.from({length:36},(_,i)=>{const a=a0+i*Math.PI/18,r=g.radiusAt(s.seed,a)+5;return {x:r*Math.cos(a),z:r*Math.sin(a)};});
 const west=ring.reduce((i,p,k)=>p.x<ring[i].x?k:i,0);
 for(const p of [...ring.slice(0,west+1),{x:-79,z:0}])row(session,p);
 const raw=saveClochesSession(session);assert.deepEqual(JSON.parse(raw).requires,['coastal-home.v1',...expected]);
 assert.equal(saveClochesSession(readClochesSession(raw)!),raw);rejectAltered(raw,readClochesSession,['coastal-home.v1',...expected]);
});

const CONFLICT={x:-22.5,z:6.75,a:0},CLEAR={x:-25.25,z:6.25,a:0};
for(const canopyFirst of [true,false])test('Vrai sol: chevauchement coin du toit auvent/J2 refusé sans paiement, ordre auvent premier='+canopyFirst,async()=>{
 const {canopyAreas,polygonsOverlap}=await import('../src/construction-auvent.ts');
 const deck=[[-.75,-.75],[.75,-.75],[.75,.75],[-.75,.75]].map(([x,z])=>worldPoint(KIT,x,z));
 assert.ok(canopyAreas(CONFLICT).some(poly=>polygonsOverlap(poly,deck)));
 // Independently each native placement is legal on this same real ground.
 const bare=camp();stand(bare,{x:CONFLICT.x,z:CONFLICT.z+2.7});assert.ok(g.place(bare,'auvent',CONFLICT,0).ok);
 const s=camp();
 if(canopyFirst){stand(s,{x:CONFLICT.x,z:CONFLICT.z+2.7});assert.ok(g.place(s,'auvent',CONFLICT,0).ok);
   stand(s,worldPoint(KIT,0,-2.65));const raw=g.serialize(s);
   assert.equal(g.placeJ2Kit(s,KIT).ok,false);assert.equal(g.serialize(s),raw);
 }else{buildKit(s);stand(s,{x:CONFLICT.x,z:CONFLICT.z+2.7});const raw=g.serialize(s);
   assert.equal(g.place(s,'auvent',CONFLICT,0).ok,false);assert.equal(g.serialize(s),raw);}
});
for(const canopyFirst of [true,false])test('Vrai sol: auvent voisin clairement séparé reste constructible, auvent premier='+canopyFirst,()=>{
 const s=camp();if(!canopyFirst)buildKit(s);
 stand(s,{x:CLEAR.x,z:CLEAR.z+2.7});assert.ok(g.place(s,'auvent',CLEAR,0).ok);
 if(canopyFirst)buildKit(s);
 const raw=g.serialize(s);assert.equal(g.serialize(g.restore(raw)!),raw);
});

const CRATE={x:-21,z:6.5},BLOCKING_KIT={x:-18.5,z:5.75,a:Math.PI};
function lastEastAccess(door=false){
 const s=camp(),{x,z}=CRATE;
 stand(s,{x:x+2.4,z:z+2.4});
 assert.ok(g.place(s,'caillebotis',CRATE,0).ok);
 assert.ok(g.place(s,'casier',CRATE,0,false,false,{kind:'floor',ids:['pose-1']}).ok);
 assert.ok(g.transferCrate(s,'pose-2','bois','deposit').ok);
 for(const w of [{x,z:z-1.3,a:0},{x,z:z+1.3,a:0}])assert.ok(g.place(s,'mur',w,w.a).ok);
 const west={x:x-1.3,z,a:Math.PI/2};
 if(door){stand(s,{x:x-2.4,z:z+1.6});assert.ok(g.place(s,'etabli',{x:x-4,z:z+2.4},0).ok);const before=g.serialize(s);assert.match(g.place(s,'porte',west,west.a).why,/battant/);assert.equal(g.serialize(s),before);
  // Keep the reversible western approach but turn the leaf away from its return.
  const clear={...west,z:west.z-.12,a:3*Math.PI/2};assert.ok(g.place(s,'porte',clear,clear.a).ok);}
 else assert.ok(g.place(s,'mur',west,west.a).ok);
 return s;
}
test('J2 deck réel : dernier accès est du casier porté refusé avant débit, autre ouverture autorise',()=>{
 const s=lastEastAccess(),raw=g.serialize(s);
 const check=g.restore(raw)!;stand(check,{x:CRATE.x+2,z:CRATE.z});assert.ok(g.withdrawCrate(check,'pose-2').ok);
 stand(s,worldPoint(BLOCKING_KIT,0,-2.65));const before=g.serialize(s);
 assert.equal(g.previewJ2Kit(s,BLOCKING_KIT).why,'Laisse un accès praticable au casier.');
 assert.equal(g.placeJ2Kit(s,BLOCKING_KIT).ok,false);assert.equal(g.serialize(s),before);
 const west=s.buildings.at(-1)!;stand(s,{x:CRATE.x-2.4,z:CRATE.z+1.6});assert.ok(g.manage(s,west.id,'remove').ok);
 stand(s,worldPoint(BLOCKING_KIT,0,-2.65));assert.ok(g.placeJ2Kit(s,BLOCKING_KIT).ok);
 assert.ok(g.attachJ2Ramp(s,s.j2!.kits[0].id).ok);
 stand(s,{x:CRATE.x-2,z:CRATE.z});assert.ok(g.withdrawCrate(s,'pose-2').ok);
 const final=g.serialize(s);assert.equal(g.serialize(g.restore(final)!),final);
});
test('J2 : porte ouest fermée mais réversible ne devient pas un veto de construction, accès réellement ouvert ensuite',()=>{
 const s=lastEastAccess(true);
 stand(s,worldPoint(BLOCKING_KIT,0,-2.65));assert.ok(g.placeJ2Kit(s,BLOCKING_KIT).ok);
 assert.ok(g.attachJ2Ramp(s,s.j2!.kits[0].id).ok);
 stand(s,{x:CRATE.x-2,z:CRATE.z});assert.equal(g.withdrawCrate(s,'pose-2').ok,false);
 assert.equal(g.footInteraction(s).kind,'porte');assert.equal((g.act(s) as {ok:boolean}).ok,true);
 assert.equal(g.withdrawCrate(s,'pose-2').ok,true);
 const raw=g.serialize(s);assert.equal(g.serialize(g.restore(raw)!),raw);
});

test('Cumul auvent + P1 + J2 : 100 parts réellement payées, seule voile mission gratuite 101 rechargeable',()=>{
 const {s}=mix(false);s.bag={bois:1000,pierre:1000,fibre:100,baies:0};
 outer:for(let x=-40;x<=40;x+=2.5)for(let z=-40;z<=40;z+=2.5){
  if(s.buildings.length===98)break outer;const p={x,z};
  if(g.constructionGround(s,x,z)<.5||g.dist(p,KIT)<7||g.dist(p,CANOPY)<5||g.dist(p,s.rack)<5||g.dist(p,s.shelter)<5)continue;
  stand(s,p);g.place(s,'feu',p,0);
 }
 assert.equal(s.buildings.length,98);stand(s,s.rack);const exact=g.serialize(s);assert.equal(g.serialize(g.restore(exact)!),exact);
 assert.equal(g.place(s,'feu',s.player,0).ok,false);assert.equal(g.serialize(s),exact);
 const bag={...s.bag};assert.ok(chooseAndInstallSailFixture(s).ok);assert.deepEqual(s.bag,bag);
 const raw=g.serialize(s),v=g.restore(raw)!;assert.ok(v);assert.equal(g.serialize(v),raw);assert.deepEqual(JSON.parse(raw).requires,expected);
 assert.equal(g.place(v,'feu',v.player,0).ok,false);
 const bad=JSON.parse(raw);bad.buildings.at(-1).roofPaid=true;assert.equal(g.restore(JSON.stringify(bad)),null);
 const roof=v.buildings.at(-1)!;stand(v,{x:v.shelter.x,z:v.shelter.z+.5});
 assert.ok(g.manage(v,roof.id,'remove').ok);assert.deepEqual(v.bag,bag);assert.equal(g.place(v,'feu',v.player,0).ok,false);
 assert.equal(g.serialize(g.restore(g.serialize(v))!),g.serialize(v));
});
test('Cumul : un auvent déplacé dans le coin réel du palier rend le nouveau carnet incohérent',()=>{
 const {s}=mix(false),raw=g.serialize(s),bad=JSON.parse(raw);
 const c=bad.buildings.find((b:g.Building)=>b.kind==='auvent'),saw=bad.buildings.find((b:g.Building)=>b.kind==='scierie');
 Object.assign(c,CONFLICT);Object.assign(saw,{x:CONFLICT.x,z:CONFLICT.z-.45,a:0});
 assert.equal(g.restore(JSON.stringify(bad)),null);assert.equal(g.serialize(g.restore(raw)!),raw);
});
