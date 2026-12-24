import {test} from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import * as g from '../src/world.ts';
import {frame} from '../src/solides.ts';
import {saveClochesSession,readClochesSession,futureClochesSession} from '../src/cloches-session.ts';
const cap='construction-canopy-sawing.v1',canopy={x:-9,z:17};
function fixture(a=0,cover=true){
 const s=g.newWorld(118);s.t=500;s.axe=true;s.bag={bois:100,pierre:100,fibre:100,baies:30};s.atelier={...g.stock(s),planche:20,corde:20,bench2:true};
 const loc=(x:number,z:number)=>{const p=frame(canopy,-a).normal(x,z);return {x:canopy.x+p.x,z:canopy.z+p.z};};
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
 assert.equal(g.manage(s,saw.id,'sciage-casier').ok,true);assert.equal(s.bag.bois,0);assert.equal(s.buildings.at(-1)?.crate,undefined);assert.equal(g.production(saw,s.t)?.remaining,40.5);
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
