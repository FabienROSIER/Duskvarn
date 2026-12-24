import {strict as assert} from 'node:assert';
import {test,type TestContext} from 'node:test';
import {readFile} from 'node:fs/promises';
import {Group,Mesh,MeshStandardMaterial,Texture} from 'three';
import {GLTFLoader} from 'three/addons/loaders/GLTFLoader.js';
import {makeBlenderHero} from '../src/heros-blender.ts';
import {actionPose} from '../src/hero-action.ts';
const root=new URL('../src/assets/',import.meta.url);
const frame={x:0,y:2,z:0,heading:0,zone:'base-gear-strict',dt:1/60,speed:0,reduced:true,elapsed:0,armed:true};
const owned={...frame,equippedPic:true,equippedCape:true,action:actionPose({kind:'mine',start:0},.34,true)};
const flush=async()=>{for(let i=0;i<12;i++)await Promise.resolve();};
async function real(name:string){
 const b=await readFile(new URL(name,root));const loader=new GLTFLoader();
 loader.register(()=>({name:'CPU_GEOMETRY_ONLY',loadTexture(){return Promise.resolve(new Texture({width:256,height:128}));}}));
 return (await loader.parseAsync(b.buffer.slice(b.byteOffset,b.byteOffset+b.byteLength),root.href)).scene;
}
type Hero=Awaited<ReturnType<typeof makeBlenderHero>>;
async function boot(t:TestContext,load:(name:string,url:string)=>Promise<Group>){
 const prev=GLTFLoader.prototype.loadAsync,requests:string[]=[];
 GLTFLoader.prototype.loadAsync=async function(url:string){const u=new URL(url),name=u.pathname.split('/').at(-1)!;requests.push(u.href);return {scene:await load(name,url)} as Awaited<ReturnType<GLTFLoader['loadAsync']>>;};
 t.after(()=>{GLTFLoader.prototype.loadAsync=prev;});
 const h=await makeBlenderHero(new URL('naufrage.glb',root).href,()=>2);t.after(()=>h.disposeTools());h.requestAxe();h.requestUpgrades();
 for(let i=0;i<200;i++){h.update(frame);if(h.axeStatus==='blender'&&h.upgradeStatus==='blender')break;await new Promise(r=>setTimeout(r,5));}
 assert.equal(h.axeStatus,'blender');assert.equal(h.upgradeStatus,'blender');assert.ok(!requests.some(s=>/pic-carrier|cape-doublee/.test(s)));
 return {h,requests};
}
const visible=(h:Hero)=>{const names:string[]=[];h.scene.traverseVisible(o=>{if(o instanceof Mesh)names.push(o.name);});return names.sort();};
function disposal(model:Group){let n=0;model.traverse(o=>{if(o instanceof Mesh)o.geometry.addEventListener('dispose',()=>n++);});return ()=>n;}

test('Pic I/Cape I, timeout réel 12s, retry URL distincte, réponse tardive libérée sans montage',async t=>{
 const oldPic=await real('pic-carrier.glb'),oldCape=await real('cape-doublee.glb'),newPic=await real('pic-carrier.glb'),newCape=await real('cape-doublee.glb');
 const disposed=[disposal(oldPic),disposal(oldCape),disposal(newPic),disposal(newCape)];
 const resolve:Record<string,(v:Group)=>void>={};
 const {h,requests}=await boot(t,async(name,url)=>{
  if(name==='pic-carrier.glb'||name==='cape-doublee.glb'){
   if(new URL(url).search)return name==='pic-carrier.glb'?newPic:newCape;
   return new Promise<Group>(r=>resolve[name]=r);
  }
  return real(name);
 });
 t.mock.timers.enable({apis:['setTimeout']});
 h.update(owned);await flush();
 const urls=()=>requests.filter(x=>/pic-carrier|cape-doublee/.test(x));assert.equal(urls().length,2);assert.deepEqual(visible(h),['Naufrage']);
 t.mock.timers.tick(11999);await flush();h.retryPic();h.retryCape();h.update(owned);await flush();assert.equal(urls().length,2);
 t.mock.timers.tick(1);await flush();h.retryPic();h.retryCape();h.update(owned);await flush();assert.equal(urls().length,4,'timeout borné : relance indépendante des requêtes initiales');
 assert.deepEqual(urls().slice(2).map(u=>new URL(u).search),['?retry=2','?retry=2']);
 h.update(owned);assert.deepEqual(visible(h),['CapeDoublee','Naufrage','PicCarrier']);assert.deepEqual(h.actualGear,{axe:'base',pic:'base',cape:'base'});
 resolve['pic-carrier.glb'](oldPic);resolve['cape-doublee.glb'](oldCape);await flush();h.update(owned);
 assert.deepEqual(disposed.map(fn=>fn()),[1,1,0,0]);assert.equal(oldPic.parent,null);assert.equal(oldCape.parent,null);
 assert.equal(h.scene.getObjectByName('PicCarrier')?.parent,newPic);assert.equal(h.scene.getObjectByName('CapeDoublee')?.parent,newCape);
 h.disposeTools();assert.deepEqual(disposed.map(fn=>fn()),[1,1,1,1]);h.disposeTools();assert.deepEqual(disposed.map(fn=>fn()),[1,1,1,1]);
});

test('modèles réels Pic I ou Cape I altérés : refus strict, aucun proxy, II disponible sans dépendance I',async t=>{
 const invalidPic=await real('pic-carrier.glb'),invalidCape=await real('cape-doublee.glb');
 invalidPic.getObjectByName('PicCarrier')!.scale.setScalar(1.1);const m=invalidCape.getObjectByName('CapeDoublee') as Mesh;
 (m.material as MeshStandardMaterial).map!.image={width:128,height:128};
 const disposed=[disposal(invalidPic),disposal(invalidCape)];
 const {h,requests}=await boot(t,async name=>name==='pic-carrier.glb'?invalidPic:name==='cape-doublee.glb'?invalidCape:real(name));
 h.update(owned);await flush();h.update(owned);
 assert.deepEqual(visible(h),['Naufrage'],'ne pas monter les véritables assets altérés');
 assert.deepEqual(disposed.map(fn=>fn()),[1,1]);
 const before=requests.length;h.update({...owned,pick2:true,jacket2:true,lame:true,axe2:true});assert.deepEqual(visible(h),['Naufrage','Pic','Veste']);
 h.retryPic();h.retryCape();h.update({...owned,pick2:true,jacket2:true,lame:true,axe2:true});await flush();assert.equal(requests.length,before);
 assert.deepEqual(h.actualGear,{axe:'Hache2',pic:'Pic',cape:'Veste'});
});
