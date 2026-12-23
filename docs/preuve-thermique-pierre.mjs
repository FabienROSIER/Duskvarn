// Audit CPU, pas un prototype jouable : le seul état modifié est le clone de test.
// À exécuter depuis la racine du LAB105 exact : node --experimental-strip-types docs/preuve-thermique-pierre.mjs
import {pathToFileURL} from 'node:url';
import {resolve} from 'node:path';
import assert from 'node:assert/strict';
const root=pathToFileURL(resolve(process.cwd())+'/');
const {combeJourney}=await import(new URL('tests/massif-combe-journey-fixture.ts',root));
const {readMassifSession,presentationMassif,stepMassifSession}=await import(new URL('src/massif.ts',root));
const idle={steer:0,throttle:0};
function run(raw,{seed,wet=true,sled=true,loop=false,refuge=false,cap=0}){
 const s=readMassifSession(raw);assert.ok(s);
 // Counterfactual without sled: cloned fixture already paid for it; removal is NOT a player action.
 if(!sled)delete s.sled;
 const w=s.core.world,v=presentationMassif(s),f=v.site,p=v.player,g=v.combe.center;
 assert.ok(w.atelier.cape&&w.player.temp===100&&v.exposure.fire);
 // Test stress phase only: advance native time in a safe active camp; no direct time mutation.
 if(wet)while(w.t<1511)stepMassifSession(s,.25,idle);
 const start={t:w.t,hp:w.player.hp,temp:w.player.temp,died:w.died};
 let min=100,minHp=100,status='ok',energy=cap;
 let westTop,eastTop;
 const off={x:g.x+4,z:g.z+8};
 const metrics=()=>({t:w.t,temp:w.player.temp,hp:w.player.hp,died:w.died});
 function tick(dir){
  // FIRST-ORDER ORACLE ONLY: ideal stored cap used only to offset existing negative rate.
  // NO real extraction, charging, clock, codec, passive leak or model claimed by this calculation.
  if(cap){
    const rate=presentationMassif(s).thermalRate;
    if(rate<0&&w.player.temp<99.9){
      const dose=Math.min(energy,-rate/60,100-w.player.temp);
      w.player.temp+=dose;energy-=dose;
    }
  }
  stepMassifSession(s,1/60,idle,dir);
  min=Math.min(min,w.player.temp);minHp=Math.min(minHp,w.player.hp);
  if(w.died!==start.died)throw Error('died');
 }
 function walk(q){
  for(let i=0;i<15000;i++){
   const p=presentationMassif(s).player,dx=q.x-p.x,dz=q.z-p.z,L=Math.hypot(dx,dz);
   if(L<.11)return;
   tick({x:dx/L,z:dz/L});
  }
  throw Error('blocked '+JSON.stringify(q));
 }
 try{
  for(const q of [off,f.west[4],f.west[3],f.west[2],f.west[1],f.west[0]])walk(q);
  westTop=metrics();
  if(loop){
   if(seed===317)for(const q of [f.at(-20,-70),f.at(0,-70),f.at(20,-70),f.east[0]])walk(q);
   eastTop=metrics();
   for(const q of [...f.east.slice(1),...f.west.slice(4).reverse(),off,{x:p.x,z:p.z}]){
    if(refuge&&q===f.east[2]){
     const r=f.shelters[1],detour={x:r.approach.x-3,z:r.approach.z+3};
     walk(detour);walk(r.approach);walk(r.center);
     while(w.player.temp<99.99)tick({x:0,z:0});
     walk(r.approach);walk(detour);
    }
    walk(q);
   }
  }else for(const q of [f.west[1],f.west[2],f.west[3],f.west[4],off,{x:p.x,z:p.z}])walk(q);
 }catch(e){status=String(e);}
 return {seed,wet,sled,loop,refuge,cap,start,status,westTop,eastTop,min,minHp,energy,end:metrics(),elapsed:w.t-start.t};
}
for(const seed of [42,317]){
 const raw=combeJourney(seed,false).work.camp;
 for(const wet of [false,true])for(const sled of [true,false]){
  const r=run(raw,{seed,wet,sled});assert.equal(r.status,'ok');assert.equal(r.minHp,100);console.log(JSON.stringify(r));
 }
 for(const sled of [false,true])for(const refuge of [false,true]){
  const r=run(raw,{seed,sled,loop:true,refuge});
  if(!sled||refuge){assert.equal(r.status,'ok');assert.equal(r.minHp,100);}
  console.log(JSON.stringify(r));
 }
 for(const cap of [18,24,36])console.log(JSON.stringify(run(raw,{seed,loop:true,cap})));
}
