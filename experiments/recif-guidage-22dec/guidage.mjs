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
  const shore=a.world.chart.docks.shoal.land,c={x:shore.x-9,z:shore.z},d=D(c,p),berth=a.world.chart.docks.shoal.berth;
  const f=Math.min(1,Math.max(0,(12-d)/6),Math.max(0,(D(p,berth)-.9)/1.2));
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
    const p=old[j],large=p.id>=4,home={x:c.x+.1,z:c.z+3};let x=large?p.vx*.18:(home.x-p.x)*1.5,z=large?p.vz*.18:(home.z-p.z)*1.5;
    let cx=0,cz=0;
    for(const q of old){if(q.id===p.id||(q.id>=4)!==large)continue;const d=D(p,q);cx+=q.x-p.x;cz+=q.z-p.z;if(d>1e-6&&d<.30){x+=(p.x-q.x)/d*(.3-d)*2;z+=(p.z-q.z)/d*(.3-d)*2;}}
    const same=old.filter(q=>(q.id>=4)===large).length;if(same>1){x+=cx/(same-1)*.18;z+=cz/(same-1)*.18;}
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

// Predetermined geometry from b7f0f4bc. No fish position edits after this fixture.
const q=globalThis.banc, DT=.025, total=40, targetLocal={x:-6,z:-5};
const distance=(a,b)=>Math.hypot(a.x-b.x,a.z-b.z);
const centroid=a=>{const f=a.fish.filter(f=>f.id>=4&&f.status==='free');return {x:f.reduce((n,p)=>n+p.x,0)/f.length,z:f.reduce((n,p)=>n+p.z,0)/f.length}};
const cap=n=>Math.max(-1,Math.min(1,n)), turn=a=>Math.atan2(Math.sin(a),Math.cos(a));
function fixture(seed,phase){
 const world=w.newWorld(seed);Object.assign(world,{t:1000,axe:true,dawn:true,shoalVisited:true,region:'shoal'});world.visits.ruins=true;world.nav={version:1,mode:'moored',dock:'shoal'};Object.assign(world.player,world.chart.docks.shoal.land,{temp:80,hp:100});
 const a=q.create(world,phase),d=world.chart.docks.shoal.land,loc=(x,z)=>({x:d.x+x,z:d.z+z});
 for(const f of a.fish){const o=f.id<4?loc(-4.3,3):loc(-11,4),i=f.id%4,ang=i*Math.PI/2+(seed%11)*.03;Object.assign(f,{x:o.x+.45*Math.cos(ang),z:o.z+.45*Math.sin(ang)});assert.equal(w.worldHeight(seed,f.x,f.z),0);}
 return a;
}
function startBoat(a){const l=nav.launch(a.world.chart,q.ports(a.world),a.world.nav,a.world.player);assert.ok(l.ok);a.world.nav=l.state;Object.assign(a.world.player,{x:l.state.x,z:l.state.z,a:l.state.heading});}
function fullHullWet(a){
 const b=a.world.nav;if(b.mode!=='sailing')return true;
 const u=Math.sin(b.heading),v=Math.cos(b.heading);
 for(let f=-1.751;f<1.977;f+=.20)for(let l=-.807;l<.808;l+=.20){
 const p={x:b.x+f*u+l*v,z:b.z+f*v-l*u};
 if(w.worldHeight(a.world.seed,p.x,p.z)>0||nav.reefBlocksDirectRoute(a.world.chart,p,{x:p.x+.001,z:p.z}))return false;
 }
 return true;
}
function steerTo(boat,goal,desired=null){
 const gap=distance(boat,goal);const angle=turn((desired===null?Math.atan2(goal.x-boat.x,goal.z-boat.z):desired)-boat.heading);
 return {throttle:Math.abs(angle)>.65?0:gap<.25?0:Math.min(.6,Math.max(.15,gap/4)),steer:cap(angle*2.8)};
}
function trial(seed,phase){
 const a=fixture(seed,phase),b=fixture(seed,phase),c=fixture(seed,phase),start=centroid(a),d=c.world.chart.docks.shoal.land,target={x:d.x+targetLocal.x,z:d.z+targetLocal.z};
 startBoat(b);startBoat(c);
 const approach=[{x:d.x-10,z:d.z+7},{x:d.x-14,z:d.z+7}];let stage=0,accepted=null,bad=null,badFishOverlap=0, maxDisp=0,maxDiffA=0,maxDiffB=0,maxIn=0,near=Infinity, trace=[];
 for(let i=0;i<total/DT;i++){
  // B maintains neutral observation, no pressure. If group nears, move directly away.
  let bgroup=centroid(b),bb=b.world.nav,bgap=distance(bb,bgroup);
  const bc=bgap<5?steerTo(bb,{x:bb.x+(bb.x-bgroup.x),z:bb.z+(bb.z-bgroup.z)}):{throttle:0,steer:0};
  q.advanceBoat(b,DT,bc);
  let group=centroid(c),boat=c.world.nav,cc;
  if(stage<approach.length){
   if(distance(boat,approach[stage])<1.6)stage++;
   if(stage<approach.length)cc=steerTo(boat,approach[stage]);
  }
  if(!cc){
   const dx=target.x-group.x,dz=target.z-group.z,dl=Math.max(.001,Math.hypot(dx,dz)),ux=dx/dl,uz=dz/dl;
   const rear={x:group.x-ux*2.9,z:group.z-uz*2.9},gap=distance(boat,rear);
   if(gap>1.0)cc=steerTo(boat,rear);
   else {
    const angle=Math.atan2(ux,uz),along=(boat.x-rear.x)*ux+(boat.z-rear.z)*uz;
    cc=steerTo(boat,{x:boat.x+ux,z:boat.z+uz},angle);
    cc.throttle=Math.abs(turn(angle-boat.heading))>.65?0:Math.max(0,Math.min(.30,.15-along*.2));
   }
  }
  q.advanceBoat(c,DT,cc);
  if(!fullHullWet(b)||!fullHullWet(c)){bad={time:(i+1)*DT,why:'hull geometry',b:b.world.nav,c:c.world.nav};break;}
  if(i%4===3){
   q.tick(a,.1);q.tick(b,.1);q.tick(c,.1);
   const p=centroid(c),pa=centroid(a),pb=centroid(b),dis=distance(start,p),da=distance(pa,p),db=distance(pb,p),count=c.fish.filter(f=>f.id>=4&&distance(f,target)<=2).length;
   if(b.fish.some(f=>f.id>=4&&q.hullDistance(f,b.world.nav).dist<1.3)){bad={time:(i+1)*DT,why:'B no longer non intrusive'};break;}
   if(c.fish.some(f=>f.id>=4&&q.hullDistance(f,c.world.nav).dist<0))badFishOverlap++;
   maxDisp=Math.max(maxDisp,dis);maxDiffA=Math.max(maxDiffA,da);maxDiffB=Math.max(maxDiffB,db);maxIn=Math.max(maxIn,count);near=Math.min(near,distance(p,target));
   if((i+1)%40===0)trace.push({time:(i+1)*DT,stage,c:{x:p.x-d.x,z:p.z-d.z},a:{x:pa.x-d.x,z:pa.z-d.z},b:{x:pb.x-d.x,z:pb.z-d.z},boat:{x:boat.x-d.x,z:boat.z-d.z},count,da,db,dis});
   if(!accepted&&count>=3&&dis>=5&&da>=3&&db>=3)accepted={time:(i+1)*DT,count,dis,da,db};
  }
 }
 for(const x of [a,b,c]){assert.equal(x.held,null);assert.equal(x.fish.length,8);assert.ok(x.fish.every(f=>f.status==='free'&&w.worldHeight(seed,f.x,f.z)===0));}
 return {seed,phase,accepted,bad,badFishOverlap,maxDisp,maxDiffA,maxDiffB,maxIn,near,trace};
}

if(process.argv.includes('--direct')){
let direct=[];
for(const seed of [42,317])for(const phase of [-1,1]){
 const a=fixture(seed,phase),world=a.world,d=world.chart.docks.shoal.land;
 // Move to actual dry inshore stance, with school advancing at same pace.
 for(let i=0;i<50;i++){w.step(world,1/60,{x:0,z:1});if(i%6===5)q.tick(a,.1);}
 for(let i=0;i<25;i++){w.step(world,1/60,{x:-1,z:0});if(i%6===5)q.tick(a,.1);}
 const cast=q.cast(a,'shore',world.player.a),r=cast.ok?q.close(a):cast;
 direct.push({seed,phase,local:{x:world.player.x-d.x,z:world.player.z-d.z},height:w.walkingHeight(world,world.player.x,world.player.z),cast,r,held:a.held});
 if(a.held!==null){const id=a.held;assert.ok(q.release(a).ok);assert.equal(a.fish.find(f=>f.id===id).status,'free');}
}
console.log(JSON.stringify(direct,null,2));
const raw=fixture(42,1);console.log('old LAB envelope accepts large bank:',Boolean(q.load(q.save(raw))));
}else{
const measured=[42,317].flatMap(seed=>[-1,1].map(phase=>trial(seed,phase)));
console.log(JSON.stringify(process.argv.includes('--summary')?measured.map(({trace,...x})=>({...x,last:trace.at(-1),traceCount:trace.length})):measured,null,2));
assert.ok(measured.every(r=>r.accepted&& !r.bad && r.badFishOverlap===0),'guidance pre-fixed threshold and safety failed');

}