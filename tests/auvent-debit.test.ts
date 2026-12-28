import {test} from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import * as g from '../src/world.ts';
import {frame} from '../src/solides.ts';
import {mixedCoveredCamp} from './auvent-debit-fixture.ts';
import {clochesSession,interactClochesSession} from '../src/cloches-session.ts';
import {row} from './arpenteur-fixture.ts';
import {saveClochesSession,readClochesSession,futureClochesSession} from '../src/cloches-session.ts';
const cap='construction-canopy-sawing.v1',canopy={x:-9,z:17};
function fixture(a=0,cover=true){
 const s=g.newWorld(118);s.t=500;s.axe=true;s.bag={bois:100,pierre:100,fibre:100,baies:30};s.atelier={...g.stock(s),planche:20,corde:20,bench2:true};
 const loc=(x:number,z:number)=>{const p=frame(canopy,-a).normal(x,z);return {x:canopy.x+p.x,z:canopy.z+p.z};};
 if(a!==0){
  // Preserve the newer native future-voile reservation. The old rotated
  // fixture now needs the real, free winch choice before placing the canopy.
  const bag={...s.bag};Object.assign(s.player,s.rack);assert.ok(g.choose(s,'treuil').ok);assert.deepEqual(s.bag,bag);
 }
 Object.assign(s.player,loc(0,2.7));
 if(cover)assert.equal(g.place(s,'auvent',canopy,a).ok,true);
 assert.equal(g.place(s,'scierie',loc(0,-.45),a).ok,true);
 return {s,saw:s.buildings.find(b=>b.kind==='scierie')!,awning:s.buildings.find(b=>b.kind==='auvent'),loc};
}
function tick(s:g.State,n:number){for(let i=0;i<n;i++)g.step(s,.25,{x:0,z:0});}
for(const a of [0,Math.PI/4])test('nouveau débit aligné -10% durée, même coût et sortie, vrai temps '+a,()=>{
 const {s,saw}=fixture(a),before={...s.bag},plans=g.stock(s).planche;
 assert.equal(g.manage(s,saw.id,'sciage').ok,true);
 assert.deepEqual(s.bag,{...before,bois:before.bois-3});
 assert.equal(g.production(saw,s.t)?.remaining,40.5);
 assert.equal(saw.batch?.covered,true);
 tick(s,161);assert.equal(g.production(saw,s.t)?.remaining,.25);
 const pending=g.serialize(s);assert.equal(g.manage(s,saw.id,'collect').ok,false);assert.equal(g.manage(s,saw.id,'remove').ok,false);assert.equal(g.manage(s,saw.id,'improve').ok,false);assert.equal(g.serialize(s),pending);
 tick(s,1);assert.equal(g.production(saw,s.t)?.remaining,0);
 assert.equal(g.manage(s,saw.id,'collect').ok,true);assert.equal(g.stock(s).planche,plans+3);assert.equal(g.manage(s,saw.id,'collect').ok,false);
 assert.equal(JSON.parse(g.serialize(s)).requires.includes(cap),false);
 assert.equal(g.manage(s,saw.id,'improve').ok,true);assert.equal(g.manage(s,saw.id,'sciage').ok,true);assert.equal(g.production(saw,s.t)?.remaining,20.25);
});
test('lot extérieur ancien reste à 45 s même après pose de l’auvent puis nouveau lot garde durée après démontage',()=>{
 const {s,saw}=fixture(0,false);assert.equal(g.manage(s,saw.id,'sciage').ok,true);const old=g.serialize(s);
 assert.equal(g.production(saw,s.t)?.remaining,45);assert.equal(g.serialize(g.restore(old)!),old);assert.equal(JSON.parse(old).requires,undefined);
 assert.equal(g.place(s,'auvent',canopy,0).ok,true);assert.equal(g.production(saw,s.t)?.remaining,45);assert.equal(saw.batch?.covered,undefined);
 tick(s,180);assert.equal(g.manage(s,saw.id,'collect').ok,true);
 assert.equal(g.manage(s,saw.id,'sciage').ok,true);assert.equal(g.production(saw,s.t)?.remaining,40.5);tick(s,20);
 const before={...s.bag};assert.equal(g.manage(s,s.buildings.find(b=>b.kind==='auvent')!.id,'remove').ok,true);
 assert.deepEqual(s.bag,{...before,bois:before.bois+6,fibre:before.fibre+4});
 assert.equal(g.production(saw,s.t)?.remaining,35.5);
 const raw=g.serialize(s),j=JSON.parse(raw);assert.deepEqual(j.requires,[cap]);assert.equal(j.version,6);const loaded=g.restore(raw)!;
 assert.ok(loaded);assert.equal(g.serialize(loaded),raw);assert.equal(g.production(loaded.buildings[0],loaded.t)?.remaining,35.5);
 tick(loaded,142);assert.equal(g.manage(loaded,saw.id,'collect').ok,true);assert.equal(JSON.parse(g.serialize(loaded)).requires,undefined);
 assert.equal(g.manage(loaded,saw.id,'sciage').ok,true);assert.equal(g.production(loaded.buildings[0],loaded.t)?.remaining,45);
});
test('appoint du casier : même conservation, pas de bonus si modèle simplement voisin',()=>{
 const {s,saw}=fixture();
 const box={x:-6.3,z:18.2};assert.equal(g.place(s,'casier',box,0).ok,true);const id=s.buildings.at(-1)!.id;
 assert.equal(g.transferCrate(s,id,'bois','deposit').ok,true);assert.equal(g.transferCrate(s,id,'bois','deposit').ok,true);s.bag.bois=1;
 const q=g.previewSawmill(s,saw.id,'launch',id);assert.ok(q.plan,q.why);assert.equal(g.commitSawmill(s,q.plan).ok,true);assert.equal(s.bag.bois,0);assert.equal(s.buildings.at(-1)?.crate,undefined);assert.equal(g.production(saw,s.t)?.remaining,40.5);
 const active=g.serialize(s);assert.equal(g.manage(s,saw.id,'sciage-casier').ok,false);assert.equal(g.serialize(s),active);
 s.t+=40.5;assert.equal(g.manage(s,saw.id,'collect').ok,true);assert.equal(g.stock(s).planche,23);
 const outside=fixture(0,false);assert.equal(g.place(outside.s,'auvent',{x:-14,z:16.5},0).ok,true);
 assert.equal(g.manage(outside.s,outside.saw.id,'sciage').ok,true);assert.equal(g.production(outside.saw,outside.s.t)?.remaining,45);
});
test('capacité stricte et lots ordinaires sans nouvelle donnée',()=>{
 const {s,saw}=fixture();assert.equal(g.manage(s,saw.id,'sciage').ok,true);const raw=g.serialize(s),j=JSON.parse(raw);
 assert.equal(j.requires.at(-1),cap);
 const bad=(mutate:(j:any)=>void)=>{const b=JSON.parse(raw);mutate(b);assert.equal(g.restore(JSON.stringify(b)),null);};
 bad(j=>j.requires.pop());bad(j=>j.requires.push(cap));bad(j=>j.requires.reverse());bad(j=>delete j.buildings[1].batch.covered);
 bad(j=>j.buildings[1].batch.covered=false);bad(j=>j.buildings[1].batch.covered=1);bad(j=>j.buildings[1].batch.duration=1);
 bad(j=>{j.buildings[1].kind='jardin';j.buildings[1].batch.job='fruit';});
 assert.equal(g.serialize(g.restore(raw)!),raw);
});
for(const [v,file] of [[7,'fours-ancien-dans-four.v7.json'],[8,'cloches-retour-neutre.v8.json'],[9,'fours-abri-neutre.v9.json']] as const)test('lot couvert même sans auvent transmet capacité Cloches v'+v,()=>{
 const old=readFileSync(new URL('./fixtures/'+file,import.meta.url),'utf8'),session=readClochesSession(old)!;assert.equal(saveClochesSession(session),old);
 const past=g.newWorld(session.world.seed);past.atelier={...g.stock(past),bench2:true};past.bag={bois:100,pierre:100,fibre:100,baies:100};
 Object.assign(past.player,{x:-15,z:6});assert.equal(g.place(past,'auvent',{x:-15,z:3},0).ok,true);assert.equal(g.place(past,'scierie',{x:-15,z:2.55},0).ok,true);
 assert.equal(g.manage(past,past.buildings[1].id,'sciage').ok,true);assert.equal(g.manage(past,past.buildings[0].id,'remove').ok,true);
 session.world.buildings.push({...past.buildings[0],id:'pose-'+ ++session.world.serial});session.world.atelier={...g.stock(session.world),bench2:true};
 const raw=saveClochesSession(session),j=JSON.parse(raw);assert.equal(j.version,v);assert.equal(j.requires.at(-1),cap);assert.equal(futureClochesSession(raw),false);
 assert.equal(saveClochesSession(readClochesSession(raw)!),raw);j.requires.pop();assert.equal(readClochesSession(JSON.stringify(j)),null);
});

test('transport indisponible : aucune commande de débit sous auvent ne paie ni ne démarre',async()=>{
 const {manageClochesSession}=await import('../src/fours.ts');
 const {s,saw}=fixture(),before=g.serialize(s),session={world:s};
 assert.equal(manageClochesSession(session,saw.id,'sciage',false).ok,false);assert.equal(g.serialize(s),before);
 assert.equal(manageClochesSession(session,saw.id,'sciage',true).ok,true);assert.equal(g.production(saw,s.t)?.remaining,40.5);
 const outside=fixture(0,false);assert.equal(manageClochesSession({world:outside.s},outside.saw.id,'sciage',false).ok,true);
 assert.equal(g.production(outside.saw,outside.s.t)?.remaining,45);
});

test('ancien lot déjà sous auvent sans marqueur, puis collecte pleine et récupérable exacte',()=>{
 const {s,saw}=fixture();s.bag.bois-=3;saw.batch={job:'sciage',start:s.t};
 const raw=g.serialize(s),old=g.restore(raw)!;assert.equal(g.serialize(old),raw);assert.equal(JSON.parse(raw).requires.includes(cap),false);
 const b=old.buildings.find(o=>o.kind==='scierie')!;assert.equal(g.production(b,old.t)?.remaining,45);
 tick(old,179);assert.equal(g.manage(old,b.id,'collect').ok,false);tick(old,1);assert.equal(g.manage(old,b.id,'collect').ok,true);
 assert.equal(g.manage(old,b.id,'sciage').ok,true);tick(old,162);g.stock(old).planche=98;
 const full=g.serialize(old);assert.equal(g.manage(old,b.id,'collect').ok,false);assert.equal(g.serialize(old),full);
 assert.ok(JSON.parse(full).requires.includes(cap));g.stock(old).planche=96;assert.equal(g.manage(old,b.id,'collect').ok,true);
 assert.equal(g.stock(old).planche,99);assert.equal(g.manage(old,b.id,'collect').ok,false);assert.equal(JSON.parse(g.serialize(old)).requires.includes(cap),false);
});

test('J4 canonical mixed angle floor canopy J2 J3 at 100 paid plus gratis sail 101',()=>{
 const {s,saw}=mixedCoveredCamp(g,true),prefix=[g.CONSTRUCTION_ANGLE_CAPABILITY,g.CONSTRUCTION_FLOOR_CAPABILITY,g.CONSTRUCTION_CANOPY_CAPABILITY,g.CONSTRUCTION_J2_CAPABILITY,g.CONSTRUCTION_J3_CAPABILITY];
 assert.equal(s.buildings.length,98);assert.equal(s.j2!.kits.length,1);assert.ok(s.j2!.kits[0].ramp&&s.j2!.kits[0].extension);
 assert.equal(s.buildings.at(-1)!.roofPaid,undefined);assert.equal(saw.batch?.covered,true);
 const raw=g.serialize(s),tokens=[...prefix,cap],loaded=g.restore(raw)!;assert.deepEqual(JSON.parse(raw).requires,tokens);assert.equal(g.serialize(loaded),raw);
 assert.equal(g.place(loaded,'feu',loaded.player,0).ok,false);assert.equal(g.serialize(loaded),raw);
 const bad=(mutate:(j:any)=>void)=>{const j=JSON.parse(raw);mutate(j);assert.equal(g.restore(JSON.stringify(j)),null);};
 for(const token of tokens)bad(j=>j.requires=j.requires.filter((x:string)=>x!==token));
 bad(j=>j.requires.push(cap));bad(j=>j.requires.reverse());bad(j=>j.buildings.at(-1).roofPaid=true);
 bad(j=>{j.serial++;j.buildings.push({id:'pose-'+j.serial,kind:'feu',x:0,z:0,a:0});});
 bad(j=>j.j2.kits[0].extension.id=j.buildings.at(-1).id);
 const sawLoaded=loaded.buildings.find(b=>b.id===saw.id)!;
 const c=loaded.buildings.find(b=>b.kind==='auvent')!;Object.assign(loaded.player,{x:c.x,z:c.z+2.7});
 const bag={...loaded.bag};assert.equal(g.manage(loaded,c.id,'remove').ok,true);
 assert.deepEqual(loaded.bag,{...bag,bois:bag.bois+6,fibre:bag.fibre+4});
 const noRoof=g.serialize(loaded);assert.deepEqual(JSON.parse(noRoof).requires,tokens.filter(t=>t!==g.CONSTRUCTION_CANOPY_CAPABILITY));
 assert.equal(g.serialize(g.restore(noRoof)!),noRoof);assert.equal(g.production(sawLoaded,loaded.t)?.remaining,40.5);
 loaded.t+=40.5;assert.ok(g.manage(loaded,saw.id,'collect').ok);assert.equal(JSON.parse(g.serialize(loaded)).requires.includes(cap),false);
});
test('J4 bonus de prochain lot local seulement, marqueur actif verrouillé hors de la rive',()=>{
 const {s,saw}=fixture();assert.equal(g.coveredSawing(s,saw),true);assert.equal(g.nextProductionDuration(s,saw,'sciage'),40.5);
 assert.ok(g.manage(s,saw.id,'sciage').ok);s.region='shoal';
 assert.equal(g.coveredSawing(s,saw),false);assert.equal(g.nextProductionDuration(s,saw,'sciage'),45);
 assert.equal(g.production(saw,s.t)?.remaining,40.5);assert.equal(saw.batch?.covered,true);
});
test('J4 vrai départ côtier garde le préfixe et le jeton de lot en dernier',()=>{
 const {s}=mixedCoveredCamp(g);s.t=1200;s.dawn=true;s.axe=true;s.visits.ruins=true;
 Object.assign(s.player,s.chart.docks.home.land);g.discover(s);
 const session=clochesSession(s);assert.ok(interactClochesSession(session).ok);
 const berth=s.chart.docks.home.berth,a0=Math.atan2(berth.z,berth.x);
 const ring=Array.from({length:36},(_,i)=>{const a=a0+i*Math.PI/18,r=g.radiusAt(s.seed,a)+5;return {x:r*Math.cos(a),z:r*Math.sin(a)};});
 const west=ring.reduce((i,p,k)=>p.x<ring[i].x?k:i,0);for(const p of [...ring.slice(0,west+1),{x:-79,z:0}])row(session,p);
 const raw=saveClochesSession(session),j=JSON.parse(raw);
 assert.deepEqual(j.requires,['coastal-home.v1',g.CONSTRUCTION_ANGLE_CAPABILITY,g.CONSTRUCTION_FLOOR_CAPABILITY,g.CONSTRUCTION_CANOPY_CAPABILITY,g.CONSTRUCTION_J2_CAPABILITY,g.CONSTRUCTION_J3_CAPABILITY,cap]);
 assert.equal(saveClochesSession(readClochesSession(raw)!),raw);j.requires.reverse();assert.equal(readClochesSession(JSON.stringify(j)),null);
});
