import test from 'node:test';import assert from 'node:assert/strict';import {readFileSync} from 'node:fs';import * as T from 'three';
import {readMassifSession,saveMassifSession,presentationMassif,stepMassifSession,massifActiveSite} from '../../src/massif.ts';
import {makeMassifCombeView} from '../../src/massif-combe-visual.ts';import {makeHeatStoneView} from '../../src/massif-pierre-visual.ts';
import {makeBlenderHero} from '../../src/heros-blender.ts';import {combeNodes} from '../../src/massif-combe.ts';
import {witnessExtract} from './witness-transfer.ts';
const url=(p:string)=>'data:model/gltf-binary;base64,'+readFileSync(new URL(p,import.meta.url)).toString('base64');
test('witness: broken binary never extracts, true retry transfers one exact mesh, no second native transaction',async()=>{
 const fetchOriginal=globalThis.fetch;const G=globalThis as any;Object.assign(G,{ProgressEvent:Event,self:globalThis,createImageBitmap:async()=>({width:256,height:256})});
 G.fetch=async(i:any,o:any)=>{const request=i instanceof Request?i.url:String(i);if(request.startsWith('file:'))return new Response(readFileSync(new URL(request)),{status:200,headers:{'Content-Type':'model/gltf-binary'}});return fetchOriginal(i,o);};
 const s=readMassifSession(readFileSync(new URL('./42.json',import.meta.url),'utf8'))!,site=massifActiveSite(s);
 const c=makeMassifCombeView(url('../../art/massif-combe/CombeAlpine.glb'));
 // Genuine decode failure (not a fabricated status flag). E2E covers the failed HTTP asset request separately.
 const bad=makeHeatStoneView('data:model/gltf-binary;base64,Z2xURgAAAAA=');
 const h=await makeBlenderHero(url('../../src/assets/naufrage.glb'),(x,z)=>site.height({x,z}),new T.Group());
 const update=()=>{const p=presentationMassif(s)!.player,y=site.height(p)+.032;h.scene.position.set(p.x,y,p.z);h.scene.rotation.y=p.a;h.update({x:p.x,y,z:p.z,heading:p.a,zone:'massif-'+site.profile,speed:0,dt:0,reduced:false,armed:false,elapsed:s.core.world.t,equippedPic:true,equippedCape:true});};
 update();for(let i=0;i<100&&(!h.hasPic||!h.capeVisible);i++){await new Promise(r=>setTimeout(r,10));update();}assert.ok(h.hasPic&&h.capeVisible);
 await Promise.all([c.ready,bad.ready]);c.sync(s);bad.sync(s,c.model('combe-pierre-4'));assert.equal(bad.status(),'missing');assert.equal(bad.group.visible,false);
 const raw=saveMassifSession(s);assert.equal(witnessExtract(s,bad,h).ok,false);assert.equal(saveMassifSession(s),raw);
 bad.dispose();
 // Native movement/time remain available independently from the broken visual.
 const old=s.core.world.t;stepMassifSession(s,.25,{steer:0,throttle:0});assert.ok(Math.abs(s.core.world.t-old-.25)<1e-9);assert.equal(s.heatStone?.kind,'source');
 const good=makeHeatStoneView(url('../../art/massif-pierre-chauffe/PierreChauffe.glb'));good.sync(s,c.model('combe-pierre-4'));await good.ready;assert.equal(good.status(),'blender');
 const mesh=good.group.getObjectByName('GaletChauffe'),n=combeNodes(s).find(n=>n.kind==='pierre')!,left=n.left,bag=s.core.world.bag.pierre;
 const r=witnessExtract(s,good,h);assert.ok(r.ok);assert.equal(r.mesh,mesh);assert.equal(r.mesh.parent?.name,'Grip_R');assert.equal(good.group.getObjectByName('GaletChauffe'),undefined);assert.equal(n.left,left-3);assert.equal(s.core.world.bag.pierre,bag+2);assert.equal(r.mesh.visible,false);
 good.sync(s,c.model('combe-pierre-4'));assert.equal(good.group.visible,false);const extracted=saveMassifSession(s);assert.equal(witnessExtract(s,good,h).ok,false);assert.equal(saveMassifSession(s),extracted);assert.equal(saveMassifSession(readMassifSession(extracted)!),extracted);
 c.dispose();good.dispose();r.mesh.removeFromParent();h.disposeTools();G.fetch=fetchOriginal;
});
