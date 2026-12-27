import {chooseAndInstallSailFixture} from './sail-install-fixture.ts';
import {test} from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import * as g from '../src/world.ts';
import {worldPoint,J2} from '../src/construction-elevation.ts';
import {clochesSession,interactClochesSession,readClochesSession,saveClochesSession} from '../src/cloches-session.ts';
import {row} from './arpenteur-fixture.ts';
const poses=[[42,{x:-18.5,z:7.5,a:0}],[233,{x:-18.5,z:9,a:3*Math.PI/2}]] as const;
function camp(seed:number,pose:{x:number,z:number,a:number},ramp=true){
 const s=g.newWorld(seed);s.atelier={...g.stock(s),bench2:true,planche:20,corde:20};s.bag={bois:100,pierre:100,fibre:20,baies:0};
 Object.assign(s.player,worldPoint(pose,0,-2.65));g.discover(s);
 assert.ok(g.placeJ2Kit(s,pose).ok);const id=s.j2!.kits[0].id;
 if(ramp)assert.ok(g.attachJ2Ramp(s,id).ok);
 Object.assign(s.player,worldPoint(pose,1.35,.75));g.discover(s);
 return {s,id};
}
for(const [seed,pose] of poses)test('J3 actual paid extension and native ascent across seam then descent '+seed,()=>{
 const {s,id}=camp(seed,pose),old=g.serialize(s);assert.equal(g.serialize(g.restore(old)!),old);
 assert.ok(g.previewJ3Extension(s,id).ok);assert.ok(g.attachJ3Extension(s,id).ok);
 assert.equal(s.bag.bois,83);assert.equal(s.bag.pierre,94);assert.equal(s.atelier!.planche,16);assert.equal(s.atelier!.corde,17);
 assert.equal(s.j2!.kits[0].extension?.id,'pose-2');const paid=g.serialize(s);assert.ok(paid.includes(g.CONSTRUCTION_J3_CAPABILITY));
 assert.equal(g.attachJ3Extension(s,id).ok,false);assert.equal(g.serialize(s),paid);
 assert.equal(g.removeJ2(s,id,'ramp').ok,false);assert.equal(g.removeJ2(s,id,'kit').ok,false);
 // Move around the outer side to the toe, using actual game steps only.
 const dir=(x:number,z:number)=>worldPoint({...pose,x:0,z:0},x,z);
 for(let i=0;i<45;i++)g.step(s,1/60,dir(0,-1));
 for(let i=0;i<17;i++)g.step(s,1/60,dir(-1,0));
 let h=g.playerFootHeight(s),seen=new Set<string>();let n=0;
 for(let i=0;i<60;i++){
   g.step(s,1/60,dir(0,1));const y=g.playerFootHeight(s);assert.ok(Math.abs(y-h)<.10);h=y;
   const o=s.j2!.on;if(o){seen.add(o.part);const raw=g.serialize(s);assert.equal(g.serialize(g.restore(raw)!),raw);if(o.part==='extension'){n++;assert.equal(y,g.constructionGround(s,pose.x,pose.z)+J2.rise);}}
 }
 assert.deepEqual([...seen],['ramp','deck','extension']);assert.ok(n>=10);assert.equal(g.removeJ3Extension(s,id).ok,false);
 for(let i=0;i<60;i++)g.step(s,1/60,dir(0,-1));
 assert.equal(s.j2!.on,undefined);
 // Move to side of parent safely before dismantling.
 for(let i=0;i<17;i++)g.step(s,1/60,dir(1,0));for(let i=0;i<44;i++)g.step(s,1/60,dir(0,1));
 assert.ok(g.removeJ3Extension(s,id).ok);assert.equal(s.j2!.kits[0].extension,undefined);assert.ok(!g.serialize(s).includes(g.CONSTRUCTION_J3_CAPABILITY));
 assert.equal(s.bag.bois,90);assert.equal(s.bag.pierre,97);assert.equal(s.atelier!.planche,18);assert.equal(s.atelier!.corde,18);
 const raw=g.serialize(s);assert.equal(g.serialize(g.restore(raw)!),raw);
});
test('J3 invalid fixed-datum supports, missing ramp and saturation refuse byte-exact',()=>{
 for(const [seed,pose] of [[42,{x:-20,z:9,a:3*Math.PI/2}],[233,{x:-25,z:18,a:Math.PI}]] as const){
  const {s,id}=camp(seed,pose);const raw=g.serialize(s);assert.equal(g.attachJ3Extension(s,id).ok,false);assert.equal(g.serialize(s),raw);
 }
 const [seed,pose]=poses[0],{s,id}=camp(seed,pose,false);let raw=g.serialize(s);assert.equal(g.attachJ3Extension(s,id).ok,false);assert.equal(g.serialize(s),raw);
 Object.assign(s.player,worldPoint(pose,0,-2.65));assert.ok(g.attachJ2Ramp(s,id).ok);Object.assign(s.player,worldPoint(pose,1.35,.75));assert.ok(g.attachJ3Extension(s,id).ok);
 s.atelier!.planche=99;raw=g.serialize(s);assert.equal(g.removeJ3Extension(s,id).ok,false);assert.equal(g.serialize(s),raw);
});
test('J3 canonical child and cap; forged child, missing ramp, ID collision, hidden ground refuse',()=>{
 const [seed,pose]=poses[0],{s,id}=camp(seed,pose);assert.ok(g.attachJ3Extension(s,id).ok);const raw=g.serialize(s);
 const bad=(fn:(j:any)=>void)=>{const j=JSON.parse(raw);fn(j);assert.equal(g.restore(JSON.stringify(j)),null);};
 bad(j=>delete j.j2.kits[0].ramp);bad(j=>delete j.j2.kits[0].extension);bad(j=>j.j2.kits[0].extension.id=id);bad(j=>j.j2.kits[0].extension.y=4);
 bad(j=>j.j2.kits[0].extension.extension={id:'pose-3'});bad(j=>j.requires.pop());bad(j=>j.requires.reverse());
 bad(j=>Object.assign(j.player,worldPoint(pose,0,1.5)));bad(j=>j.j2.on={id,part:'extension'});
});
for(const [version,file] of [[7,'fours-ancien-dans-four.v7.json'],[8,'cloches-retour-neutre.v8.json'],[9,'fours-abri-neutre.v9.json']] as const)test('J3 canonical real historical wrapper '+version,()=>{
 const original=readFileSync(new URL('./fixtures/'+file,import.meta.url),'utf8'),session=readClochesSession(original)!;
 assert.equal(saveClochesSession(session),original);
 const [seed,pose]=poses[0],{s,id}=camp(seed,pose);assert.ok(g.attachJ3Extension(s,id).ok);
 session.world.j2=s.j2;session.world.serial=s.serial;session.world.atelier=s.atelier;session.world.buildings=s.buildings;
 const raw=saveClochesSession(session),j=JSON.parse(raw);assert.equal(j.version,version);assert.deepEqual(j.requires.slice(-2),[g.CONSTRUCTION_J2_CAPABILITY,g.CONSTRUCTION_J3_CAPABILITY]);
 assert.equal(saveClochesSession(readClochesSession(raw)!),raw);
 j.requires.pop();assert.equal(readClochesSession(JSON.stringify(j)),null);
});
test('J3 paid cap 100 + historical gratis sail 101, forged paid or 102 rejected',()=>{
 const [seed,pose]=poses[0],{s,id}=camp(seed,pose);assert.ok(g.attachJ3Extension(s,id).ok);
 s.bag={bois:1000,pierre:1000,fibre:100,baies:0};
 outer:for(let x=-40;x<=40;x+=2.5)for(let z=-40;z<=40;z+=2.5){
  if(s.buildings.length===97)break outer;
  const p={x,z};if(g.constructionGround(s,x,z)<.5||g.dist(p,pose)<7||g.dist(p,s.rack)<5||g.dist(p,s.shelter)<5)continue;
  Object.assign(s.player,p);g.place(s,'feu',p,0);
 }
 assert.equal(s.buildings.length,97);Object.assign(s.player,s.rack);g.discover(s);
 const raw100=g.serialize(s);assert.equal(g.serialize(g.restore(raw100)!),raw100);assert.equal(g.place(s,'feu',s.player,0).ok,false);assert.equal(g.serialize(s),raw100);
 const stock={...s.bag};assert.ok(chooseAndInstallSailFixture(s).ok);assert.deepEqual(s.bag,stock);
 const raw101=g.serialize(s);assert.equal(g.serialize(g.restore(raw101)!),raw101);
 const bad=(fn:(j:any)=>void)=>{const j=JSON.parse(raw101);fn(j);assert.equal(g.restore(JSON.stringify(j)),null);};
 bad(j=>j.buildings.at(-1).roofPaid=true);bad(j=>{j.serial++;j.buildings.push({id:'pose-'+j.serial,kind:'feu',x:0,z:0,a:0});});
 bad(j=>j.j2.kits[0].extension.id=j.buildings.at(-1).id);
});
test('J3 mixed canonical angle floor canopy and true paid parts in both orders',()=>{
 for(const first of [true,false]){
  const [seed,pose]=poses[0],{s,id}=camp(seed,pose);if(first)assert.ok(g.attachJ3Extension(s,id).ok);
  let p={x:-16.5,z:3.5};Object.assign(s.player,{x:p.x,z:p.z-2});
  assert.ok(g.place(s,'caillebotis',p,0).ok);assert.ok(g.place(s,'casier',p,0,false,false,{kind:'floor',ids:[s.buildings.at(-1)!.id]}).ok);
  p={x:-26.5,z:21};Object.assign(s.player,{x:p.x,z:p.z+2.7});assert.ok(g.place(s,'auvent',p,0).ok);assert.ok(g.place(s,'scierie',{x:p.x,z:p.z-.45},0).ok);
  const tri={x:-35,z:4,angleSol:90};Object.assign(s.player,{x:tri.x,z:tri.z-2});assert.ok(g.place(s,'caillebotis',tri,0).ok);
  if(!first){Object.assign(s.player,worldPoint(pose,1.35,.75));assert.ok(g.attachJ3Extension(s,id).ok);}
  const raw=g.serialize(s),tokens=[g.CONSTRUCTION_ANGLE_CAPABILITY,g.CONSTRUCTION_FLOOR_CAPABILITY,g.CONSTRUCTION_CANOPY_CAPABILITY,g.CONSTRUCTION_J2_CAPABILITY,g.CONSTRUCTION_J3_CAPABILITY];
  assert.deepEqual(JSON.parse(raw).requires,tokens);assert.equal(g.serialize(g.restore(raw)!),raw);
  for(const t of tokens){const j=JSON.parse(raw);j.requires=j.requires.filter((x:string)=>x!==t);assert.equal(g.restore(JSON.stringify(j)),null);}
 }
});
for(const before of [true,false])test('J3 reciprocal extension-only physical conflict, independent safe neighbor '+before,()=>{
 const [seed,pose]=poses[0],{s,id}=camp(seed,pose),wall={x:-20.75,z:8.75};
 if(before){Object.assign(s.player,{x:wall.x+2,z:wall.z+2});assert.ok(g.place(s,'mur',wall,0).ok);
  Object.assign(s.player,worldPoint(pose,1.35,.75));const exact=g.serialize(s);assert.equal(g.previewJ3Extension(s,id).why,'Laisse le palier et son accès dégagés.');assert.equal(g.attachJ3Extension(s,id).ok,false);assert.equal(g.serialize(s),exact);
 }else{assert.ok(g.attachJ3Extension(s,id).ok);Object.assign(s.player,{x:wall.x+2,z:wall.z+2});const exact=g.serialize(s);assert.equal(g.place(s,'mur',wall,0).ok,false);assert.equal(g.serialize(s),exact);}
 const far={x:-26.5,z:21};Object.assign(s.player,{x:far.x,z:far.z+2.7});assert.ok(g.place(s,'auvent',far,0).ok);
});
test('J3 native player cannot enter from child side or rear, no underpass',()=>{
 const [seed,pose]=poses[0],{s,id}=camp(seed,pose);assert.ok(g.attachJ3Extension(s,id).ok);
 for(const [x,z,dx,dz] of [[1.35,1.5,-1,0],[0,3,0,-1]]){
  Object.assign(s.player,worldPoint(pose,x,z));const d=worldPoint({...pose,x:0,z:0},dx,dz);
  for(let n=0;n<30;n++)g.step(s,1/60,d);
  assert.equal(s.j2!.on,undefined);assert.ok(Math.abs(g.playerFootHeight(s)-g.constructionGround(s,s.player.x,s.player.z))<1e-8);
  const c=worldPoint(pose,0,1.5);assert.ok(g.dist(c,s.player)>=1.039);
 }
});
function guardedCrate(door=false){
 const s=g.newWorld(42),c={x:-21,z:6.5};s.atelier={...g.stock(s),bench2:true,corde:20,planche:20};s.bag={bois:100,pierre:100,fibre:100,baies:0};
 Object.assign(s.player,{x:c.x+2.4,z:c.z+2.4});assert.ok(g.place(s,'caillebotis',c,0).ok);assert.ok(g.place(s,'casier',c,0,false,false,{kind:'floor',ids:['pose-1']}).ok);
 assert.ok(g.transferCrate(s,'pose-2','bois','deposit').ok);
 for(const w of [{x:c.x,z:c.z-1.3,a:0},{x:c.x,z:c.z+1.3,a:0}])assert.ok(g.place(s,'mur',w,w.a).ok);
 const west={x:c.x-1.3,z:c.z,a:Math.PI/2};
 if(door){Object.assign(s.player,{x:c.x-2.4,z:c.z+1.6});assert.ok(g.place(s,'etabli',{x:c.x-4,z:c.z+2.4},0).ok);const before=g.serialize(s);assert.match(g.place(s,'porte',west,west.a).why,/battant/);assert.equal(g.serialize(s),before);
  // Keep the reversible western approach but turn the leaf away from its return.
  const clear={...west,z:west.z-.12,a:3*Math.PI/2};assert.ok(g.place(s,'porte',clear,clear.a).ok);}
 else assert.ok(g.place(s,'mur',west,west.a).ok);
 const wall=s.buildings.at(-1)!;
 const p={x:-18.5,z:7.5,a:Math.PI};Object.assign(s.player,worldPoint(p,0,-2.65));assert.ok(g.placeJ2Kit(s,p).ok);
 const id=s.j2!.kits[0].id;assert.ok(g.attachJ2Ramp(s,id).ok);
 Object.assign(s.player,worldPoint(p,-1.35,.75));return {s,c,p,id,wall};
}
test('J3 only child closes last supported crate approach; dismantling west wall restores alternative',()=>{
 const {s,c,p,id,wall}=guardedCrate(),raw=g.serialize(s),check=g.restore(raw)!;
 Object.assign(check.player,{x:c.x+2,z:c.z});assert.ok(g.withdrawCrate(check,'pose-2').ok);
 assert.equal(g.previewJ3Extension(s,id).why,'Laisse un accès praticable au casier.');assert.equal(g.attachJ3Extension(s,id).ok,false);assert.equal(g.serialize(s),raw);
 Object.assign(s.player,{x:c.x-2.4,z:c.z+1.6});assert.ok(g.manage(s,wall.id,'remove').ok);
 Object.assign(s.player,worldPoint(p,-1.35,.75));assert.ok(g.attachJ3Extension(s,id).ok);
 Object.assign(s.player,{x:c.x-2,z:c.z});assert.ok(g.withdrawCrate(s,'pose-2').ok);
 const final=g.serialize(s);assert.equal(g.serialize(g.restore(final)!),final);
});
test('J3 reversible closed west door is not a permanent access veto',()=>{
 const {s,c,id}=guardedCrate(true);assert.ok(g.attachJ3Extension(s,id).ok);
 Object.assign(s.player,{x:c.x-2,z:c.z});assert.equal(g.withdrawCrate(s,'pose-2').ok,false);assert.equal(g.footInteraction(s).kind,'porte');assert.ok((g.act(s) as {ok:boolean}).ok);assert.ok(g.withdrawCrate(s,'pose-2').ok);
});
test('J3 cannot expand into protected refuge reservation while parent and ramp legal',()=>{
 for(const pose of [{x:-15.207952441368253,z:9.868002121336758,a:Math.PI/2},{x:-3.493117699865252,z:-12.963840732583776,a:Math.PI}]){
  const {s,id}=camp(42,pose),before=g.serialize(s);assert.equal(g.previewJ3Extension(s,id).why,'Zone protégée ou accès d’extension obstrué');
  assert.equal(g.attachJ3Extension(s,id).ok,false);assert.equal(g.serialize(s),before);
 }
});
test('J3 extension itself refused at paid cap, removal refund once, old parent closed again',()=>{
 const [seed,pose]=poses[0],{s,id}=camp(seed,pose);assert.ok(g.attachJ3Extension(s,id).ok);
 assert.ok(g.removeJ3Extension(s,id).ok);const removed=g.serialize(s);assert.equal(g.removeJ3Extension(s,id).ok,false);assert.equal(g.serialize(s),removed);
 s.bag={bois:1000,pierre:1000,fibre:100,baies:0};
 outer:for(let x=-40;x<=40;x+=2.5)for(let z=-40;z<=40;z+=2.5){
  if(s.buildings.length===98)break outer;
  const p={x,z};if(g.constructionGround(s,x,z)<.5||g.dist(p,pose)<7||g.dist(p,s.rack)<5||g.dist(p,s.shelter)<5)continue;
  Object.assign(s.player,p);g.place(s,'feu',p,0);
 }
 assert.equal(s.buildings.length,98);Object.assign(s.player,worldPoint(pose,1.35,.75));const raw=g.serialize(s);
 assert.equal(g.attachJ3Extension(s,id).ok,false);assert.equal(g.serialize(s),raw);
 Object.assign(s.player,worldPoint(pose,0,-2.65));const d=worldPoint({...pose,x:0,z:0},0,1);
 for(let i=0;i<100;i++)g.step(s,1/60,d);
 assert.equal(s.j2!.on?.part,'deck');assert.ok(g.dist(s.player,pose)<=.37+1e-8);
});
test('J3 real coastal departure preserves canonical prefix and does not block historic dock',()=>{
 const [seed,pose]=poses[0],{s,id}=camp(seed,pose);assert.ok(g.attachJ3Extension(s,id).ok);
 s.t=1200;s.dawn=true;s.axe=true;s.visits.ruins=true;
 Object.assign(s.player,s.chart.docks.home.land);g.discover(s);
 const session=clochesSession(s);assert.ok(interactClochesSession(session).ok);
 const berth=s.chart.docks.home.berth,a0=Math.atan2(berth.z,berth.x);
 const ring=Array.from({length:36},(_,i)=>{const a=a0+i*Math.PI/18,r=g.radiusAt(s.seed,a)+5;return {x:r*Math.cos(a),z:r*Math.sin(a)};});
 const west=ring.reduce((i,p,k)=>p.x<ring[i].x?k:i,0);for(const p of [...ring.slice(0,west+1),{x:-79,z:0}])row(session,p);
 const raw=saveClochesSession(session),j=JSON.parse(raw);assert.deepEqual(j.requires,['coastal-home.v1',g.CONSTRUCTION_J2_CAPABILITY,g.CONSTRUCTION_J3_CAPABILITY]);
 assert.equal(saveClochesSession(readClochesSession(raw)!),raw);j.requires.reverse();assert.equal(readClochesSession(JSON.stringify(j)),null);
});
