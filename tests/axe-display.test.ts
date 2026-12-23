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
test('réel GLB historique texturé, sans changement de gabarit et refuse un autre mesh ou échelle',async t=>{
 Object.assign(globalThis,{ProgressEvent:Event,self:globalThis,createImageBitmap:async()=>({width:1,height:1})});
 t.after(()=>{Reflect.deleteProperty(globalThis,'ProgressEvent');Reflect.deleteProperty(globalThis,'self');Reflect.deleteProperty(globalThis,'createImageBitmap');});
 const bytes=readFileSync(new URL('../src/assets/hache.glb',import.meta.url));
 assert.equal(createHash('sha256').update(bytes).digest('hex'),'1392de2a6134505296891d2038df5a9e91b09cafe06ad33473d7287d977748f5');
 const buffer=bytes.buffer.slice(bytes.byteOffset,bytes.byteOffset+bytes.byteLength);
 const real=(await new GLTFLoader().parseAsync(buffer,'')).scene;
 assert.equal(inspectAxeModel(real),true);real.scale.multiplyScalar(2);assert.equal(inspectAxeModel(real),false);
 const fake=new Group();fake.add(new Mesh(new BoxGeometry(.2,.8,.2),new MeshStandardMaterial({map:new Texture()})));assert.equal(inspectAxeModel(fake),false);
});
