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
