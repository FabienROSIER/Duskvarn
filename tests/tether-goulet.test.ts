import {test} from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import * as T from 'three';
import {newWorld,worldCableRoute} from '../src/world.ts';
import {tetherMatrices,selectTether,TETHER_SEGMENTS} from '../src/tether-goulet-modele.ts';
import {makeCableRig} from '../src/cable-visual.ts';
import {cablePose} from '../src/cable.ts';
test('la ligne physique utilise exactement les 18 sections de la courbe Sag historique et les mêmes ancres',()=>{
 for(const seed of [...Array.from({length:32},(_,i)=>i),42]){
  const r=worldCableRoute(newWorld(seed)),{upper:u,lower:l}=r;
  class Sag extends T.Curve<T.Vector3>{getPoint(t:number,target=new T.Vector3()){return target.set(T.MathUtils.lerp(u.x,l.x,t),T.MathUtils.lerp(u.y,l.y,t)-1.12*t*(1-t),T.MathUtils.lerp(u.z,l.z,t));}}
  const c=new Sag(),m=tetherMatrices(r);assert.equal(m.length,TETHER_SEGMENTS);assert.equal(m.length,18);
  for(let i=0;i<18;i++){
   const a=new T.Vector3(0,-.5,0).applyMatrix4(m[i]),b=new T.Vector3(0,.5,0).applyMatrix4(m[i]);
   assert.ok(a.distanceTo(c.getPointAt(i/18))<.0011);assert.ok(b.distanceTo(c.getPointAt((i+1)/18))<.0011);
   const scale=new T.Vector3().setFromMatrixScale(m[i]);assert.ok(Math.abs(scale.x-1)<1e-8&&Math.abs(scale.z-1)<1e-8);
   if(i===0)assert.ok(a.distanceTo(new T.Vector3(u.x,u.y,u.z))<1e-8);
   if(i===17)assert.ok(b.distanceTo(new T.Vector3(l.x,l.y,l.z))<1e-8);
   if(i<17){const nextA=new T.Vector3(0,-.5,0).applyMatrix4(m[i+1]);assert.ok(b.distanceTo(nextA)<=.0011);}
  }
 }
});
test('aucun TubeGeometry ni maillage de câble avant validation du vrai segment',()=>{const r=worldCableRoute(newWorld(42)),rig=makeCableRig(r);try{rig.update(cablePose(r,{phase:'pret'}));const meshes:T.Mesh[]=[];rig.root.traverse(o=>{if(o instanceof T.Mesh)meshes.push(o);});assert.equal(meshes.length,0);}finally{rig.dispose();}});
test('l’export Blender de 28 triangles contient UV/atlas et un segment métrique ; faux cube refusé',()=>{
 const raw=readFileSync(new URL('../src/assets/cable-goulet.glb',import.meta.url));assert.ok(raw.length<20000);
 const j=JSON.parse(raw.toString('utf8',20,20+raw.readUInt32LE(12))),p=j.meshes[0].primitives[0];assert.equal(j.nodes.length,1);assert.equal(j.nodes[0].name,'Segment');assert.equal(j.images[0].mimeType,'image/jpeg');assert.equal(j.accessors[p.indices].count/3,28);assert.equal(j.accessors[p.attributes.TEXCOORD_0].count,j.accessors[p.attributes.POSITION].count);
 const fake=new T.Group(),mesh=new T.Mesh(new T.BoxGeometry(.046,1,.046),new T.MeshStandardMaterial({map:new T.Texture()}));mesh.name='Segment';fake.add(mesh);assert.equal(selectTether(fake),null);mesh.geometry.dispose();mesh.material.dispose();
});

test('GLTFLoader réel : le rig instancie 18 copies de la même pièce Blender, sans propriétaire concurrent',async t=>{
 Object.assign(globalThis,{ProgressEvent:Event,self:globalThis,createImageBitmap:async()=>({width:1,height:1})});t.after(()=>{Reflect.deleteProperty(globalThis,'ProgressEvent');Reflect.deleteProperty(globalThis,'self');Reflect.deleteProperty(globalThis,'createImageBitmap');});
 const {makeCableTether}=await import('../src/tether-goulet-blender.ts'),{makeCableStations}=await import('../src/stations-blender.ts');
 const src=(name:string)=>'data:model/gltf-binary;base64,'+readFileSync(new URL('../src/assets/'+name+'.glb',import.meta.url)).toString('base64');
 const tether=await makeCableTether(src('cable-goulet')),stations=await makeCableStations(src('stations-cable')),route=worldCableRoute(newWorld(233)),rig=makeCableRig(route);
 let releases=0;tether.model.geometry.addEventListener('dispose',()=>releases++);
 try{rig.setTether(tether.model);rig.setTether(tether.model);rig.setStations(stations.model);rig.update(cablePose(route,{phase:'pret'}));
  const line=rig.root.getObjectByName('Câble physique du Goulet · segments Blender');assert.ok(line instanceof T.InstancedMesh);assert.equal(line.count,18);assert.equal(line.geometry,tether.model.geometry);assert.equal(line.material,tether.model.material);assert.equal(line.visible,true);assert.ok(line.boundingSphere);
  assert.equal((line.geometry.index?.count??line.geometry.getAttribute('position').count)*line.count/3,504);
  const expected=tetherMatrices(route);for(let i=0;i<18;i++){const m=new T.Matrix4();line.getMatrixAt(i,m);assert.ok(m.elements.every((v,j)=>Math.abs(v-expected[i].elements[j])<.00002));}
  rig.update(cablePose(route,{phase:'aReparer'}));assert.equal(line.visible,false);
 }finally{rig.dispose();assert.equal(releases,0);stations.dispose();tether.dispose();assert.equal(releases,1);}
});

test('budget réel CPU : relief 33 graines sous 10k, rig chargé +360 triangles et aucun draw supplémentaire face au Tube historique',async t=>{
 Object.assign(globalThis,{ProgressEvent:Event,self:globalThis,createImageBitmap:async()=>({width:1,height:1})});t.after(()=>{Reflect.deleteProperty(globalThis,'ProgressEvent');Reflect.deleteProperty(globalThis,'self');Reflect.deleteProperty(globalThis,'createImageBitmap');});
 const {makeCableTether}=await import('../src/tether-goulet-blender.ts'),{makeCableStations}=await import('../src/stations-blender.ts'),{makeCableBasket}=await import('../src/bac-cable-blender.ts'),{makeShoalVisual}=await import('../src/shoal-visual.ts');
 const src=(name:string)=>'data:model/gltf-binary;base64,'+readFileSync(new URL('../src/assets/'+name+'.glb',import.meta.url)).toString('base64');
 const tether=await makeCableTether(src('cable-goulet')),stations=await makeCableStations(src('stations-cable')),basket=await makeCableBasket(src('bac-cable'));
 const {makeCalcaireBlender}=await import('../src/calcaire-blender.ts'),{rivageBakedGeometry}=await import('../src/rivage-resources-baked.ts');
 const calcaire=await makeCalcaireBlender(src('calcaire-detache')),baked={basalt:rivageBakedGeometry('basalt'),bent:rivageBakedGeometry('bent')};
 function count(root:T.Object3D){let draws=0,tri=0;root.traverseVisible(o=>{if(o instanceof T.Mesh){draws++;tri+=(o.geometry.index?.count??o.geometry.getAttribute('position').count)/3*(o instanceof T.InstancedMesh?o.count:1);}});return {draws,tri};}
 try{for(const seed of [...Array.from({length:32},(_,i)=>i),42]){
  const r=worldCableRoute(newWorld(seed)),relief=makeShoalVisual(seed,'visite',baked,calcaire.model.AiguilleCalcaire),rig=makeCableRig(r);rig.setStations(stations.model);rig.setBasket(basket.model);rig.setTether(tether.model);rig.update(cablePose(r,{phase:'reception',load:4}));
  const terr=count(relief),now=count(rig.root);assert.equal(terr.draws,4);assert.ok(terr.tri>=9554&&terr.tri<=9980);assert.ok(terr.tri<=10000);assert.deepEqual(now,{draws:10,tri:2402});
  // Reconstitue l'ancien TubeGeometry exclusivement dans ce test comparatif (jamais au runtime).
  class OldSag extends T.Curve<T.Vector3>{constructor(){super();}getPoint(x:number,v=new T.Vector3()){return v.set(T.MathUtils.lerp(r.upper.x,r.lower.x,x),T.MathUtils.lerp(r.upper.y,r.lower.y,x)-1.12*x*(1-x),T.MathUtils.lerp(r.upper.z,r.lower.z,x));}}
  const tube=new T.TubeGeometry(new OldSag(),18,.023,4,false),oldTube=(tube.index?.count??tube.getAttribute('position').count)/3;tube.dispose();assert.equal(oldTube,144);
  const oldRig=now.tri-504+oldTube;assert.equal(oldRig,2042);assert.equal(now.tri-oldRig,360);assert.ok((now.tri-oldRig)/(terr.tri+oldRig)<.032);
  rig.dispose();relief.traverse(o=>{if(o instanceof T.InstancedMesh)o.dispose();if(o instanceof T.Mesh&&o.geometry!==baked.basalt&&o.geometry!==baked.bent&&o.geometry!==calcaire.model.AiguilleCalcaire.geometry)o.geometry.dispose();});
 }}finally{tether.dispose();stations.dispose();basket.dispose();baked.basalt.dispose();baked.bent.dispose();calcaire.dispose();}
});
