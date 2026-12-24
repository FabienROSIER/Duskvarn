// Diagnostic historique .127, sans nouvelle règle ni injection d'ouvrage.
import {test} from 'node:test';
import assert from 'node:assert/strict';
import {act,newWorld,place,joinWall,restore,serialize,step,canPlace} from '../src/world.ts';
function enclosure(a:number,reverse=false){
 const s=newWorld(118);Object.assign(s.player,{x:-14.4,z:15.8});Object.assign(s.bag,{bois:100,pierre:30,fibre:30});
 const wall={x:-16.3,z:13},door={x:-15,z:11.7};
 assert.ok(place(s,'etabli',{x:-14.8,z:14.7},0).ok);
 if(reverse){assert.ok(place(s,'porte',door,a).ok);assert.ok(place(s,'mur',joinWall(s,wall,0),0).ok);}
 else {assert.ok(place(s,'mur',wall,0).ok);assert.ok(place(s,'porte',joinWall(s,door,a),a).ok);}
 assert.ok(place(s,'mur',{x:-16.3,z:10.4},0).ok);
 assert.ok(place(s,'mur',{x:-17.6,z:11.7},Math.PI/2).ok);
 Object.assign(s.player,{x:-16.2,z:11.7});return s;
}
for(const a of [3*Math.PI/2,Math.PI/2])for(const reverse of [false,true])test(`patrimoine fermé, traversée et sauvegarde : orientation ${a}, ordre inverse ${reverse}`,()=>{
 const s=enclosure(a,reverse),raw=serialize(s);assert.equal(serialize(restore(raw)!),raw);
 for(const [x,z] of [[1,0],[-1,0],[0,1],[0,-1]]){
  const t=restore(raw)!;for(let i=0;i<60;i++)step(t,1/60,{x,z});
  assert.ok(t.player.x> -17.6&&t.player.x< -15&&t.player.z>10.4&&t.player.z<13,'le personnage reste dans la pièce fermée');
 }
 assert.equal(act(s).ok,true);const open=serialize(s);assert.equal(serialize(restore(open)!),open);
 assert.ok(s.buildings.find(b=>b.kind==='porte')?.doorOpen);const bag={...s.bag};
 for(let i=0;i<60;i++)step(s,1/60,{x:1,z:0});assert.ok(s.player.x>-14,'la porte historique autorise une sortie réelle');assert.deepEqual(s.bag,bag);
 const t=restore(open)!;assert.equal(act(t).ok,true);assert.equal(serialize(t),raw,'fermeture réversible sans coût ni autre altération');
});
test('le demi-tour au même centre garde le raccord et les deux orientations étaient légales',()=>{
 const s=newWorld(118);Object.assign(s.player,{x:-14.4,z:15.8});Object.assign(s.bag,{bois:100,pierre:30,fibre:30});
 assert.ok(place(s,'etabli',{x:-14.8,z:14.7},0).ok);assert.ok(place(s,'mur',{x:-16.3,z:13},0).ok);
 for(const a of [Math.PI/2,3*Math.PI/2]){const p=joinWall(s,{x:-15,z:11.7},a);assert.ok(Math.hypot(p.x+15,p.z-11.7)<1e-8);assert.ok(canPlace(s,'porte',p,a).ok);}
});
