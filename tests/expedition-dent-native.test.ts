import {test} from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {readExpeditionSave,saveExpedition,deriveDentCopy,readNativeDentSave,deriveMoulinCopy} from '../src/expedition-save.ts';
import {stepExpeditionSession} from '../src/expedition-session.ts';
import {interactNativeDent,presentationNativeDent,nativeDentPassage,poseNativeDent} from '../src/expedition-dent.ts';
import {dentIsland} from '../src/dent-terrain.ts';
import {interactClochesSession,poseClochesSession,readClochesSession} from '../src/cloches-session.ts';
import {dist,atSea,stock,type P} from '../src/world.ts';
import {chargeMoulin,setMoulinEnabled,takeMoulinPlanks,validMoulinMachine} from '../src/moulin.ts';
const fixture=JSON.parse(readFileSync(new URL('../experiments/expedition-v11-store-e2/fixture.json',import.meta.url),'utf8'));
const idle={steer:0,throttle:0};
test('native Dent: true passage from Goulet, sole clock and paid Moulin, exact sea/land/save/return',()=>{
 const original=fixture.backup,base=deriveMoulinCopy(original,fixture.saw,fixture.box,true);assert.ok(base.ok);let s=base.session;
 assert.equal(deriveDentCopy(saveExpedition(s),true).ok,false);assert.equal(nativeDentPassage(s),false);
 assert.ok(chargeMoulin(s,12).ok);assert.ok(setMoulinEnabled(s,true).ok);
 const w=()=>s.cloches.world,m=()=>s.moulin!;let elapsed=0,ticks=0;const start=w().t;
 function advance(dt:number,helm=idle,dir:P={x:0,z:0}){
  const t=w().t;stepExpeditionSession(s,dt,helm,dir);const actual=w().t-t;assert.ok(Math.abs(actual-dt)<1e-8);elapsed+=actual;ticks++;
  assert.ok(validMoulinMachine(w(),m()));assert.equal((w().buildings.find(b=>b.id===fixture.box)?.crate?.bois??0)+m().rack+m().issued+(m().job?3:0),12);
 }
 function walk(q:P,gap=1.3){let stuck=0,shift=0,side=1;for(let i=0;i<1200;i++){const p=w().player,L=dist(p,q);if(L<=gap)return;if(stuck>6&&i%18===0){shift=side*Math.min(1.62,Math.abs(shift)+.48);side*=-1;}if(stuck===0&&i%20===0)shift*=.36;const a=shift+Math.atan2(q.x-p.x,q.z-p.z);advance(1/30,idle,{x:Math.sin(a),z:Math.cos(a)});stuck=dist(w().player,q)<L-.008?Math.max(0,stuck-1):stuck+1;}assert.fail('walk blocked');}
 function row(q:P){for(let i=0;i<18000;i++){const p=s.dent?.trip?poseNativeDent(s):poseClochesSession(s.cloches),dx=q.x-p.x,dz=q.z-p.z,L=Math.hypot(dx,dz);if(L<.87&&Math.abs(p.speed)<.35)return;const a=Math.atan2(dx,dz)-p.heading,delta=Math.atan2(Math.sin(a),Math.cos(a));advance(1/60,{steer:Math.max(-1,Math.min(1,delta*3)),throttle:Math.abs(delta)<.3&&L>.74?Math.min(.75,L*.48):0});}assert.fail('row blocked');}
 const dock=w().chart.docks.shoal,d=dentIsland(w().seed);
 walk(dock.land);assert.ok(interactClochesSession(s.cloches).ok);for(const q of [{x:dock.berth.x-12,z:dock.berth.z},{x:dock.berth.x-12,z:-30},{x:d.center.x,z:-30}])row(q);
 assert.ok(nativeDentPassage(s));const before=saveExpedition(s);assert.equal(deriveDentCopy(before,false).ok,false);const made=deriveDentCopy(before,true);assert.ok(made.ok);s=made.session;
 assert.ok(nativeDentPassage(s)===false);assert.equal(saveExpedition(readExpeditionSave(before).session!),before);
 function reload(){const raw=saveExpedition(s);assert.equal(readExpeditionSave(raw).kind,'future');assert.equal(readClochesSession(raw),null);const r=readNativeDentSave(raw);assert.ok(r.kind==='composite');s=r.session;assert.equal(saveExpedition(s),raw);}
 reload();row(d.dock.berth);assert.ok(interactNativeDent(s).ok);assert.ok(presentationNativeDent(s)&&!presentationNativeDent(s)!.atSea);reload();
 const atLand=saveExpedition(s);const badAnchor=JSON.parse(atLand);badAnchor.prior=original;assert.equal(readNativeDentSave(JSON.stringify(badAnchor)).kind,'invalid');const badFoot=JSON.parse(atLand);badFoot.modules.dent.data.trip.foot={x:0,z:0};assert.equal(readNativeDentSave(JSON.stringify(badFoot)).kind,'invalid');assert.equal(takeMoulinPlanks(s,1).ok,false);assert.equal(saveExpedition(s),atLand);
 for(const q of [...d.west.slice(1),...d.east]){for(let i=0;i<8000;i++){const p=presentationNativeDent(s)!.player,L=dist(p,q);if(L<.11)break;advance(1/60,idle,{x:(q.x-p.x)/L,z:(q.z-p.z)/L});if(i===7999)assert.fail('Dent foot');}}
 assert.ok(interactNativeDent(s).ok);for(const q of [{x:d.center.x,z:-30},{x:dock.berth.x-12,z:-30},{x:dock.berth.x-12,z:dock.berth.z},dock.berth])row(q);assert.ok(interactNativeDent(s).ok);assert.equal(s.dent?.seen,true);assert.equal(s.dent?.trip,undefined);assert.equal(w().region,'shoal');assert.equal(atSea(w()),false);reload();
 // No native time or inventory was duplicated across the independent excursion.
 assert.ok(Math.abs(w().t-start-elapsed)<1e-8);assert.ok(ticks>1000);assert.equal(w().died,0);
 const saw=w().buildings.find(b=>b.id===fixture.saw)!;walk(saw,2.4);for(let i=0;m().rack<12&&i<1200;i++)advance(.25);assert.equal(m().rack,12);const p=stock(w()).planche;assert.ok(takeMoulinPlanks(s,12).ok);assert.equal(stock(w()).planche-p,12);reload();
 const raw=saveExpedition(s),parsed=JSON.parse(raw);assert.deepEqual(parsed.requires,['dent-nav.v1','moulin-relais.v1']);
 for(const modify of [(x:any)=>x.modules.dent.schema=2,(x:any)=>x.modules.dent.data.seen='true',(x:any)=>x.modules.dent.data.world={}]){const bad=JSON.parse(raw);modify(bad);assert.equal(readNativeDentSave(JSON.stringify(bad)).kind,'invalid');}
 assert.equal(readNativeDentSave(JSON.stringify({...parsed,version:105})).kind,'future');
 console.log('Dent true round trip ticks',ticks,'elapsed',elapsed,'rack collected',m().issued);
});
test('second seed Dent-only legacy copy, no legacy/lab acceptance, invalid dt and real clamp',async()=>{
 const {premierAccostage}=await import('./defile-fixture.ts'),{clochesSession,saveClochesSession}=await import('../src/cloches-session.ts');
 const core=clochesSession(premierAccostage(317));const r=readExpeditionSave(saveClochesSession(core));assert.ok(r.kind==='legacy');let s=r.session;
 const w=()=>s.cloches.world,dock=w().chart.docks.shoal,d=dentIsland(w().seed);
 assert.ok(interactClochesSession(s.cloches).ok);
 function row(q:P){for(let i=0;i<18000;i++){const p=s.dent?.trip?poseNativeDent(s):poseClochesSession(s.cloches),dx=q.x-p.x,dz=q.z-p.z,L=Math.hypot(dx,dz);if(L<.87&&Math.abs(p.speed)<.35)return;const a=Math.atan2(dx,dz)-p.heading,delta=Math.atan2(Math.sin(a),Math.cos(a));stepExpeditionSession(s,1/60,{steer:Math.max(-1,Math.min(1,delta*3)),throttle:Math.abs(delta)<.3&&L>.74?Math.min(.75,L*.48):0});}assert.fail('row blocked');}
 for(const q of [{x:dock.berth.x-12,z:dock.berth.z},{x:dock.berth.x-12,z:-30},{x:d.center.x,z:-30}])row(q);
 const original=saveExpedition(s);assert.equal(JSON.parse(original).version,5);assert.equal(interactNativeDent(s).ok,false);assert.equal(saveExpedition(s),original);
 const copy=deriveDentCopy(original,true);assert.ok(copy.ok);s=copy.session;const raw=saveExpedition(s);assert.deepEqual(JSON.parse(raw).requires,['dent-nav.v1']);assert.equal(readExpeditionSave(raw).kind,'future');
 const other=readNativeDentSave(raw);assert.ok(other.kind==='composite');const initial=w().t;
 for(const dt of [0,-1,NaN,Infinity,-Infinity])stepExpeditionSession(s,dt,idle);
 assert.equal(saveExpedition(s),raw);stepExpeditionSession(s,2,idle);stepExpeditionSession(other.session,.25,idle);assert.equal(saveExpedition(s),saveExpedition(other.session));assert.ok(Math.abs(w().t-initial-.25)<1e-8);
 row(d.dock.berth);assert.ok(interactNativeDent(s).ok);assert.ok(s.dent?.seen);
 const land=saveExpedition(s),reloaded=readNativeDentSave(land);assert.ok(reloaded.kind==='composite');s=reloaded.session;assert.equal(saveExpedition(s),land);
 assert.ok(interactNativeDent(s).ok);for(const q of [{x:d.center.x,z:-30},{x:dock.berth.x-12,z:-30},{x:dock.berth.x-12,z:dock.berth.z},dock.berth])row(q);
 assert.ok(interactNativeDent(s).ok);assert.equal(atSea(w()),false);assert.equal(w().region,'shoal');assert.equal(s.dent?.trip,undefined);assert.ok(s.dent?.seen);
 const returned=saveExpedition(s);assert.equal(readExpeditionSave(returned).kind,'future');assert.equal(readClochesSession(returned),null);assert.equal(saveClochesSession(readClochesSession(original)!),original);
 const {readCarnet,saveKey}=await import('../src/carnets-accueil.ts'),k=saveKey('1'),old=Object.getOwnPropertyDescriptor(globalThis,'localStorage');
 try{for(const pair of [[returned,original],[original,returned]]){const mem=new Map([[k,pair[0]],[k+'-backup',pair[1]]]);Object.defineProperty(globalThis,'localStorage',{configurable:true,value:{getItem:(key:string)=>mem.get(key)??null}});const read=readCarnet('1',true);assert.ok(read.future);assert.equal(read.state,null);assert.equal(read.canRotate(original),false);assert.deepEqual([...mem.values()],pair);}}
 finally{if(old)Object.defineProperty(globalThis,'localStorage',old);else Reflect.deleteProperty(globalThis,'localStorage');}
 const malformed=JSON.parse(returned);malformed.prior=readFileSync(new URL('./fixtures/carnets-historiques/v2-mer.json',import.meta.url),'utf8');assert.equal(readNativeDentSave(JSON.stringify(malformed)).kind,'invalid');
 for(const version of [10,101,102,103,104,105,120])assert.equal(readNativeDentSave(JSON.stringify({version,requires:['dent-nav.rebuild1']})).kind,'future');
});
