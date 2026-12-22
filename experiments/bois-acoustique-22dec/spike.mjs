import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {pathToFileURL} from 'node:url';
import path from 'node:path';
import {stripTypeScriptTypes} from 'node:module';
import {performance} from 'node:perf_hooks';
const base=path.resolve('src'),file=path.join(base,'world.ts');
const real=await import(pathToFileURL(file).href);
const nativeText=readFileSync(file,'utf8');
const overlay=nativeText.replace(/from\s+(['"])(\.\/[^'"]+)\1/g,(m,q,p)=>'from '+JSON.stringify(pathToFileURL(path.resolve(base,p)).href))+'\nexport {move as labMove, wallBetween as labWallBetween, stoneBetween as labStoneBetween, furnitureBetween as labFurnitureBetween, terrainWalkable as labTerrainWalkable, insideSolid as labInsideSolid, buildingBodies as labBodies, buildingFrame as labFrame};';
const w=await import('data:text/javascript;base64,'+Buffer.from(stripTypeScriptTypes(overlay)).toString('base64'));
const {CREATURE_CLEARANCE,PLAYER_CLEARANCE,lineBlocked}=await import(pathToFileURL(path.join(base,'solides.ts')).href);
const D=(a,b)=>Math.hypot(a.x-b.x,a.z-b.z);
const point=(p,x,z)=>({x:p.x+x,z:p.z+z});
function worldAt(seed,offset={x:-2,z:-3}){
 const s=real.newWorld(seed);Object.assign(s.player,point(s.spawn,offset.x,offset.z),{hp:100,stamina:100,temp:80});
 assert.ok(real.walkingHeight(s,s.player.x,s.player.z)>.36);
 assert.equal(w.labInsideSolid(s,s.player,PLAYER_CLEARANCE),false);
 return s;
}
function create(s){
 return {s,actor:{...point(s.spawn,0,3)},events:[],clock:0,memory:null,mode:'idle',lastMove:-Infinity,inspection:0,rest:0,visited:[]};
}
function received(a,p,strength){
 const actor=a.actor,blocked=a.s.buildings.some(b=>(b.kind==='mur'||b.kind==='porte')&&w.labBodies(b).some(body=>{const f=w.labFrame(b,b.kind,b.a);return lineBlocked(body,f.local(actor),f.local(p));}));
 const stone=w.labStoneBetween(a.s,actor,p),furniture=w.labFurnitureBetween(a.s,actor,p);
 return {level:strength/(1+D(actor,p))*(blocked?.35:1)*(stone?.4:1)*(furniture?.7:1),blocked,stone:!!stone,furniture:!!furniture};
}
function emit(a,kind,p,strength){
 if(!Number.isFinite(p.x+p.z+strength)||strength<=0||D(a.s.spawn,p)>25)return;
 const e={kind,x:p.x,z:p.z,at:a.clock,strength:Math.min(strength,12),...received(a,p,strength)};
 // Bounded ledger only, memory selects the most recent audible world event.
 a.events.push(e);if(a.events.length>16)a.events.shift();
 if(e.level>=1&&a.rest<=0){
  a.memory={x:e.x,z:e.z,expire:a.clock+10,kind:e.kind};a.mode='investigate';a.inspection=0;
 }
}
function tick(a,dt){
 if(!Number.isFinite(dt)||dt<=0||dt>.25)return false;
 a.clock+=dt;
 if(a.rest>0){a.rest=Math.max(0,a.rest-dt);if(!a.rest)a.mode='idle';return true;}
 if(!a.memory){a.mode='idle';return true;}
 if(a.clock>=a.memory.expire){a.memory=null;a.mode='rest';a.rest=2.5;return true;}
 const d=D(a.actor,a.memory);
 if(d<=.35){
  if(a.mode!=='inspect'){a.visited.push({x:a.actor.x,z:a.actor.z,source:{...a.memory}});if(a.visited.length>4)a.visited.shift();a.mode='inspect';a.inspection=1.1;}
  a.inspection-=dt;
  if(a.inspection<=0){a.memory=null;a.mode='rest';a.rest=2.5;}
  return true;
 }
 const dx=(a.memory.x-a.actor.x)/d,dz=(a.memory.z-a.actor.z)/d,run=Math.min(d,1.8*dt);
 w.labMove(a.s,a.actor,dx*run,dz*run);
 return true;
}
function step(a,dt,dir,sprint=false){
 if(!Number.isFinite(dt)||dt<=0||dt>.25||!dir||!Number.isFinite(dir.x+dir.z))return false;
 const before={x:a.s.player.x,z:a.s.player.z},onLand=!real.atSea(a.s);
 real.step(a.s,dt,dir,sprint);
 const moved=D(a.s.player,before),speed=moved/dt;
 if(onLand&&moved>.025&&a.clock-a.lastMove>=.22){
  emit(a,speed>5.3?'sprint':'pas',a.s.player,speed>5.3?9:Math.min(1.2,speed*.3));a.lastMove=a.clock;
 }
 return tick(a,dt);
}
function gather(a){
 const resource=real.reach(a.s),r=real.gather(a.s);
 if(r.ok&&resource)emit(a,'outil',a.s.player,8);
 return r;
}
function place(a,kind,p,angle){
 const before=a.s.buildings.length,r=real.place(a.s,kind,p,angle);
 if(r.ok&&a.s.buildings.length===before+1){const b=a.s.buildings.at(-1);emit(a,'pose',b,12);}
 return r;
}
function act(a){
 const f=real.footInteraction(a.s),door=f.kind==='porte'?f.building:null,old=!!door?.doorOpen;
 const r=real.act(a.s);
 if(door&&r&&typeof r==='object'&&r.ok&&old!==!!door.doorOpen)emit(a,'porte',door,4);
 return r;
}
function save(a){return JSON.stringify({magic:'CHARPENTES-LAB-1',native:real.serialize(a.s),actor:a.actor,clock:a.clock,memory:a.memory,mode:a.mode,lastMove:Number.isFinite(a.lastMove)?a.lastMove:null,inspection:a.inspection,rest:a.rest,events:a.events,visited:a.visited});}
function load(raw){
 try{const j=JSON.parse(raw);if(j.magic!=='CHARPENTES-LAB-1')return null;const s=real.restore(j.native);
 if(!s||real.serialize(s)!==j.native||!j.actor||![j.actor.x,j.actor.z].every(Number.isFinite)||real.walkingHeight(s,j.actor.x,j.actor.z)<.30||w.labInsideSolid(s,j.actor,CREATURE_CLEARANCE)||!Number.isFinite(j.clock)||j.clock<0||!['idle','investigate','inspect','rest'].includes(j.mode)||!Number.isFinite(j.rest)||j.rest<0||j.rest>2.5||!Number.isFinite(j.inspection)||j.inspection<-.25||j.inspection>1.1||!Array.isArray(j.events)||j.events.length>16||!Array.isArray(j.visited)||j.visited.length>4)return null;
 if(j.memory!==null&&(![j.memory.x,j.memory.z,j.memory.expire].every(Number.isFinite)||j.memory.expire<j.clock||j.memory.expire>j.clock+10||D(s.spawn,j.memory)>25||!['pas','sprint','outil','pose','porte'].includes(j.memory.kind)))return null;
 if(j.events.some(e=>!e||!['pas','sprint','outil','pose','porte'].includes(e.kind)||![e.x,e.z,e.at,e.strength,e.level].every(Number.isFinite)||e.at<0||e.at>j.clock||e.strength<=0||e.strength>12||e.level<0||D(s.spawn,e)>25))return null;
 return {...j,s,lastMove:j.lastMove===null?-Infinity:j.lastMove};
 }catch{return null;}
}
const api={create,step,tick,gather,place,act,save,load,received};
let results=[]; const historical=JSON.parse(readFileSync('tests/fixtures/premier-poisson-etats.json','utf8'));for(const raw of Object.values(historical))assert.equal(real.serialize(real.restore(raw)),raw);
for(const seed of [42,317]){
 const s=worldAt(seed),a=api.create(s),oldNative=real.serialize(s);
 assert.ok(real.walkingHeight(s,a.actor.x,a.actor.z)>.36);assert.equal(w.labInsideSolid(s,a.actor,CREATURE_CLEARANCE),false);
 const idle=api.create(worldAt(seed));
 for(let i=0;i<20;i++)api.step(idle,.025,{x:1,z:0},false);
 assert.equal(idle.memory,null);assert.ok(idle.events.length>0&&idle.events.every(e=>e.kind==='pas'));
 for(let i=0;i<20;i++)api.step(a,.025,{x:1,z:0},true);
 assert.ok(a.events.some(e=>e.kind==='sprint'),'actual sprint should create spatial stimulus');
 assert.ok(a.memory,'audible sprint should be heard');
 const P={x:a.memory.x,z:a.memory.z},sourceEvent=a.events.find(e=>e.x===P.x&&e.z===P.z);
 assert.ok(sourceEvent&&sourceEvent.kind==='sprint');
 const saved=api.save(a),copy=api.load(saved);assert.ok(copy);assert.equal(api.save(copy),saved);assert.equal(real.restore(saved),null);
 // Move quietly away using actual native movement. The creature must locate old source.
 for(let i=0;i<72;i++)api.step(a,.025,{x:-1,z:0},false);
 const Q={x:s.player.x,z:s.player.z};
 assert.ok(D(P,Q)>4,'player must actually leave source');
 assert.deepEqual({x:a.memory.x,z:a.memory.z},P);
 for(let i=0;i<160;i++){api.step(a,.025,{x:0,z:0},false);if(a.visited.length)break;}
 assert.ok(a.visited.length,'listener did not reach source');
 const visit=a.visited[0];assert.ok(D(visit,P)<=1);assert.ok(D(visit,Q)>3);
 for(let i=0;i<200;i++)api.step(a,.025,{x:0,z:0},false);
 assert.equal(a.memory,null);assert.equal(a.mode,'idle');
 const bad=JSON.parse(saved);bad.memory.x=Infinity;assert.equal(api.load(JSON.stringify(bad)),null);
 const quiet=api.save(a);assert.equal(api.step(a,NaN,{x:1,z:0},true),false);assert.equal(api.save(a),quiet);
 assert.ok(a.events.length<=16);
 // Real door and bench, paid from equivalent fixture.
 const doorFixture=open=>{
  const ds=worldAt(seed,{x:0,z:-1.5}),base=ds.spawn;
  ds.bag.bois=20;ds.bag.pierre=10;ds.bag.fibre=10;
  const setup=api.create(ds);
  assert.ok(api.place(setup,'etabli',point(base,-2.5,-1.8),0).ok);
  assert.ok(api.place(setup,'porte',point(base,0,0),0).ok);
  assert.ok(setup.events.some(e=>e.kind==='pose'&&D(e,base)<.01));assert.deepEqual(ds.bag,{bois:11,pierre:8,fibre:7,baies:0});
  if(open){assert.ok(api.act(setup).ok);assert.equal(ds.buildings.at(-1).doorOpen,true);assert.ok(setup.events.some(e=>e.kind==='porte'));}
  return api.create(ds); // new identical independent listener after setup, not reset mid trial.
 };
 const closed=doorFixture(false),open=doorFixture(true);
 const forget=doorFixture(false);assert.ok(api.act(forget).ok);assert.ok(api.act(forget).ok); // real door opening/closing at same stance
 // A real noisy wall placement at a reachable, blocked location can trigger investigation; selected door closure itself only 4, below threshold at distance. Use a separate fixture with a paid closed door pose.
 const fs=worldAt(seed,{x:0,z:-1.5});fs.bag.bois=20;fs.bag.fibre=10;fs.bag.pierre=10;const trapped=api.create(fs);
 assert.ok(api.place(trapped,'etabli',point(fs.spawn,-2.5,-1.8),0).ok);assert.ok(api.place(trapped,'porte',point(fs.spawn,0,0),0).ok);assert.ok(trapped.memory);const blockedMemory={...trapped.memory};for(let i=0;i<420;i++)api.step(trapped,.025,{x:0,z:0},false);assert.equal(trapped.memory,null);assert.equal(trapped.mode,'rest');assert.ok(D(trapped.actor,blockedMemory)>.35);for(let i=0;i<20;i++)api.step(trapped,.025,{x:1,z:0},true);assert.equal(trapped.mode,'rest');assert.equal(trapped.memory,null);
 for(let i=0;i<20;i++){api.step(closed,.025,{x:0,z:-1},true);api.step(open,.025,{x:0,z:-1},true);}
 const ec=closed.events.find(e=>e.kind==='sprint'),eo=open.events.find(e=>e.kind==='sprint');
 assert.ok(ec&&eo);assert.ok(ec.blocked&&!eo.blocked);
 assert.ok(ec.level<1&&eo.level>=1);
 assert.equal(closed.memory,null);assert.ok(open.memory);
 assert.equal(w.labWallBetween(closed.s,closed.actor,closed.s.player)?.kind,'porte');
 assert.equal(w.labWallBetween(open.s,open.actor,open.s.player),undefined);
 // closed native collision: creature movement cannot tunnel through door.
 const c={...point(closed.s.spawn,0,1.5)};for(let i=0;i<50;i++)w.labMove(closed.s,c,0,-.08);
 assert.ok(c.z>closed.s.spawn.z,'native door blocks center traversal');
 const stuck={...point(closed.s.spawn,0,-.65)};closed.s.player.x=stuck.x;closed.s.player.z=stuck.z; // isolated collision stimulus fixture, not a result pose
 const e0=closed.events.length;
 for(let i=0;i<20;i++)api.step(closed,.025,{x:0,z:1},true);
 assert.ok(closed.events.slice(e0).every(e=>e.kind!=='sprint'),'blocked sprint falsely heard');
 const ledger=api.create(worldAt(seed));for(let i=0;i<320;i++)api.step(ledger,.025,{x:i%40<20?1:-1,z:0},false);assert.equal(ledger.events.length,16);assert.equal(ledger.memory,null);
 const rocks=real.newWorld(seed),rA=api.create(rocks);rA.actor=point(rocks.ruins,0,2.4);const stoneProbe=api.received(rA,point(rocks.ruins,0,-2.4),9);assert.equal(stoneProbe.stone,true);assert.ok(stoneProbe.level<1);
 const n=real.newWorld(seed);const node=n.nodes.find(n=>n.left>0&&n.kind==='bois');assert.ok(node);
 Object.assign(n.player,{x:node.x+.6,z:node.z});
 const g=api.create(n);const gr=api.gather(g);assert.ok(gr.ok);assert.ok(g.events.some(e=>e.kind==='outil'&&D(e,n.player)<1e-8));
 n.player.stamina=0;const len=g.events.length;assert.equal(api.gather(g).ok,false);assert.equal(g.events.length,len);
 const old=api.save(g);const badPlace=api.place(g,'mur',{x:NaN,z:0},0);assert.equal(badPlace.ok,false);assert.equal(api.save(g),old);
 results.push({seed,P,Q,visit:{x:visit.x,z:visit.z},sourceToVisit:D(visit,P),playerToVisit:D(visit,Q),closed:ec.level,open:eo.level,closedBlocked:c.z-closed.s.spawn.z,tool:gr.why,steps:idle.events.length,syntheticPreDiscoverRoundtrip:real.serialize(real.restore(oldNative))===oldNative,legacyFixturesExact:true,forgotBlocked:trapped.clock,ledger:ledger.events.length,stoneProbe:stoneProbe.level});
}
console.log(JSON.stringify(results,null,2));