// Pure audit of .129, reproducible from repository root:
// node --experimental-strip-types docs/proofs/audit-anciens-lots-25dec.mjs
// All world copies and storage maps belong to this process. No writes to files or player saves.
// Guided engine journeys; no claims about discovery or actual mobile experience.
import assert from 'node:assert/strict';
import {createHash} from 'node:crypto';
import {fixtureMurFerrure} from '../../tests/fours-fixture.ts';
import {premierAccostage} from '../../tests/defile-fixture.ts';
import {journey,fixtureRivageApresApprentissage} from '../../tests/arpenteur-fixture.ts';
import {marcher} from '../../tests/premiere-nuit-fixture.ts';
import {placeFerrure,canPlaceFerrure,ferrureSupports,ferrureStock,manageClochesSession} from '../../src/fours.ts';
import {saveClochesSession,readClochesSession,stepClochesSession,futureClochesSession} from '../../src/cloches-session.ts';
import {canPlace,isWet,shoalWindShelter,warmth,islandToLocal,islandToWorld,constructionGround,serialize,restore,footInteraction,step,act,reach,gather,boatPose,atSea,voyageStatus} from '../../src/world.ts';
import {PONTON_AULNAIE,VEILLEMER_CORDAGE} from '../../src/aulnaie.ts';
import {readCarnet} from '../../src/carnets-accueil.ts';
import {slotWriter} from '../../src/carnet-ecriture.ts';
const sha=s=>createHash('sha256').update(s).digest('hex');
const idle={throttle:0,steer:0};
const cap='aulnaie-ressources.v1'; // hypothetical UNKNOWN token tested against the OLD reader
const approachAulnaie=(s,seed)=>{for(const q of [[0,11],[-1,17],[-1,24],[1,30],[1,33]])marcher(s,islandToWorld(seed,'shoal',{x:q[0],z:q[1]}),.14);};
function windAB(seed){
 const f=fixtureMurFerrure(seed),p=f.point,a=f.orientation,s=f.session,src=saveClochesSession(s);
 marcher(s.world,{x:p.x,z:p.z+1},.10);
 const before=saveClochesSession(s),b=readClochesSession(before);assert(b);
 const stock0={...s.world.bag},f0=ferrureStock(s);
 assert.equal(canPlace(s.world,'mur',p,a).why,'Un pied du mur ne touche pas le sol');
 const feet=ferrureSupports(s.world,p,a);assert(feet.ok);
 assert(canPlaceFerrure(s,p,a).ok);assert.equal(saveClochesSession(s),before);
 assert(placeFerrure(s,p,a).ok);
 assert.equal(s.world.bag.bois,stock0.bois-3);assert.equal(s.world.bag.fibre,stock0.fibre-1);assert.equal(ferrureStock(s),f0-1);
 assert.equal(s.world.player.hp,100);assert.deepEqual(s.world.player,b.world.player);
 let ticks=0;
 while(!isWet(s.world.t)&&ticks<40000){
   assert.deepEqual(s.world.player,b.world.player);
   for(const x of [s,b])stepClochesSession(x,1/30,idle,{x:0,z:0});ticks++;
 }
 assert(isWet(s.world.t));
 const pre=[s.world.player.temp,b.world.player.temp];
 assert.deepEqual([s.world.player.x,s.world.player.z,s.world.player.a,s.world.player.hp],[b.world.player.x,b.world.player.z,b.world.player.a,b.world.player.hp]);
 assert.equal(shoalWindShelter(s.world),'mur');assert.equal(shoalWindShelter(b.world),null);assert.deepEqual(warmth(s.world),warmth(b.world));
 for(let t=0;t<300;t++)for(const x of [s,b])stepClochesSession(x,1/30,idle,{x:0,z:0});
 assert.equal(s.world.t,b.world.t);
 const end=[s.world.player.temp,b.world.player.temp];assert(end[0]>end[1]);assert.equal(s.world.died,b.world.died);
 const saved=saveClochesSession(s);assert.equal(saveClochesSession(readClochesSession(saved)),saved);
 const id=s.ferrage.walls[0];assert(manageClochesSession(s,id,'remove').ok);assert.equal(ferrureStock(s),f0);
 assert.deepEqual(s.world.bag,stock0);assert(!manageClochesSession(s,id,'remove').ok);
 console.log(JSON.stringify({probe:'windAB',seed,source:sha(src),pose:[s.world.player.x,s.world.player.z],point:p,orientation:a,
  feet:feet.feet.map(f=>({ground:f.ground,length:f.length})),waitNativeTicks:ticks,firstRainTick:pre,after10sec:end,benefit:+(end[0]-end[1]).toFixed(3),
  hp:[s.world.player.hp,b.world.player.hp],died:[s.world.died,b.world.died],stock0,paid:{bois:3,fibre:1,kits:1},refund:stock0,save:sha(saved)}));
}
function aulnaieScan(seed){
 const s=premierAccostage(seed),w=(x,z)=>islandToWorld(seed,'shoal',{x,z});
 const go=(s,x,z,r=.14)=>marcher(s,w(x,z),r);
 const p=s=>{const a=islandToLocal(seed,'shoal',s.player);return [+(a.x).toFixed(3),+(a.z).toFixed(3)]};
 const compare=s=>{const raw=serialize(s),r=restore(raw);assert(r);assert.equal(serialize(r),raw);return sha(raw)};
 const cand=(s,side)=>{
  const src=p(s),a=w(side*15,32),ys=[];
  for(let dx=-.4;dx<=.4001;dx+=.2)for(let dz=-.4;dz<=.4001;dz+=.2)ys.push(constructionGround(s,a.x+dx,a.z+dz));
  assert(Math.min(...ys)>=.7);const bytes=serialize(s);assert.equal(reach(s),undefined);assert.equal(gather(s).ok,false);assert.equal(serialize(s),bytes);
  return {p:src,minGround:+Math.min(...ys).toFixed(3),maxGround:+Math.max(...ys).toFixed(3),hp:s.player.hp,temp:+s.player.temp.toFixed(2),noExistingGather:true,saveHash:compare(s)};
 };
 const initial=serialize(s);approachAulnaie(s,seed);assert.equal(footInteraction(s).kind,'digue-aulnaie');const belvedere=serialize(s);
 assert.equal(act(s).ok,true);assert.equal(s.aulnaieDigue,'oseraie');go(s,1,34);go(s,-15,34);go(s,-15,32);const west=cand(s,-1);
 go(s,-15,34);go(s,1,34);go(s,1,33);assert.equal(act(s).ok,true);assert.equal(s.aulnaieDigue,'mare');
 go(s,1,34);go(s,15,34);go(s,15,32);const east=cand(s,1);
 go(s,15,34);go(s,1,34);go(s,0,36.4);assert.equal(footInteraction(s).kind,'veillemer');assert.equal(act(s).ok,true);assert(s.veillemerPassage);
 go(s,-15,36.4);go(s,-15,32);const claie=cand(s,-1);go(s,-15,36.4);go(s,0,36.4);
 const pont=restore(belvedere);assert(pont);go(pont,VEILLEMER_CORDAGE.x,VEILLEMER_CORDAGE.z,.12);
 assert.equal(footInteraction(pont).kind,'veillemer-ponton');assert.equal(act(pont).ok,true);assert(pont.veillemerPonton);
 for(const q of [[1,30],[-1,24],[-1,17],[0,11]])go(pont,...q);
 marcher(pont,pont.chart.docks.shoal.land,.65);assert.equal(act(pont).ok,true);assert(atSea(pont));
 function row(s,dest){
  for(let i=0;i<3200;i++){
   const h=boatPose(s),dx=dest.x-h.x,dz=dest.z-h.z,length=Math.hypot(dx,dz);
   if(length<.95&&Math.abs(h.speed)<.35)return;
   const delta0=Math.atan2(dx,dz)-h.heading,delta=Math.atan2(Math.sin(delta0),Math.cos(delta0));
   step(s,1/60,{x:0,z:0},false,{steer:Math.max(-1,Math.min(1,delta*3)),throttle:Math.abs(delta)<.3&&length>.8?Math.min(.75,length*.48):0});
  }assert.fail('sea blocked');
 }
 for(const a of [w(-38,1),w(-38,40),w(PONTON_AULNAIE.berth.x,PONTON_AULNAIE.berth.z)])row(pont,a);
 assert.equal(voyageStatus(pont).action,'dock');assert.equal(act(pont).ok,true);assert(pont.aulnaieDocked);go(pont,-15,32);const byPont=cand(pont,-1);
 go(pont,-15,36.4);assert.equal(act(pont).ok,true);assert(atSea(pont));
 for(const a of [w(-38,40),w(-38,1),pont.chart.docks.shoal.berth])row(pont,a);
 assert.equal(act(pont).ok,true);assert.equal(pont.region,'shoal');assert.equal(pont.aulnaieDocked,undefined);
 console.log(JSON.stringify({probe:'aulnaieScan',seed,initial:sha(initial),nodes:s.shoal.nodes.map(n=>n.id),west,east,claie,ponton:byPont,return:{hp:pont.player.hp,saveHash:compare(pont)},died:{foot:s.died,pont:pont.died}}));
}
function oldReader(seed){
 const s=premierAccostage(seed);approachAulnaie(s,seed);assert(act(s).ok);
 const v6=serialize(s),v7=saveClochesSession(journey(seed).session),v8=saveClochesSession(fixtureRivageApresApprentissage(seed).session),v9=fixtureMurFerrure(seed).raw;
 for(const [i,raw] of [v6,v7,v8,v9].entries()){
  const j=JSON.parse(raw);assert.equal(j.version,i+6);assert(readClochesSession(raw));
  // Hypothetical FUTURE delta on a fresh copy. The old reader must not classify it as corruption after a marker.
  j.voyage.delta={...j.voyage.delta,'aulnaie:oseraie:fibre-1':2};
  const bare=JSON.stringify(j);assert(!readClochesSession(bare));assert.equal(futureClochesSession(bare),false);
  const marked=JSON.stringify({...j,requires:[...(j.requires??[]),cap]});assert(futureClochesSession(marked));assert(!readClochesSession(marked));
  for(const [a,b] of [[raw,marked],[marked,raw]]){
   const key='duskvarn-v1-1';const rows=new Map([[key,raw],[key+'-backup',raw],['duskvarn-v1-2',raw]]);let writes=0;
   const store={getItem:k=>rows.get(k)??null,setItem:(k,v)=>{writes++;rows.set(k,v)}};
   const writer=slotWriter(key,{raw,backup:raw});rows.set(key,a);rows.set(key+'-backup',b);
   Object.defineProperty(globalThis,'localStorage',{configurable:true,value:store});
   try{
    const found=readCarnet('1',true);assert(found.future);assert.equal(found.state,null);assert(!found.canRotate(raw));
    assert(!writer.write(store,raw,found.canRotate));assert.equal(rows.get(key),a);assert.equal(rows.get(key+'-backup'),b);
    assert.equal(rows.get('duskvarn-v1-2'),raw);assert.equal(writes,0);
   }finally{Reflect.deleteProperty(globalThis,'localStorage')}
  }
  console.log(JSON.stringify({probe:'oldReader',seed,version:j.version,baseSha:sha(raw),bareRejected:!readClochesSession(bare),bareFuture:futureClochesSession(bare),markedFuture:futureClochesSession(marked),markedSha:sha(marked),pairOrders:2,zeroWrites:true}));
 }
}
for(const seed of [42,233])windAB(seed);
for(const seed of [42,233])aulnaieScan(seed);
for(const seed of [42,233])oldReader(seed);
