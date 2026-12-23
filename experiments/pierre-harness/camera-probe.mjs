import {readFileSync} from 'node:fs';import assert from 'node:assert/strict';import * as T from 'three';
import {readMassifSession,massifActiveSite,presentationMassif} from '../../src/massif.ts';
import {makeMassifCombeView} from '../../src/massif-combe-visual.ts';import {makeHeatStoneView} from '../../src/massif-pierre-visual.ts';
import {makeBlenderHero} from '../../src/heros-blender.ts';import {witnessExtract} from './witness-transfer.ts';
const original=globalThis.fetch;Object.assign(globalThis,{ProgressEvent:Event,self:globalThis,createImageBitmap:async()=>({width:256,height:256})});
globalThis.fetch=async(i,o)=>{const p=i instanceof Request?i.url:String(i);if(p.startsWith('file:'))return new Response(readFileSync(new URL(p)),{status:200,headers:{'Content-Type':'model/gltf-binary'}});return original(i,o);};
const url=p=>'data:model/gltf-binary;base64,'+readFileSync(new URL(p,import.meta.url)).toString('base64');
for(const [seed,W,H] of [[42,320,480],[317,844,390]]){
 const s=readMassifSession(readFileSync(new URL(seed+'.json',import.meta.url),'utf8')),site=massifActiveSite(s),p=presentationMassif(s).player,h=site.height(p)+.032;
 const c=makeMassifCombeView(url('../../art/massif-combe/CombeAlpine.glb')),v=makeHeatStoneView(url('../../art/massif-pierre-chauffe/PierreChauffe.glb'));await Promise.all([c.ready,v.ready]);c.sync(s);v.sync(s,c.model('combe-pierre-4'));assert.ok(v.group.visible);
 const hero=await makeBlenderHero(url('../../src/assets/naufrage.glb'),(x,z)=>site.height({x,z}),new T.Group());const update=()=>{hero.scene.position.set(p.x,h,p.z);hero.scene.rotation.y=p.a;hero.update({x:p.x,y:h,z:p.z,heading:p.a,zone:'massif-'+site.profile,speed:0,dt:0,reduced:false,armed:false,elapsed:s.core.world.t,equippedPic:true,equippedCape:true});hero.scene.updateMatrixWorld(true);};
 update();for(let i=0;i<100&&(!hero.hasPic||!hero.capeVisible);i++){await new Promise(r=>setTimeout(r,10));update();}assert.ok(hero.hasPic&&hero.capeVisible);
 const runs=[];
 function measure(mesh,type){mesh.updateWorldMatrix(true,true);const attr=mesh.geometry.attributes.position;
  for(const zoom of [.84,.42])for(const azimuth of [0,Math.PI/2,Math.PI,3*Math.PI/2]){
   const aspect=W/H,y=T.MathUtils.clamp(23.9+(1-aspect)*7.4,20.7,28.7)*zoom*.5;
   const camera=new T.OrthographicCamera(-y*aspect,y*aspect,y,-y,.18,176),F=new T.Vector3(p.x,site.height(p)+.39,p.z);const pitch=.785,horizontal=Math.cos(pitch)*62;
   camera.position.set(F.x+Math.sin(azimuth)*horizontal,F.y+Math.sin(pitch)*62,F.z+Math.cos(azimuth)*horizontal);camera.lookAt(F);camera.updateMatrixWorld(true);
   const projected=Array.from({length:attr.count},(_,i)=>new T.Vector3().fromBufferAttribute(attr,i).applyMatrix4(mesh.matrixWorld).project(camera));
   const xs=projected.map(v=>(v.x+1)*W/2),ys=projected.map(v=>(1-v.y)*H/2);runs.push({type,zoom,azimuth,width:Math.max(...xs)-Math.min(...xs),height:Math.max(...ys)-Math.min(...ys),inside:xs.every(x=>x>=0&&x<=W)&&ys.every(y=>y>=0&&y<=H)});
  }
 }
 measure(v.group.getObjectByName('VeineFerrugineuse'),'veine');const r=witnessExtract(s,v,hero);assert.ok(r.ok);r.mesh.visible=true;measure(r.mesh,'galet');console.log(JSON.stringify({seed,W,H,measurements:runs}));c.dispose();v.dispose();hero.disposeTools();
}
