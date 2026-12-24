import {test} from 'node:test';
import assert from 'node:assert/strict';
import {newWorld,stock,step,discover,place,constructionGround,walkingHeight,playerFootHeight,placeJ2Kit,attachJ2Ramp,removeJ2,serialize,restore,CONSTRUCTION_J2_CAPABILITY} from '../src/world.ts';
import {worldPoint,J2} from '../src/construction-elevation.ts';

for(const [seed,pose] of [[42,{x:-20,z:9,a:3*Math.PI/2}],[233,{x:-25,z:18,a:Math.PI}]] as const)test('J2 native real ascent, save, descent '+seed,()=>{
 const s=newWorld(seed);
 s.atelier={...stock(s),bench2:true,planche:10,corde:10};
 s.bag={bois:50,pierre:50,fibre:20,baies:0};
 Object.assign(s.player,worldPoint(pose,0,-2.65));
 discover(s);
 const old=serialize(s);
 assert.equal(serialize(restore(old)!),old);
 assert.equal(placeJ2Kit(s,pose).ok,true);
 const id=s.j2!.kits[0].id;
 assert.equal(attachJ2Ramp(s,id).ok,true);
 const forward=worldPoint({...pose,x:0,z:0},0,1);
 const back={x:-forward.x,z:-forward.z};
 let y=playerFootHeight(s);
 let sawRamp=false;
 for(let i=0;i<32;i++){
   step(s,1/60,forward);
   const next=playerFootHeight(s);assert.ok(Math.abs(next-y)<.09);y=next;
   if(s.j2!.on?.part==='ramp'){
     sawRamp=true;
     const raw=serialize(s);assert.equal(serialize(restore(raw)!),raw);
   }
 }
 assert.ok(sawRamp);assert.equal(s.j2!.on?.part,'deck');
 assert.ok(Math.abs(y-constructionGround(s,pose.x,pose.z)-J2.rise)<1e-8);
 assert.ok(walkingHeight(s,s.player.x,s.player.z)<y-.5);
 const deck=serialize(s);assert.equal(serialize(restore(deck)!),deck);
 const hacked=JSON.parse(deck);hacked.requires=hacked.requires.filter((r:string)=>r!==CONSTRUCTION_J2_CAPABILITY);
 assert.equal(restore(JSON.stringify(hacked)),null);
 assert.equal(removeJ2(s,id,'ramp').ok,false);
 assert.equal(removeJ2(s,id,'kit').ok,false);
 for(let i=0;i<32;i++)step(s,1/60,back);
 assert.equal(s.j2!.on,undefined);
 assert.equal(removeJ2(s,id,'kit').ok,false);
 assert.equal(removeJ2(s,id,'ramp').ok,true);
 assert.equal(removeJ2(s,id,'kit').ok,true);
 assert.equal(s.j2,undefined);
 assert.equal(s.bag.bois,50);assert.equal(s.bag.pierre,50);assert.equal(s.atelier!.corde,10);assert.equal(s.atelier!.planche,10);
 assert.ok(!serialize(s).includes(CONSTRUCTION_J2_CAPABILITY));
});

function fixture(){
 const s=newWorld(233),pose={x:-25,z:18,a:Math.PI};
 s.atelier={...stock(s),bench2:true,planche:10,corde:10};
 s.bag={bois:50,pierre:50,fibre:20,baies:0};
 Object.assign(s.player,worldPoint(pose,0,-2.65));discover(s);
 return {s,pose};
}
test('J2 paid separate ramp, no side entry or underpass, guardrails and honest reservation',()=>{
 const {s,pose}=fixture();
 const forward=worldPoint({...pose,x:0,z:0},0,1);
 const side=worldPoint({...pose,x:0,z:0},1,0);
 assert.ok(placeJ2Kit(s,pose).ok);
 const id=s.j2!.kits[0].id;
 assert.equal(s.bag.bois,43);assert.equal(s.bag.pierre,47);
 assert.equal(s.atelier!.planche,8);assert.equal(s.atelier!.corde,9);
 assert.equal(place(s,'mur',worldPoint(pose,0,-1.5),pose.a).ok,false);
 for(let i=0;i<45;i++)step(s,1/60,forward);
 assert.equal(s.j2!.on,undefined);
 assert.ok(Math.hypot(s.player.x-pose.x,s.player.z-pose.z)>=1.039);
 Object.assign(s.player,worldPoint(pose,0,-2.65));discover(s);
 assert.ok(attachJ2Ramp(s,id).ok);
 assert.equal(s.bag.bois,40);assert.equal(s.atelier!.corde,8);
 const paid=serialize(s);assert.equal(attachJ2Ramp(s,id).ok,false);assert.equal(serialize(s),paid);
 // Start off the ramp, not inside it; lateral entry must stop against its envelope.
 Object.assign(s.player,worldPoint(pose,-1.25,-1.5));discover(s);
 for(let i=0;i<30;i++)step(s,1/60,side);
 assert.equal(s.j2!.on,undefined);
 // Actual approach, ascent then side railing.
 Object.assign(s.player,worldPoint(pose,0,-2.65));discover(s);
 for(let i=0;i<32;i++)step(s,1/60,forward);
 assert.equal(s.j2!.on?.part,'deck');
 const start=playerFootHeight(s);
 for(let i=0;i<40;i++)step(s,1/60,side,true);
 assert.equal(s.j2!.on?.part,'deck');assert.equal(playerFootHeight(s),start);
 assert.ok(Math.hypot(s.player.x-pose.x,s.player.z-pose.z)<.55);
 const raw=serialize(s),mutate=(f:(j:any)=>void)=>{const j=JSON.parse(raw);f(j);assert.equal(restore(JSON.stringify(j)),null);};
 mutate(j=>delete j.j2.on);
 mutate(j=>j.j2.on.id='pose-999');
 mutate(j=>delete j.j2.kits[0].ramp);
 mutate(j=>j.j2.kits[0].y=3);
 mutate(j=>j.j2.kits[0].variant='Pilotis070');
 mutate(j=>j.j2.kits[0].x+=20);
 mutate(j=>j.requires.push(CONSTRUCTION_J2_CAPABILITY));
});
test('J2 invalid or protected ground and stock are transactional',()=>{
 const {s,pose}=fixture();
 const expectRefused=(p:typeof pose)=>{const before=serialize(s);assert.equal(placeJ2Kit(s,p).ok,false);assert.equal(serialize(s),before);};
 s.bag.bois=0;expectRefused(pose);s.bag.bois=50;
 expectRefused({...pose,a:NaN});
 const dock=s.chart.docks.home.land;Object.assign(s.player,dock);discover(s);expectRefused({...dock,a:0});
 Object.assign(s.player,worldPoint(pose,0,-2.65));discover(s);
 s.region='shoal';expectRefused(pose);s.region='home';
 assert.ok(placeJ2Kit(s,pose).ok);
 s.atelier!.planche=99;const before=serialize(s);
 assert.equal(removeJ2(s,s.j2!.kits[0].id,'kit').ok,false);assert.equal(serialize(s),before);
});

import {readFileSync} from 'node:fs';
import {readClochesSession,saveClochesSession} from '../src/cloches-session.ts';
for(const [version,file] of [[7,'fours-ancien-dans-four.v7.json'],[8,'cloches-retour-neutre.v8.json'],[9,'fours-abri-neutre.v9.json']] as const)test('J2 home kit survives historical Cloches envelope v'+version,()=>{
 const old=readFileSync(new URL('./fixtures/'+file,import.meta.url),'utf8');
 const session=readClochesSession(old)!;assert.equal(saveClochesSession(session),old);
 const s=newWorld(42),pose={x:-20,z:9,a:3*Math.PI/2};s.atelier={...stock(s),bench2:true,corde:10,planche:10};
 s.bag={bois:50,pierre:50,fibre:20,baies:0};Object.assign(s.player,worldPoint(pose,0,-2.65));discover(s);
 assert.ok(placeJ2Kit(s,pose).ok);assert.ok(attachJ2Ramp(s,s.j2!.kits[0].id).ok);
 const w=session.world;w.atelier={...stock(w),bench2:true};w.j2={kits:[{...s.j2!.kits[0],id:'pose-'+ ++w.serial}]};
 const raw=saveClochesSession(session);assert.equal(JSON.parse(raw).version,version);
 assert.equal(JSON.parse(raw).requires.at(-1),CONSTRUCTION_J2_CAPABILITY);
 assert.equal(saveClochesSession(readClochesSession(raw)!),raw);
 const bad=JSON.parse(raw);bad.requires.pop();assert.equal(readClochesSession(JSON.stringify(bad)),null);
});
