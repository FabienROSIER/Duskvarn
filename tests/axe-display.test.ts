import { strict as assert } from 'node:assert';
import { test } from 'node:test';
import { newWorld,serialize,craft,gather,attack } from '../src/world.ts';
import { axeRequired,axeUnavailable,type AxeUse } from '../src/axe-display.ts';
function execute(s:ReturnType<typeof newWorld>,use:AxeUse,ready:boolean,mutation:()=>unknown){
  if(!axeUnavailable(s,use,ready?'blender':'indisponible'))return mutation();
}
test('fabrication : aucun paiement ni équipement sans mesh, hache authentique rétablit le vrai craft',()=>{
 const s=newWorld(42);Object.assign(s.bag,{bois:40,pierre:40,fibre:40});const before=serialize(s);
 execute(s,{kind:'recipe',id:'axe'},false,()=>craft(s));assert.equal(serialize(s),before);
 execute(s,{kind:'recipe',id:'axe'},true,()=>craft(s));assert.equal(s.axe,true);
});
test('hache équipée : ni débit de souffle, ni coup, ni récolte bois invisibles ; autres gestes non bloqués',()=>{
 const s=newWorld(42);s.axe=true;const wood=s.nodes.find(n=>n.kind==='bois'&&n.left>0&&!n.decor)!;
 Object.assign(s.player,{x:wood.x,z:wood.z-1,a:0});let before=serialize(s);
 execute(s,{kind:'gather',resource:'bois'},false,()=>gather(s));assert.equal(serialize(s),before);
 execute(s,{kind:'strike'},false,()=>attack(s));assert.equal(serialize(s),before);
 for(const resource of ['fibre','pierre','baies'])assert.equal(axeRequired(s,{kind:'gather',resource}),false);
 for(const id of ['cape','corde','meal','bandage'])assert.equal(axeRequired(s,{kind:'recipe',id}),false);
 for(const id of ['lame','planche','axe2'])assert.equal(axeUnavailable(s,{kind:'recipe',id},'chargement'),true);
 s.axe=false;assert.equal(axeUnavailable(s,{kind:'strike'},'indisponible'),false);assert.equal(axeUnavailable(s,{kind:'gather',resource:'bois'},'indisponible'),false);
});

import {readFileSync} from 'node:fs';
import {createHash} from 'node:crypto';
import {Group,Mesh,BoxGeometry,MeshStandardMaterial,Texture} from 'three';
import {GLTFLoader} from 'three/addons/loaders/GLTFLoader.js';
import {inspectAxeModel} from '../src/axe-model.ts';
test('réel GLB re-author texturé, sans changement de gabarit et refuse un autre mesh ou échelle',async t=>{
 Object.assign(globalThis,{ProgressEvent:Event,self:globalThis,createImageBitmap:async()=>({width:1,height:1})});
 t.after(()=>{Reflect.deleteProperty(globalThis,'ProgressEvent');Reflect.deleteProperty(globalThis,'self');Reflect.deleteProperty(globalThis,'createImageBitmap');});
 const bytes=readFileSync(new URL('../src/assets/hache.glb',import.meta.url));
 assert.equal(createHash('sha256').update(bytes).digest('hex'),'81bb0e425bf894b77e3016e85daf4ae6d6324573d649401ce32ea5c5cd34ac33');
 const buffer=bytes.buffer.slice(bytes.byteOffset,bytes.byteOffset+bytes.byteLength);
 const real=(await new GLTFLoader().parseAsync(buffer,'')).scene;
 assert.equal(inspectAxeModel(real),true);real.scale.multiplyScalar(2);assert.equal(inspectAxeModel(real),false);
 const fake=new Group();fake.add(new Mesh(new BoxGeometry(.2,.8,.2),new MeshStandardMaterial({map:new Texture()})));assert.equal(inspectAxeModel(fake),false);
});

test('Hache re-author post-planche : modèle visuel compact, un mesh, ancre et encombrement historiques',async t=>{
 Object.assign(globalThis,{ProgressEvent:Event,self:globalThis,createImageBitmap:async()=>({width:256,height:256})});
 t.after(()=>{Reflect.deleteProperty(globalThis,'ProgressEvent');Reflect.deleteProperty(globalThis,'self');Reflect.deleteProperty(globalThis,'createImageBitmap');});
 const bytes=readFileSync(new URL('../src/assets/hache.glb',import.meta.url));
 const n=bytes.readUInt32LE(12),json=JSON.parse(bytes.subarray(20,20+n).toString('utf8')),view=json.bufferViews[json.images[0].bufferView];
 assert.deepEqual(bytes.subarray(28+n+(view.byteOffset??0),28+n+(view.byteOffset??0)+view.byteLength),readFileSync(new URL('../art/da-public-2212/hache-reprise/textures/atlas.png',import.meta.url)));
 const root=(await new GLTFLoader().parseAsync(Uint8Array.from(bytes).buffer,'')).scene;const meshes:Mesh[]=[];
 root.traverse(n=>{if(n instanceof Mesh)meshes.push(n);});assert.equal(meshes.length,1);
 const real=meshes[0],g=real.geometry;assert.equal(real.name,'Hache_de_silex');
 assert.ok(g.index&&g.index.count/3<1000,'le nouveau modèle stylisé doit être nettement plus léger que 2148 triangles');
 assert.equal(inspectAxeModel(root),true);
 g.computeBoundingBox();const bounds=[...g.boundingBox!.min.toArray(),...g.boundingBox!.max.toArray()];
 assert.ok(bounds.every((x,i)=>Math.abs(x-[-.07385393,-.439,-.092,.144,.415,.192][i])<.0001));
 assert.deepEqual(real.position.toArray(),[0,0,0]);assert.deepEqual(real.quaternion.toArray(),[0,0,0,1]);assert.deepEqual(real.scale.toArray(),[1,1,1]);
 const p=g.getAttribute('position'),uv=g.getAttribute('uv');assert.ok(Array.from(uv.array).every(x=>Number.isFinite(x)&&x>=0&&x<=1));
 const palm=Array.from({length:p.count},(_,i)=>i).filter(i=>Math.abs(p.getY(i))<.035);
 assert.ok(palm.length>0);assert.ok(palm.every(i=>Math.abs(p.getX(i))<.055&&Math.abs(p.getZ(i))<.055),'le manche reste dans la paume');
 const heroBytes=readFileSync(new URL('../src/assets/naufrage.glb',import.meta.url));
 const hero=(await new GLTFLoader().parseAsync(Uint8Array.from(heroBytes).buffer,'')).scene;const grip=hero.getObjectByName('Grip_R');assert.ok(grip);
 grip.add(root);hero.updateMatrixWorld(true);
 assert.deepEqual(real.matrixWorld.elements,grip.matrixWorld.elements,'véritable ancre de paume exactement héritée');
 root.removeFromParent();assert.equal(inspectAxeModel(root),true); // le parent Grip_R ne modifie pas l'objet local validé
 const prior=uv.getX(0);uv.setX(0,NaN);assert.equal(inspectAxeModel(root),false);uv.setX(0,prior);
 root.position.x=.03;assert.equal(inspectAxeModel(root),false);root.position.x=0;assert.equal(inspectAxeModel(root),true);
});
