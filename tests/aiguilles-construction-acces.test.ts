import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import * as W from '../src/world.ts';
import {premierAccostage} from './defile-fixture.ts';
import {marcher} from './premiere-nuit-fixture.ts';

// A real arrival and walk; the bag and workbench plan are the declared test
// stock before payment. Coordinates were measured legal on the old .137.
function shore(seed:number){
 const s=premierAccostage(seed),sign=seed%2===0?1:-1;
 const w=(x:number,z:number)=>W.islandToWorld(seed,'shoal',{x,z:z*sign});
 s.bag={bois:100,pierre:100,fibre:100,baies:0};s.atelier={...W.stock(s),bench2:true};
 for(const [x,z] of [[-19,2*sign],[-10,2*sign],[0,2*sign],[10,0],[17,0],[19,0]])marcher(s,w(x,z),.38);
 return {s,w};
}
function direct(s:W.State,p:W.P){
 for(let i=0;i<800;i++){
  const dx=p.x-s.player.x,dz=p.z-s.player.z,d=Math.hypot(dx,dz);
  if(d<.12)return true;
  W.step(s,1/60,{x:dx/d,z:dz/d});
 }
 return false;
}
function open(s:W.State,w:(x:number,z:number)=>W.P){
 assert.ok(direct(s,w(21,3)));assert.equal(W.footInteraction(s).kind,'service-aiguilles');
 const action=W.act(s);assert.notEqual(typeof action,'string');assert.ok((action as {ok:boolean}).ok);
 assert.equal(s.aiguillesServiceOpen,true);
}
function refuse(s:W.State,kind:W.Build,p:W.P,a:number){
 const raw=W.serialize(s);
 const q=W.canPlace(s,kind,p,a);assert.equal(q.ok,false,'prospectivement, le service doit rester dégagé');assert.match(q.why,/Aiguilles/);
 const r=W.place(s,kind,p,a);assert.equal(r.ok,false);assert.equal(r.why,q.why);assert.equal(W.serialize(s),raw,'ni coût ni pose ni progression');
}

test('Aiguilles : avant et après le levier, ni mur sur la commande ni obstacle sur le trajet ouest',()=>{
 const {s,w}=shore(42);
 refuse(s,'mur',w(21,3),Math.PI/2); // point interactif natif
 refuse(s,'mur',w(21,2),0); // véritable socle Blender un mètre au nord
 refuse(s,'mur',w(23.5,3),Math.PI/2); // trajet, hors de la portée de l'interaction
 open(s,w);assert.ok(direct(s,w(19,3)));
 refuse(s,'mur',w(21,3),Math.PI/2);refuse(s,'mur',w(23.5,3),Math.PI/2);
 assert.ok(direct(s,w(36.8,3)));assert.ok(direct(s,w(19,3)));
});

for(const seed of [233,317])test(`Aiguilles ${seed} : le socle visible et le retour est sont protégés en orientation miroir`,()=>{
 const {s,w}=shore(seed);
 refuse(s,'etabli',w(21,4),0); // monde z=-4, et non le faux socle z=-2
 open(s,w);assert.ok(direct(s,w(36.8,3)));marcher(s,w(39,0),.12);
 refuse(s,'mur',w(36,4),Math.PI/2); // le centre de la paroi est hors de l'axe mais elle le traverse
 marcher(s,w(36.8,3),.12);assert.ok(direct(s,w(19,3)));
});

test('Aiguilles : déplacement de l’établi partage le refus et laisse une construction payée hors du passage',()=>{
 const {s,w}=shore(42);const wood=s.bag.bois;
 assert.ok(W.place(s,'etabli',w(21,0),0).ok);assert.ok(s.bag.bois<wood);
 const b=s.buildings.at(-1)!;marcher(s,w(19.5,1),.18);
 const raw=W.serialize(s),rejected=W.previewBuildingMove(s,b.id,w(21,3),0,false);
 assert.equal(rejected.ok,false);assert.match(rejected.why,/Aiguilles/);assert.equal(rejected.plan,undefined);assert.equal(W.serialize(s),raw);
 open(s,w);assert.ok(direct(s,w(36.8,3)));assert.ok(direct(s,w(19,3)));
});

test('Aiguilles : un caillebotis décoratif non porteur ne coupe pas le trajet et reste constructible',()=>{
 const {s,w}=shore(42);const before=s.bag.bois;
 assert.ok(W.place(s,'caillebotis',w(22,3),0).ok);assert.ok(s.bag.bois<before);
 const floor=s.buildings.at(-1)!;assert.equal(floor.floorBearing,undefined);
 open(s,w);assert.ok(direct(s,w(36.8,3)));assert.ok(direct(s,w(19,3)));
});

test('Aiguilles : ancien obstacle réellement payé sur .137 reste lisible et démontable, sans migration',()=>{
 const raw=readFileSync(new URL('./fixtures/aiguilles-ancien-obstacle.v6.json',import.meta.url),'utf8').trim();
 const s=W.restore(raw)!;assert.ok(s);assert.equal(W.serialize(s),raw);assert.equal(s.aiguillesServiceOpen,true);
 const b=s.buildings.find(o=>o.kind==='mur')!;assert.ok(b);assert.equal(s.bag.bois,97);
 const goal=W.islandToWorld(42,'shoal',{x:36.8,z:3});assert.equal(direct(s,goal),false);
 assert.ok(W.manage(s,b.id,'remove').ok);assert.equal(s.bag.bois,100);assert.ok(direct(s,goal));
 assert.ok(s.aiguillesServiceOpen);const after=W.serialize(s);assert.equal(W.serialize(W.restore(after)!),after);
});
