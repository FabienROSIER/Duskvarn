import {test} from 'node:test';
import assert from 'node:assert/strict';
import {massifIsland,initialMassifProfile} from '../src/massif-terrain.ts';
import {sledGrade,sledSupported,stepSled,forecastSled} from '../src/massif-sled.ts';
async function api(){const m=await import('../src/massif-frein-geometry.ts').catch(()=>undefined);assert.ok(m,'Contact griffe neige absent');return m;}
const dt=1/60,idle={steer:0,brake:true};
function ride(f:ReturnType<typeof massifIsland>,p:any,method:any,seconds=1,deploy=true){
 let q=p,elapsed=0,blocked=false,impact=0;
 for(let i=0;i<Math.round(seconds*60);i++){const r=stepSled(f,q,dt,{...idle,anchor:deploy},method);q=r.pose;elapsed+=dt;if(r.blocked){blocked=true;impact=r.impact;break;}}
 return {q,elapsed,blocked,impact,distance:Math.hypot(q.x-p.x,q.z-p.z)};
}
for(const [seed,x,z,heading] of [[42,26,-84,Math.PI*5/6],[317,14,-100,Math.PI]])test('contact neige favorable '+seed+' : maintien au repos et vrai frein en mouvement, deux méthodes',async()=>{
 const {anchorContact,ANCHOR_PROPERTIES}=await api(),f=massifIsland(seed,initialMassifProfile(seed)),p={...f.at(x,z),heading,speed:0};
 assert.ok(sledSupported(f,p,heading));assert.ok(sledGrade(f,p,heading)<-.619&&sledGrade(f,p,heading)>-.621);
 const ordinary=ride(f,p,undefined);assert.equal(ordinary.blocked,false);assert.ok(ordinary.q.speed>.5&&ordinary.distance>.25);
 for(const method of ['bois','fer'] as const){
  const c=anchorContact(f,p,heading,method);assert.equal(c.engaged,true,JSON.stringify(c));assert.equal(c.contacts.length,4);assert.ok(c.contacts.every(v=>v.snow&&v.supported&&Math.abs(v.delta)<=.14));
  assert.equal(c.extraMu,ANCHOR_PROPERTIES[method].drag/(1+ANCHOR_PROPERTIES[method].mass));
  assert.ok(c.extraMu>.08&&c.extraMu<.24);
  const a=ride(f,p,method);assert.equal(a.blocked,false);assert.equal(a.q.speed,0);assert.equal(a.distance,0);
  const moving={...p,speed:1.5},first=stepSled(f,moving,dt,{...idle,anchor:true},method);
  assert.ok(first.pose.speed>0&&first.pose.speed<moving.speed);assert.ok(Math.hypot(first.pose.x-moving.x,first.pose.z-moving.z)>0);
  let q=moving,elapsed=0;for(let i=0;i<240;i++){const r=stepSled(f,q,dt,{...idle,anchor:true},method);assert.equal(r.blocked,false);q=r.pose;elapsed+=dt;if(q.speed<=.01)break;}
  assert.ok(q.speed<=.01&&elapsed>.5&&elapsed<4);assert.ok(Math.hypot(q.x-moving.x,q.z-moving.z)>.4);
 }
});
test('trop raide réellement soutenu : pas d’arrêt magique même avec fer',async()=>{
 const {anchorContact}=await api(),f=massifIsland(317,initialMassifProfile(317)),p={...f.at(14,-100),heading:Math.PI*5/4,speed:0};
 assert.ok(sledSupported(f,p,p.heading));assert.ok(sledGrade(f,p,p.heading)<-.80);
 for(const method of ['bois','fer'] as const){const c=anchorContact(f,p,p.heading,method);assert.equal(c.engaged,true);const a=ride(f,p,method);assert.equal(a.blocked,false);assert.ok(a.q.speed>.05&&a.distance>.025);}
});
test('pas de force sur sol non neigeux réel ou griffe sans appuis, et base identique si option absente/repliée',async()=>{
 const {anchorContact}=await api(),f=massifIsland(317,initialMassifProfile(317)),
   bare={...f.at(20,110),heading:0,speed:1.5},bad={...f.at(-61,50),heading:Math.PI*4/3,speed:1.5},fav={...f.at(14,-100),heading:Math.PI,speed:1.5};
 assert.ok(sledSupported(f,bare,bare.heading)&&sledSupported(f,bad,bad.heading)&&sledSupported(f,fav,fav.heading));
 for(const method of ['bois','fer'] as const){
  for(const p of [bare,bad]){const a=anchorContact(f,p,p.heading,method);assert.equal(a.engaged,false);assert.equal(a.extraMu,0);
   assert.deepEqual(stepSled(f,p,dt,{...idle,anchor:true},method),stepSled(f,p,dt,idle));}
  assert.deepEqual(stepSled(f,fav,dt,{...idle,anchor:false},method),stepSled(f,fav,dt,idle));
  assert.deepEqual(stepSled(f,fav,dt,{steer:0,brake:false,anchor:true},method),stepSled(f,fav,dt,{steer:0,brake:false}));
 }
 assert.deepEqual(stepSled(f,fav,dt,{...idle,anchor:true}),stepSled(f,fav,dt,idle));
});
test('pente douce naturelle : frein de base déjà suffisant ; forecast de l’option reflète exactement les 48 vrais pas, collisions maintenues',async()=>{
 const {anchorContact}=await api(),f=massifIsland(42,'legacy'),soft={...f.at(-70,-70),heading:0,speed:0};
 assert.ok(sledGrade(f,soft,soft.heading)>-.35);assert.deepEqual(ride(f,soft,undefined).q,soft);
 const p={...f.at(26,-84),heading:Math.PI*5/6,speed:1.5};assert.ok(anchorContact(f,p,p.heading,'bois').engaged);
 const a=ride(f,p,'bois',.8),b=forecastSled(f,p,{...idle,anchor:true},'bois');assert.deepEqual(b.pose,a.q);assert.equal(b.blocked,a.blocked);
 // Counterfactual collision-only: even with a valid shoe, an impassable step is
 // not skipped and the same confirmed impact is returned.
 const wall={...f,walkable:()=>false},fast={...p,speed:7};
 const base=stepSled(wall,fast,dt,idle),anchored=stepSled(wall,fast,dt,{...idle,anchor:true},'fer');
 assert.equal(base.blocked,true);assert.equal(anchored.blocked,true);assert.equal(anchored.impact,base.impact);assert.deepEqual(anchored.pose,base.pose);
});
test('griffe effective près de deux vrais rochers : aucun anti-collision, dégâts natifs conservés',async()=>{
 const {anchorContact}=await api();
 for(const [seed,z] of [[42,-16.26],[317,-35.26]]){
  const f=massifIsland(seed,initialMassifProfile(seed)),p={...f.at(0,z),heading:-Math.PI,speed:7};
  assert.ok(sledSupported(f,p,p.heading));assert.ok(anchorContact(f,p,p.heading,'fer').engaged);
  const a=stepSled(f,p,dt,idle),b=stepSled(f,p,dt,{...idle,anchor:true},'fer');
  assert.equal(a.blocked,true);assert.equal(b.blocked,true);assert.equal(a.impact,25);assert.equal(b.impact,a.impact);assert.deepEqual(a.pose,b.pose);
 }
});
test('seul le contact effectivement appliqué est renvoyé pour le rendu, pas l’entrée brute',async()=>{
 const {anchorContact}=await api(),f=massifIsland(317,initialMassifProfile(317)),p={...f.at(14,-100),heading:Math.PI,speed:1.5};
 const r=stepSled(f,p,dt,{...idle,anchor:true},'fer');
 assert.ok(r.anchor?.engaged);assert.deepEqual(r.anchor?.contacts,anchorContact(f,p,p.heading,'fer').contacts);
 assert.equal(stepSled(f,p,dt,idle,'fer').anchor,undefined);
 const bad={...f.at(-61,50),heading:Math.PI*4/3,speed:1.5};
 assert.equal(stepSled(f,bad,dt,{...idle,anchor:true},'fer').anchor,undefined);
});
test('même pente/même vitesse, fer accélère seulement le freinage autorisé, bois reste solution viable',async()=>{
 const {anchorContact}=await api();
 for(const [seed,x,z,h] of [[42,26,-84,Math.PI*5/6],[317,14,-100,Math.PI]]){
  const f=massifIsland(seed,initialMassifProfile(seed)),p={...f.at(x,z),heading:h,speed:1.5};
  function stopped(method:'bois'|'fer'){let q=p,n=0;while(q.speed>.01&&n<240){const r=stepSled(f,q,dt,{...idle,anchor:true},method);assert.equal(r.blocked,false);q=r.pose;n++;}return {n,d:Math.hypot(q.x-p.x,q.z-p.z)};}
  assert.ok(anchorContact(f,p,h,'bois').engaged&&anchorContact(f,p,h,'fer').engaged);
  const wood=stopped('bois'),iron=stopped('fer');assert.ok(wood.n>iron.n&&wood.d>iron.d&&iron.d>.4);
 }
});
test('course réelle dépassée malgré neige/support et plancher bois alpin sans neige, pas de traction fictive',async()=>{
 const {anchorContact}=await api();
 for(const [seed,x,z] of [[42,-87,-15],[317,-88,-3]]){
  const f=massifIsland(seed,initialMassifProfile(seed)),p={...f.at(x,z),heading:Math.PI*1.5,speed:.6};
  assert.ok(sledSupported(f,p,p.heading));const c=anchorContact(f,p,p.heading,'bois');assert.equal(c.reason,'course');assert.equal(c.extraMu,0);
  assert.ok(c.contacts.every(v=>v.supported&&v.snow)&&c.contacts.some(v=>Math.abs(v.delta)>.14));
  assert.deepEqual(stepSled(f,p,dt,{...idle,anchor:true},'bois'),stepSled(f,p,dt,idle));
 }
 const {previewAssise,withAssises}=await import('../src/assises-pente.ts');
 const f=massifIsland(317,'bifurque'),point=f.at(-60,-84),a=Math.PI/4;
 const q={x:point.x-1.1*Math.cos(a),z:point.z+1.1*Math.sin(a)},r=previewAssise(f,[],{...q,a,kind:'bois',entry:'north'});assert.ok(r.ok);
 const deck=withAssises(f,[r.assise]),heading=a+Math.PI/2,p={x:q.x+.16*Math.sin(heading),z:q.z+.16*Math.cos(heading),heading,speed:1.5};
 assert.ok(deck.deckAt?.(p)&&sledSupported(deck,p,heading));
 assert.equal(anchorContact(deck,p,heading,'fer').reason,'neige');
 assert.deepEqual(stepSled(deck,p,dt,{...idle,anchor:true},'fer'),stepSled(deck,p,dt,idle));
});
