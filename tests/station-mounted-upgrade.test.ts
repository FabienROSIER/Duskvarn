import {test} from 'node:test';
import assert from 'node:assert/strict';
import {Group,Mesh} from 'three';
import {readFileSync} from 'node:fs';
import {GLTFLoader} from 'three/addons/loaders/GLTFLoader.js';
import * as stations from '../src/station-upgrades.ts';
import {newWorld,buildingBaseHeight,type Building} from '../src/world.ts';
const read=async(a:string)=>{const env=globalThis as any;env.self=globalThis;env.createImageBitmap=async()=>({width:1024,height:1024,close(){}});try{const b=readFileSync(new URL(a,import.meta.url));return (await new GLTFLoader().parseAsync(b.buffer.slice(b.byteOffset,b.byteOffset+b.byteLength),'')).scene;}finally{delete env.self;delete env.createImageBitmap;}};
test('achat neuf : seuls le vrai bâti courant, sa pose et sa cible acceptée autorisent',async()=>{
 const s=newWorld(8800132),stage=new Group(),pack=stations.selectStationUpgrades(await read('../src/assets/ateliers-ameliorations.glb'))!;
 const bases=[
  ['mur','brace','Mur','../src/assets/mur.glb','Wall'],
  ['etabli','bench2','Etabli','../src/assets/etabli.glb','Workbench'],
  ['scierie','improve','Scierie','../src/assets/scierie.glb','Sawmill'],
  ['jardin','improve','Jardin','../src/assets/potager.glb','Bed'],
 ] as const;
 for(const [kind,action,targetName,url,assetName] of bases){
  const base=(await read(url)).getObjectByName(assetName) as Mesh, b:Building={id:'pose-'+(s.buildings.length+1),kind,x:s.player.x,z:s.player.z,a:.37};
  s.buildings.push(b);const root=new Group(),mesh=new Mesh(base.geometry,base.material);
  root.add(mesh);stage.add(root);root.position.set(b.x,buildingBaseHeight(s,b),b.z);root.rotation.y=kind==='mur'?-b.a:b.a;
  const mounted={b,root,mesh};
  const ready=(change:Record<string,unknown>={})=>(stations as any).stationUpgradeMounted({stage,owner:s,state:s,id:b.id,action,mounted,base,target:pack[targetName],pack,historic: true,...change});
  assert.equal(typeof (stations as any).stationUpgradeMounted,'function','le gate réel manque');
  assert.equal(ready(),true,kind);
  assert.equal(ready({owner:{...s}}),false,'stale State');
  assert.equal(ready({id:'pose-999'}),false,'wrong selected ID');
  assert.equal(ready({mounted:{...mounted,b:{...b}}}),false,'wrong owner instance');
  assert.equal(ready({base:undefined}),false,'missing actual base');
  assert.equal(ready({target:undefined}),false,'missing target');
  assert.equal(ready({pack:undefined}),false,'unaccepted pack');
  assert.equal(ready({pack:{...pack}}),false,'lookalike nonvalidated pack');
  const actual=pack[targetName],oldGeometry=actual.geometry;actual.geometry=oldGeometry.clone();assert.equal(ready(),false,'accepted target geometry changed');actual.geometry=oldGeometry;
  actual.position.x=.02;assert.equal(ready(),false,'accepted target moved');actual.position.x=0;
  const imposter=pack[targetName].clone();assert.equal(ready({target:imposter}),false,'target not owned by pack');
  assert.equal(ready({historic:false}),false,'legacy contract missing');
  root.position.x+=.1;assert.equal(ready(),false,'wrong position');root.position.x-=.1;
  root.rotation.y+=.2;assert.equal(ready(),false,'wrong yaw');root.rotation.y-=.2;
  mesh.position.y=.1;assert.equal(ready(),false,'wrong mesh local pivot');mesh.position.y=0;
  mesh.visible=false;assert.equal(ready(),false,'hidden');mesh.visible=true;
  mesh.geometry=pack[targetName].geometry;assert.equal(ready(),false,'wrong geometry despite status');mesh.geometry=base.geometry;
  mesh.material=pack[targetName].material;assert.equal(ready(),false,'wrong material');mesh.material=base.material;
  stage.remove(root);assert.equal(ready(),false,'not actually mounted');stage.add(root);
  s.buildings.pop();assert.equal(ready(),false,'removed selected id');stage.remove(root);
 }
});
test('carte : niveau acquis indépendant du modèle affiché, aucun explicite',()=>{
 assert.equal(typeof (stations as any).stationVisualLabel,'function','statut visuel par ouvrage manque');
 assert.match((stations as any).stationVisualLabel(true,'provisoire'),/II.*provisoire/);
 assert.match((stations as any).stationVisualLabel(true,'aucun'),/II.*indisponible/);
 assert.match((stations as any).stationVisualLabel(true,'nouveau'),/II.*Blender/);
 assert.match((stations as any).stationVisualLabel(false,'base'),/I.*Blender/);
});

test('les deux niveaux de secours sont explicitement distincts',()=>{
 assert.match((stations as any).stationVisualLabel(true,'provisoire-I'),/II.*I provisoire/);
 assert.match((stations as any).stationVisualLabel(true,'provisoire-II'),/II.*II historique provisoire/);
});
