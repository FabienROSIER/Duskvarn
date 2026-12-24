import { strict as assert } from 'node:assert';
import { test } from 'node:test';
import { Group,Mesh,BufferGeometry,MeshStandardMaterial } from 'three';
import {readFileSync} from 'node:fs';
import {createHash} from 'node:crypto';
import { GLTFLoader } from 'three/addons/loaders/GLTFLoader.js';
import {selectStationUpgrades,stationVariant,replaceStationMesh,stationUpgradeReason} from '../src/station-upgrades.ts';
import {createAtelierAssetSlot} from '../src/ateliers-display.ts';
const bytes=readFileSync(new URL('../src/assets/ateliers-ameliorations.glb',import.meta.url));
async function load(){const env=globalThis as any;env.self=globalThis;env.createImageBitmap=async()=>({width:1024,height:1024,close(){}});try{return (await new GLTFLoader().parseAsync(bytes.buffer.slice(bytes.byteOffset,bytes.byteOffset+bytes.byteLength),'')).scene;}finally{delete env.createImageBitmap;delete env.self;}}
test('export atelier complet, atlas unique, empreintes et pivots historiques, budget mobile',async()=>{
 assert.equal(createHash('sha256').update(bytes).digest('hex'),'c5b0e5998a7a715f6efb0c439d5fed6c4a504ec79b1e9570f998c5408b903726');assert.ok(bytes.length<850000);
 const scene=await load(),parts=selectStationUpgrades(scene)!;assert.ok(parts);assert.deepEqual(Object.keys(parts),['Mur','Etabli','Scierie','Jardin']);
 const count=Object.values(parts).reduce((n,m)=>n+m.geometry.index!.count/3,0);assert.equal(count,9370);
 scene.getObjectByName('Jardin')!.position.x=.1;assert.equal(selectStationUpgrades(scene),null);
});
test('la variante remplace atomiquement le bâti permanent seulement; lame/stock/cultures gardent position et pose',async()=>{
 const parts=selectStationUpgrades(await load())!;
 for(const name of ['Mur','Etabli','Scierie','Jardin'] as const){
  const root=new Group(),g=new BufferGeometry(),mat=new MeshStandardMaterial(),current=new Mesh(g,mat),old=new Mesh(g,mat);
  const cutter=new Mesh(),crop=new Mesh(),ripe=new Mesh();cutter.position.y=1.55;cutter.rotation.z=.8;crop.scale.y=.35;ripe.visible=false;
  root.add(current,cutter,crop,ripe);root.position.set(1,2,3);root.rotation.y=.6;
  assert.equal(stationVariant(name,false,old,parts).part,old);
  assert.equal(stationVariant(name,true,old,undefined).label,'provisoire');
  assert.equal(stationVariant(name,true,undefined,parts).label,'aucun');
  const chosen=stationVariant(name,true,old,parts);assert.equal(chosen.label,'nouveau');assert.equal(chosen.part,parts[name]);
  replaceStationMesh(current,chosen.part!);assert.equal(current.geometry,parts[name].geometry);assert.equal(current.material,parts[name].material);
  assert.deepEqual(root.children,[current,cutter,crop,ripe]);assert.equal(root.rotation.y,.6);assert.deepEqual(root.position.toArray(),[1,2,3]);assert.equal(cutter.position.y,1.55);assert.equal(cutter.rotation.z,.8);assert.equal(crop.scale.y,.35);assert.equal(ripe.visible,false);
  replaceStationMesh(current,old);assert.equal(current.geometry,g);assert.equal(root.children.length,4);
 }
});
test('achats seulement : gardes spécifiques, panne tardive libérée et reprise distincte',async()=>{
 for(const action of ['bench2','brace','improve']){assert.match(stationUpgradeReason(action,'attente','blender'),/chargement/);assert.match(stationUpgradeReason(action,'indisponible','blender'),/indisponible/);assert.equal(stationUpgradeReason(action,'blender','blender'),'');}
 for(const action of ['collect','sciage','lin','remove','axe2'])assert.equal(stationUpgradeReason(action,'indisponible','blender'),'');
 let finish!:(v:{dispose():void})=>void;const gone:number[]=[],attempts:number[]=[];
 const slot=createAtelierAssetSlot(n=>{attempts.push(n);return n===1?new Promise(r=>finish=r):Promise.resolve({dispose(){gone.push(2);}});},()=>{},5);
 await slot.request();assert.equal(slot.status(),'indisponible');await slot.request();assert.deepEqual(attempts,[1]);await slot.request(true);assert.equal(slot.status(),'blender');
 finish({dispose(){gone.push(1);}});await new Promise(r=>setTimeout(r,0));assert.deepEqual(gone,[1]);slot.dispose();assert.deepEqual(gone,[1,2]);
});

test('Établi II neuf exige aussi le pack historique, pas les autres achats ni opérations possédées',()=>{
 assert.match(stationUpgradeReason('bench2','blender','attente'),/Établi II 3D en chargement/);
 assert.match(stationUpgradeReason('bench2','blender','indisponible'),/Établi II 3D indisponible/);
 assert.equal(stationUpgradeReason('bench2','blender','blender'),'');
 assert.match(stationUpgradeReason('bench2','indisponible','blender'),/Bâti amélioré 3D indisponible/);
 for(const a of ['brace','improve','collect','remove','sciage'])assert.equal(stationUpgradeReason(a,'blender','indisponible'),'');
});
