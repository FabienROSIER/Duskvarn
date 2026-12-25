import test from 'node:test';
import assert from 'node:assert/strict';
import {newWorld,place,canPlace,manage,stock,serialize,restore} from '../src/world.ts';
import {readCarnet} from '../src/carnets-accueil.ts';
import {windowAssetBarrier,windowMountKey} from '../src/fenetre-display.ts';
import {readFileSync} from 'node:fs';
function camp(){
 const s=newWorld(42);s.bag={bois:100,pierre:100,fibre:100,baies:0};s.atelier={...stock(s),planche:8,corde:5};
 const p={x:s.spawn.x,z:s.spawn.z+2.2};
 let bench=false;
 for(const dx of [-2.8,-2.4,2.4,2.8])for(const dz of [-1,-.5,.5,1]){
  if(bench)continue;const q={x:p.x+dx,z:p.z+dz};
  if(Math.hypot(dx,dz)<=3.5&&Math.hypot(q.x-s.player.x,q.z-s.player.z)<=3.5&&canPlace(s,'etabli',q,0).ok){assert.ok(place(s,'etabli',q,0).ok);bench=true;}
 }
 assert.ok(bench);assert.ok(place(s,'fenetre',p,0).ok);const id=s.buildings.at(-1)!.id,rawI=serialize(s);
 assert.ok(manage(s,id,'upgrade-window').ok);const rawII=serialize(s);
 return {s,id,rawI,rawII};
}
test('II : lecture des deux copies exige vraie disponibilité II en plus de I ; aucun changement de bytes',()=>{
 const {rawI,rawII}=camp(),key='duskvarn-v1-1';
 for(const [primary,backup] of [[rawI,rawII],[rawII,rawI],['{"broken":true}',rawII]]){
  const mem=new Map([[key,primary],[key+'-backup',backup]]);
  Object.defineProperty(globalThis,'localStorage',{configurable:true,value:{getItem:(k:string)=>mem.get(k)??null}});
  try{
   for(const options of [{},{guardedEntry:true,modelReady:true}]){
    const e=readCarnet('1',true,options);assert.equal(e.future,true);assert.equal(e.state,null);assert.equal(e.selectedRaw,null);assert.equal(e.canRotate(rawII),false);
   }
   const onlyII=readCarnet('1',true,{guardedEntry:true,modelReady:false,shuttersReady:true});
   if(primary===rawI||backup===rawI){
    assert.equal(onlyII.future,true);assert.equal(onlyII.state,null);assert.equal(onlyII.selectedRaw,null);assert.equal(onlyII.canRotate(rawII),false);
   }else{
    // The malformed primary lacks a window token; the sole readable II copy
    // has the inherited I codec marker but no actual I geometry.
    assert.equal(onlyII.future,false);assert.ok(onlyII.state);assert.equal(onlyII.selectedRaw,rawII);
    assert.equal(onlyII.canRotate(rawII),true);assert.equal(onlyII.canRotate(rawI),false);
   }
   const ready=readCarnet('1',true,{guardedEntry:true,modelReady:true,shuttersReady:true});
   assert.equal(ready.future,false);assert.ok(ready.state);assert.equal(ready.selectedRaw,primary==='{"broken":true}'?backup:primary);
   assert.equal(mem.get(key),primary);assert.equal(mem.get(key+'-backup'),backup);
  }finally{Reflect.deleteProperty(globalThis,'localStorage');}
 }
});
test('I seule jouable indépendamment du modèle II ; le montage II exige la vraie clé état ouvert/fermé',()=>{
 const {s,id,rawI}=camp(),i=restore(rawI)!;
 const opened=windowMountKey(s);assert.ok(opened);
 assert.equal(windowAssetBarrier(s,true,opened,false),true);
 assert.equal(windowAssetBarrier(s,true,undefined,false,true),true);
 assert.equal(windowAssetBarrier(s,true,opened,false,true),false);
 assert.ok(manage(s,id,'close-window').ok);assert.notEqual(windowMountKey(s),opened);
 assert.equal(windowAssetBarrier(s,true,opened,false,true),true);
 assert.equal(windowAssetBarrier(s,true,windowMountKey(s),false,true),false);
 assert.equal(windowAssetBarrier(i,true,windowMountKey(i),false,false),false);
});
test('II : icône Camp propre, aucune carte II achetable hors plan I',()=>{
 const html=readFileSync(new URL('../index.html',import.meta.url),'utf8');
 assert.match(html,/id="plan-fenetre2"/);
 assert.doesNotMatch(html,/data-build="fenetre2"/);
 const src=readFileSync(new URL('../src/main.ts',import.meta.url),'utf8');
 assert.match(src,/planIcon\([^;]*fenetre2/);
 assert.match(src,/Volets fermés/);
 assert.match(src,/Volets ouverts/);
});
