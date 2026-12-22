import assert from 'node:assert/strict';
import {pathToFileURL} from 'node:url';
import path from 'node:path';
const w=await import(pathToFileURL(path.resolve('src/world.ts')).href);
const nav=await import(pathToFileURL(path.resolve('src/navigation.ts')).href);
import {readFileSync} from 'node:fs';
import {performance} from 'node:perf_hooks';
import {stripTypeScriptTypes} from 'node:module';
function patch(source){
 const edit=(a,b)=>{assert.equal(source.split(a).length,2,'patch context exact');source=source.replace(a,b);};
 edit('onLandBlocked?:()=>void,','onLandBlocked?:()=>void,\n  localCurrent?: (point:NavPoint)=>NavPoint,');
 edit('if (Math.abs(speed) < 1e-8) { speed = 0; continue; }','if (Math.abs(speed) < 1e-8) speed = 0;\n    const current = localCurrent?.({x,z});\n    const magnitude = current && finitePoint(current) ? Math.hypot(current.x,current.z) : 0;\n    const ratio = magnitude > 1.2 ? 1.2 / magnitude : 1;\n    const cx = magnitude ? current!.x * ratio : 0, cz = magnitude ? current!.z * ratio : 0;\n    if (speed === 0 && cx === 0 && cz === 0) continue;');
 edit('x: x + (Math.sin(heading) * speed + localDrift.x * drift) * h,','x: x + (Math.sin(heading) * speed + localDrift.x * drift + cx) * h,');
 edit('z: z + (Math.cos(heading) * speed + localDrift.z * drift) * h,','z: z + (Math.cos(heading) * speed + localDrift.z * drift + cz) * h,');
 return source;
}

const source=patch(readFileSync('src/navigation.ts','utf8'));
const currentNav=await import('data:text/javascript;base64,'+Buffer.from(stripTypeScriptTypes(source)).toString('base64'));
function makeAPI(){
 const finite=p=>p&&Number.isFinite(p.x)&&Number.isFinite(p.z), D=(a,b)=>Math.hypot(a.x-b.x,a.z-b.z);
 const wrap=a=>Math.atan2(Math.sin(a),Math.cos(a)), clamp=(v,m)=>Math.max(-m,Math.min(m,v));
 const result=(ok,why,id)=>({ok,why,...(id===undefined?{}:{id})});
 const center=world=>({x:world.chart.docks.shoal.land.x-4.4,z:world.chart.docks.shoal.land.z});
 function ports(world){return {radiusAt:()=>0,heightAt:()=>0,isLand:p=>w.worldHeight(world.seed,p.x,p.z)>0,canDock:()=>true};}
 function wet(world,p,r=.12){
  return finite(p)&&[p,{x:p.x-r,z:p.z},{x:p.x+r,z:p.z},{x:p.x,z:p.z-r},{x:p.x,z:p.z+r}]
   .every(q=>w.worldHeight(world.seed,q.x,q.z)===0);
 }
 function create(world,phase){
  if(phase!==1&&phase!==-1)throw Error('phase');
  const c=center(world), delta=(world.seed%11)*.03,fish=Array.from({length:8},(_,id)=>{
   const a=id*Math.PI/4+delta;
   return {id,status:'free',x:c.x+.45*Math.cos(a),z:c.z+.45*Math.sin(a),vx:0,vz:0};
  });
  assert.ok(fish.every(f=>wet(world,f)),'spawn wet');
  return {world,phase,fish,held:null,net:null};
 }
 function current(a,p){
  // Same optional independent vector as previous overlay; local new field near this site.
  const c=center(a.world),d=D(c,p),berth=a.world.chart.docks.shoal.berth;
  const f=Math.min(1,Math.max(0,(6-d)/4),Math.max(0,(D(p,berth)-.9)/1.2));
  return {x:0,z:a.phase*.6*f};
 }
 function navStep(a,dt,helm){
  return currentNav.stepNavigation(a.world.chart,ports(a.world),a.world.nav,dt,helm,{wind:0,storm:0},a.world.chart.side,undefined,p=>current(a,p));
 }
 function advanceBoat(a,dt,helm){
  a.world.nav=navStep(a,dt,helm);
  if(a.world.nav.mode==='sailing')Object.assign(a.world.player,{x:a.world.nav.x,z:a.world.nav.z,a:a.world.nav.heading});
  return a.world.nav;
 }
 function hullDistance(p,boat){
  const u=Math.sin(boat.heading),v=Math.cos(boat.heading),dx=p.x-boat.x,dz=p.z-boat.z;
  const f=dx*u+dz*v,l=dx*v-dz*u;
  const px=clamp(l,.806874335),pz=Math.max(-1.751113534,Math.min(1.975621343,f));
  const ax=l-px,az=f-pz,dist=Math.hypot(ax,az);
  if(dist>1e-8)return {dist,x:ax/dist*v+az/dist*u,z:-ax/dist*u+az/dist*v};
  const faces=[{dist:l+.806874335,x:-v,z:u},{dist:.806874335-l,x:v,z:-u},{dist:f+1.751113534,x:-u,z:-v},{dist:1.975621343-f,x:u,z:v}].sort((a,b)=>a.dist-b.dist);
  return {...faces[0],dist:-faces[0].dist};
 }
 function tick(a,dt){
  if(!Number.isFinite(dt)||dt<0||dt>1)return false;
  const n=Math.max(1,Math.ceil(dt/.1)),h=dt/n,c=center(a.world);
  for(let i=0;i<n;i++){
   const free=a.fish.filter(f=>f.status==='free'),old=free.map(f=>({...f}));
   for(const [j,f] of free.entries()){
    const p=old[j];let x=(c.x-p.x)*1.5,z=(c.z-p.z)*1.5;
    let cx=0,cz=0;
    for(const q of old){if(q.id===p.id)continue;const d=D(p,q);cx+=q.x-p.x;cz+=q.z-p.z;if(d>1e-6&&d<.30){x+=(p.x-q.x)/d*(.3-d)*2;z+=(p.z-q.z)/d*(.3-d)*2;}}
    if(old.length>1){x+=cx/(old.length-1)*.18;z+=cz/(old.length-1)*.18;}
    const field=current(a,p);x+=field.x;z+=field.z;
    if(a.world.nav.mode==='sailing'){
      const d=hullDistance(p,a.world.nav),r=Math.max(0,1.3-d.dist),pressure=Math.min(1.4,r*(.3+Math.abs(a.world.nav.speed)*.5));
      x+=d.x*pressure;z+=d.z*pressure;
    }
    const magnitude=Math.hypot(x,z),scale=magnitude>.9?.9/magnitude:1;
    const nx=p.x+x*scale*h,nz=p.z+z*scale*h,newP={x:nx,z:nz};
    // .09m maximum per substep, midpoint + endpoint water. Avoid increasing penetration.
    const boat=a.world.nav.mode==='sailing'?a.world.nav:null;
    const safe=!boat||hullDistance(newP,boat).dist>=Math.min(.10,hullDistance(p,boat).dist);
    if(wet(a.world,newP)&&wet(a.world,{x:(p.x+nx)/2,z:(p.z+nz)/2})&&safe){Object.assign(f,newP,{vx:x*scale,vz:z*scale});}
    else {f.vx=0;f.vz=0;}
   }
  }
  return true;
 }
 function reserved(a){return a.held!==null||a.world.carrelet?.caught===true;}
 function origin(a,mode){
  const s=a.world;
  if(mode==='shore'&&s.nav.mode==='moored'&&s.region==='shoal'&&w.walkingHeight(s,s.player.x,s.player.z)>.25)return {x:s.player.x,z:s.player.z,heading:s.player.a};
  if(mode==='boat'&&s.nav.mode==='sailing'&&Math.abs(s.nav.speed)<=.62)return {x:s.nav.x,z:s.nav.z,heading:s.nav.heading};
  return null;
 }
 function cast(a,mode,angle){
  if(reserved(a)||a.net)return result(false,'Poisson déjà gardé ou filet tendu');
  const o=origin(a,mode);if(!o||!Number.isFinite(angle)||Math.abs(wrap(angle-o.heading))>.20)return result(false,'Stance/orientation invalide');
  if(D(o,center(a.world))>6)return result(false,'Hors zone');
  const reach=mode==='boat'?2.45:2.8, p={x:o.x+Math.sin(angle)*reach,z:o.z+Math.cos(angle)*reach};
  if(!wet(a.world,p,.48))return result(false,'Filet hors eau');
  a.net={mode,x:p.x,z:p.z,ox:o.x,oz:o.z,angle};return result(true,'Filet tendu');
 }
 function close(a){
  const net=a.net;if(!net||reserved(a))return result(false,'Aucun filet libre');
  const o=origin(a,net.mode);
  if(!o||D(o,{x:net.ox,z:net.oz})>.25||Math.abs(wrap(o.heading-net.angle))>.20){a.net=null;return result(false,'Stance déplacée');}
  const fish=a.fish.filter(f=>f.status==='free'&&D(f,net)<=.48).sort((a,b)=>a.id-b.id)[0];
  a.net=null;
  if(!fish)return result(false,'Filet vide');
  fish.status='held';a.held=fish.id;return result(true,'Poisson gardé',fish.id);
 }
 function release(a){
  if(a.held===null||a.world.carrelet?.caught)return result(false,'Aucun poisson libre à relâcher');
  const f=a.fish.find(f=>f.id===a.held&&f.status==='held');
  const o=origin(a,'shore')??origin(a,'boat');
  if(!f||!o||D(o,f)>3.4||!wet(a.world,f))return result(false,'Retour à eau valide');
  f.status='free';a.held=null;return result(true,'Même poisson relâché',f.id);
 }
 function oldAct(a,action){
  if(a.held!==null&&(action==='lower-net'||action==='raise-net'))return result(false,'Réserve occupée');
  return w.useCarrelet(a.world,action);
 }
 function eat(a){
  if(a.held===null)return w.eatCarreletFish(a.world);
  if(a.world.carrelet?.caught)return result(false,'Conflit de réserve');
  const f=a.fish.find(f=>f.id===a.held&&f.status==='held');if(!f)return result(false,'Réserve invalide');
  // Delegate exact historical vitality/foyer rule on a transient shadow, never stored.
  const shadow={...a.world,player:{...a.world.player},carrelet:{...a.world.carrelet,caught:true}};
  const r=w.eatCarreletFish(shadow);if(!r.ok)return r;
  a.world.player.hp=shadow.player.hp;f.status='consumed';a.held=null;return r;
 }
 function save(a){return JSON.stringify({magic:'RECIF-LAB-1',native:w.serialize(a.world),phase:a.phase,fish:a.fish,held:a.held,net:a.net});}
 function load(raw){
  try{
   const j=JSON.parse(raw);
   if(j.magic!=='RECIF-LAB-1'||typeof j.native!=='string'||![1,-1].includes(j.phase)||!Array.isArray(j.fish)||j.fish.length!==8)return null;
   const world=w.restore(j.native);if(!world||w.serialize(world)!==j.native)return null;
   const ids=new Set();
   for(const f of j.fish){
    if(!Number.isInteger(f.id)||f.id<0||f.id>=8||ids.has(f.id)||!['free','held','consumed'].includes(f.status)||!finite(f)||!Number.isFinite(f.vx)||!Number.isFinite(f.vz)||Math.hypot(f.vx,f.vz)>.901||!wet(world,f)||D(f,center(world))>6)return null;
    ids.add(f.id);
   }
   const held=j.fish.filter(f=>f.status==='held');
   if(held.length>1||(held.length===1?j.held!==held[0].id:j.held!==null)||held.length&&world.carrelet?.caught)return null;
   const a={world,phase:j.phase,fish:j.fish,held:j.held,net:null};
   if(j.net!==null){if(!j.net||held.length||world.carrelet?.caught||!finite(j.net)||!Number.isFinite(j.net.ox)||!Number.isFinite(j.net.oz)||!Number.isFinite(j.net.angle))return null;
     const r=cast(a,j.net.mode,j.net.angle);
     if(!r.ok||JSON.stringify(a.net)!==JSON.stringify(j.net))return null;
   }
   return a;
  }catch{return null;}
 }
 return {create,tick,cast,close,release,eat,oldAct,save,load,ports,navStep,advanceBoat,current,hullDistance};
}
if(process.argv.includes('--red')){globalThis.banc={create:(world,phase)=>({world,phase,fish:Array.from({length:8},(_,id)=>({id,x:world.chart.docks.shoal.berth.x,z:world.chart.docks.shoal.berth.z}))}),tick:()=>{}};}else globalThis.banc=makeAPI();
const legacyRaw=JSON.parse(readFileSync('tests/fixtures/premier-poisson-etats.json','utf8'));
const ready=seed=>{const s=w.newWorld(seed);Object.assign(s,{t:1000,axe:true,dawn:true,shoalVisited:true,region:'shoal'});s.visits.ruins=true;s.nav={version:1,mode:'moored',dock:'shoal'};Object.assign(s.player,s.chart.docks.shoal.land,{temp:80,hp:100});return s;};
const dist=(a,b)=>Math.hypot(a.x-b.x,a.z-b.z);
const project=(s,p)=>s.chart.docks.shoal.land.x-p.x;
const api=globalThis.banc;
let results=[];for(const raw of Object.values(legacyRaw)){assert.equal(w.serialize(w.restore(raw)),raw);}
for(const seed of [42,317]){
 for(const phase of [-1,1]){
  const world=ready(seed), a=api.create(world,phase), b=api.create(ready(seed),phase);
  const old=a.fish.map(f=>({...f}));
  api.tick(a,1);
  assert.ok(a.fish.some((f,i)=>dist(f,old[i])>.15),'spatial school must actually move');
  // deterministic motion, same scene.
  api.tick(b,1);assert.deepEqual(a.fish,b.fish);
 }
}

for(const seed of [42,317]){
 const oppositeA=api.create(ready(seed),1),oppositeB=api.create(ready(seed),-1);api.tick(oppositeA,1);api.tick(oppositeB,1);
 const phaseDivergence=Math.max(...oppositeA.fish.map((f,i)=>dist(f,oppositeB.fish[i])));assert.ok(phaseDivergence>.2);results.push({seed,phaseDivergence});
 const badTime=api.save(oppositeA);assert.equal(api.tick(oppositeA,NaN),false);assert.equal(api.tick(oppositeA,-1),false);assert.equal(api.save(oppositeA),badTime);
 const world=ready(seed), a=api.create(world,1), d=world.chart.docks.shoal;
 const raw0=w.serialize(world);
 assert.equal(api.cast(a,'shore',NaN).ok,false);assert.equal(api.cast(a,'shore',Math.PI/2).ok,false);
 assert.equal(api.cast(a,'boat',-Math.PI/2).ok,false);
 assert.equal(w.serialize(world),raw0);
 for(let i=0;i<25;i++)w.step(world,1/60,{x:-1,z:0});
 assert.ok(w.walkingHeight(world,world.player.x,world.player.z)>.25);
 const before=a.fish.map(f=>({...f}));
 const c=api.cast(a,'shore',world.player.a);assert.ok(c.ok,c.why);
 const caught=api.close(a);assert.ok(caught.ok,caught.why);
 const id=a.held;assert.equal(a.fish.find(f=>f.id===id).status,'held');
 assert.equal(a.fish.filter(f=>f.status==='held').length,1);
 assert.equal(api.close(a).ok,false);
 assert.equal(api.cast(a,'shore',world.player.a).ok,false);
 assert.equal(api.eat(a).ok,false);
 const snap=api.save(a);let copy=api.load(snap);assert.ok(copy);assert.equal(api.save(copy),snap);
 assert.equal(w.restore(snap),null);
 assert.equal(api.oldAct(a,'lower-net').ok,false);assert.equal(api.oldAct(a,'raise-net').ok,false);if(seed===42){const bad=JSON.parse(snap);bad.native=legacyRaw.sainFoyer;assert.equal(api.load(JSON.stringify(bad)),null);}
 assert.equal(api.release(a).ok,true);assert.equal(a.held,null);assert.equal(a.fish.find(f=>f.id===id).status,'free');
 assert.equal(api.release(a).ok,false);
 assert.deepEqual(a.fish.filter(f=>f.status==='free').map(f=>f.id),before.map(f=>f.id));
 // second approach on boat actual launch and turning through native helm; no pose assignment
 const boatWorld=ready(seed), boat=api.create(boatWorld,-1);
 const launch=nav.launch(boatWorld.chart,api.ports(boatWorld),boatWorld.nav,boatWorld.player);assert.ok(launch.ok);
 boatWorld.nav=launch.state;Object.assign(boatWorld.player,{x:launch.state.x,z:launch.state.z,a:launch.state.heading});
 const boatPoseBefore={...boatWorld.nav};
 for(let i=0;i<Math.ceil(Math.PI/1.72/.025);i++){
  api.advanceBoat(boat,.025,{throttle:0,steer:1});
  if(i%4===0)api.tick(boat,.1);
 }
 assert.ok(Math.abs(boatWorld.nav.heading-Math.PI/2)<.15);
 const cb=api.cast(boat,'boat',boatWorld.nav.heading);assert.ok(cb.ok,cb.why);const boatRaw=api.save(boat);assert.equal(api.save(api.load(boatRaw)),boatRaw);
 const result=api.close(boat);assert.ok(result.ok,result.why);
 assert.ok(boat.held!==null);assert.equal(api.cast(boat,'shore',boatWorld.nav.heading).ok,false);
 assert.equal(api.eat(boat).ok,false);
 assert.equal(api.release(boat).ok,true);
 const dock=nav.tryDock(boatWorld.chart,api.ports(boatWorld),boatWorld.nav);assert.ok(dock.ok);const realDock=w.act(boatWorld);assert.ok(realDock.ok,realDock.why);assert.equal(boatWorld.nav.mode,'moored');
 results.push({seed,shore:id,boat:result.id,boatPoseBefore,boatPose:boatWorld.nav,bank:a.fish.length});
 // old actual native world state, real raise-net -> caught bool
 const oldWorld=w.restore(legacyRaw.banc);assert.ok(oldWorld);
 const mixed=api.create(oldWorld,1);
 assert.ok(api.oldAct(mixed,'raise-net').ok);assert.equal(oldWorld.carrelet.caught,true);
 assert.equal(api.cast(mixed,'shore',oldWorld.player.a).ok,false);
 assert.equal(api.load(api.save(mixed)).world.carrelet.caught,true);
 // Native fire and real healing for a new catch on shore, no healing at full HP.
 const healWorld=ready(seed);healWorld.bag.bois=3;healWorld.bag.pierre=3;
 assert.ok(w.place(healWorld,'feu',{x:healWorld.player.x+1,z:healWorld.player.z},0).ok);
 const h=api.create(healWorld,1);for(let i=0;i<25;i++)w.step(healWorld,1/60,{x:-1,z:0});
 assert.ok(api.cast(h,'shore',healWorld.player.a).ok);assert.ok(api.close(h).ok);
 assert.ok(w.warmth(healWorld).fire);
 assert.equal(api.eat(h).ok,false);const missingFire=api.create(ready(seed),1);for(let i=0;i<25;i++)w.step(missingFire.world,1/60,{x:-1,z:0});assert.ok(api.cast(missingFire,'shore',missingFire.world.player.a).ok);assert.ok(api.close(missingFire).ok);missingFire.world.player.hp=50;const beforeNoFire=api.save(missingFire);assert.equal(api.eat(missingFire).ok,false);assert.equal(api.save(missingFire),beforeNoFire);healWorld.player.hp=50;
 assert.ok(api.eat(h).ok);assert.equal(healWorld.player.hp,72);assert.equal(h.held,null);
 assert.equal(api.eat(h).ok,false);assert.equal(h.fish.filter(f=>f.status==='consumed').length,1);
 assert.equal(api.load(api.save(h)).fish.filter(f=>f.status==='consumed').length,1);
 const tampered=JSON.parse(api.save(h));tampered.fish[0].id=tampered.fish[1].id;assert.equal(api.load(JSON.stringify(tampered)),null);
 // Empty but physically valid cast from a genuine different stance.
 const emptyWorld=ready(seed),e=api.create(emptyWorld,1);
 for(let i=0;i<24;i++)w.step(emptyWorld,1/60,{x:0,z:1});
 for(let i=0;i<25;i++)w.step(emptyWorld,1/60,{x:-1,z:0});
 const emptyCast=api.cast(e,'shore',emptyWorld.player.a);
 assert.ok(emptyCast.ok,emptyCast.why);
 const empty=api.close(e);assert.equal(empty.ok,false);assert.equal(empty.why,'Filet vide');
 assert.equal(e.held,null);assert.equal(e.fish.filter(f=>f.status==='free').length,8);
 // Physical boat motion at near bank produces a different fish trajectory than same world stopped.
 const moving=api.create(ready(seed),1),still=api.create(ready(seed),1);
 for(const a of [moving,still]){
  const l=nav.launch(a.world.chart,api.ports(a.world),a.world.nav,a.world.player);assert.ok(l.ok);
  a.world.nav=l.state;Object.assign(a.world.player,{x:l.state.x,z:l.state.z,a:l.state.heading});
  for(let i=0;i<Math.ceil(Math.PI/1.72/.025);i++){api.advanceBoat(a,.025,{throttle:0,steer:1});if(i%4===0)api.tick(a,.1);}
 }
 const start={...moving.world.nav};
 for(let i=0;i<32;i++){
   api.advanceBoat(moving,.025,{throttle:.1,steer:0});api.advanceBoat(still,.025,{throttle:0,steer:0});
   if(i%4===0){api.tick(moving,.1);api.tick(still,.1);}
 }
 assert.ok(dist(start,moving.world.nav)>.2);
 const difference=Math.max(...moving.fish.map((f,i)=>dist(f,still.fish[i])));
 assert.ok(difference>.01,'actual moving boat changes fish trajectories '+difference);
 assert.ok(moving.fish.every(f=>w.worldHeight(seed,f.x,f.z)===0));
 results.push({seed,empty:empty.why,boatMove:dist(start,moving.world.nav),fishTrajectoryDifference:difference});
 const bench=api.create(ready(seed),1);const t=performance.now();
 for(let i=0;i<600;i++)api.tick(bench,.1);
 const cpu=performance.now()-t;assert.equal(bench.fish.length,8);assert.ok(bench.fish.every(f=>w.worldHeight(seed,f.x,f.z)===0&&f.status==='free'));results.push({seed,cpuMs600Ticks:cpu});
}
console.log(JSON.stringify(results,null,2));