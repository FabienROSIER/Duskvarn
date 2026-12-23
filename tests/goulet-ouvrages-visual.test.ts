import {actualAmerModels} from './optique-amers-fixture.ts';
import test from 'node:test';
import assert from 'node:assert/strict';
import * as T from 'three';
import {makeGouletOuvrages} from '../src/goulet-ouvrages-visual.ts';
import {newWorld} from '../src/world.ts';
import {aulnaieDigue,DIGUE_Z,VEILLEMER_PASSAGE,PONTON_AULNAIE} from '../src/aulnaie.ts';
import {shoalWorldHeight} from '../src/shoal.ts';
import {aiguillesService} from '../src/aiguilles.ts';
import {makeCiteScene} from '../src/cite-scene.ts';
import {actualCiteModel} from './cite-blender-fixture.ts';
import {actualAulnaieModel} from './aulnaie-blender-fixture.ts';
function height(o:T.Object3D,x:number,z:number){
 o.updateMatrixWorld(true);
 return new T.Raycaster(new T.Vector3(x,12,z),new T.Vector3(0,-1,0)).intersectObject(o,true)[0]?.point.y;
}
for(const seed of [42,233])test('Goulet '+seed+' : orientation au-dessus du vrai sol, aucun double plan, empreintes inchangées',async()=>{
 const s=newWorld(seed),r=makeGouletOuvrages(seed),aulnaie=await actualAulnaieModel();r.useBlender(aulnaie.model);
 for(const dir of ['oseraie','mare'] as const){
  s.aulnaieDigue=dir;r.sync(s);
  const own=r.group.getObjectByName('digue-'+dir)!;
  assert.ok(own.visible);assert.equal(r.group.getObjectByName('digue-'+(dir==='mare'?'oseraie':'mare'))?.visible,false);
  const {from,to}=aulnaieDigue(dir),b=new T.Box3().setFromObject(own);
  assert.ok(Math.abs(b.min.x-from)<.0001&&Math.abs(b.max.x-to)<.0001);
  assert.ok(Math.abs(b.min.z-(DIGUE_Z-1.4))<.0001&&Math.abs(b.max.z-(DIGUE_Z+1.4))<.0001);
  for(let x=from+.02;x<to-.01;x+=.17)for(let z=DIGUE_Z-1.39;z<DIGUE_Z+1.4;z+=.17){
   const y=height(own,x,z)!;assert.ok(y>=shoalWorldHeight(seed,x,z)+.012,'surface sans sol coplanaire');assert.ok(y<=.97&&y>=.944);
  }
 }
 s.veillemerPassage=true;r.sync(s);
 const claie=r.group.getObjectByName('claie-couchee')!,v=VEILLEMER_PASSAGE;
 assert.ok(claie.visible);assert.equal(r.group.getObjectByName('claie-relevee')?.visible,false);
 for(let x=v.x-v.width/2+.03;x<v.x+v.width/2;x+=.17)for(let z=v.z-v.depth/2+.03;z<v.z+v.depth/2;z+=.17){
  const y=height(claie,x,z)!;assert.ok(y>=shoalWorldHeight(seed,x,z)+.025);assert.ok(y>.97&&y<.99);
 }
 // The 5cm horizontal overlap of the two contracts never yields equal visual height.
 const overlapX=-.5,overlapZ=35.375;s.aulnaieDigue='oseraie';r.sync(s);
 assert.ok(Math.abs(height(claie,overlapX,overlapZ)!-height(r.group.getObjectByName('digue-oseraie')!,overlapX,overlapZ)!)>=.015);
 r.dispose();aulnaie.dispose();
});
for(const seed of [42,233])test('Goulet '+seed+' : ponton Aulnaie et tablier Aiguilles, Cité fixée',async()=>{
 const s=newWorld(seed),r=makeGouletOuvrages(seed),aulnaie=await actualAulnaieModel();r.useBlender(aulnaie.model);s.veillemerPonton=true;s.aiguillesServiceOpen=true;r.sync(s);
 const pier=r.group.getObjectByName('ponton-veillemer')!,p=PONTON_AULNAIE;
 assert.ok(pier.visible);assert.equal(r.group.getObjectByName('claie-couchee')?.visible,false);assert.equal(r.group.getObjectByName('claie-relevee')?.visible,false);
 const b=new T.Box3().setFromObject(pier);assert.ok(Math.abs(b.min.z-p.land.z)<.0001&&Math.abs(b.max.z-p.berth.z)<.0001);
 for(let x=p.land.x-1.08;x<p.land.x+1.1;x+=.15)for(let z=p.land.z+.02;z<p.berth.z;z+=.15){
  const y=height(pier,x,z)!;assert.ok(y>=shoalWorldHeight(seed,x,z)+.012);assert.ok(y>=.73&&y<=.98);
 }
 const site=aiguillesService(seed).bridge,bridge=r.group.getObjectByName('pont-service-aiguilles')!;
 assert.ok(bridge.visible);let exposed=0,buried=0;
 for(let x=site.x-site.width/2+.02;x<site.x+site.width/2;x+=.2)for(let z=site.z-site.depth/2+.02;z<site.z+site.depth/2;z+=.2){
  const y=height(bridge,x,z)!;if(shoalWorldHeight(seed,x,z)<=1.25){exposed++;assert.ok(y>=1.263&&y<=1.29);}else buried++;
 }
 assert.ok(exposed>100&&buried>5);
 const cite=makeCiteScene(seed),asset=await actualCiteModel();cite.useBlender(asset.model);s.cite={ouvrage:'ponton'};cite.sync(s);
 const caisson=cite.root.getObjectByName('CiteCaisson')!;
 assert.ok(caisson&&caisson.children.length===1&&Math.abs(caisson.position.y+.35-1.275)<.00001);
 cite.detachBlender();asset.dispose();r.dispose();aulnaie.dispose();
});
for(const seed of [42,233])test('Amer aux vrais pontons '+seed+' : visible uniquement actif, pied posé hors emprise du canot',async()=>{
 const s=newWorld(seed),r=makeGouletOuvrages(seed),aulnaie=await actualAulnaieModel();r.useBlender(aulnaie.model);
 const lamp=r.group.getObjectByName('AmerAulnaie')!,{frame,optic}=await actualAmerModels();assert.equal(lamp.visible,false);
 s.veillemerPonton=true;r.sync(s,frame,optic.model);assert.equal(lamp.visible,true);
 const deck=r.group.getObjectByName('ponton-veillemer')!,p=lamp.position,b=new T.Box3().setFromObject(lamp);
 const y=height(deck,p.x,p.z)!;
 assert.ok(Math.abs(b.min.y-y)<.012);assert.ok(b.max.y-y>=1.4);
 assert.ok(b.max.z<PONTON_AULNAIE.berth.z-1.76,'hors longueur du canot au mouillage');
 assert.ok(Math.abs(p.x-PONTON_AULNAIE.land.x)<=1.1-.08);
 const cite=makeCiteScene(seed),asset=await actualCiteModel();cite.useBlender(asset.model);const c=cite.root.getObjectByName('AmerCite')!;
 cite.sync(s);assert.equal(c.visible,false);s.cite={ouvrage:'terrasses'};cite.sync(s);assert.equal(c.visible,false);
 s.cite={ouvrage:'ponton'};cite.sync(s,frame,optic.model);assert.equal(c.visible,true);
 const box=new T.Box3().setFromObject(c);assert.ok(Math.abs(box.min.y-1.275)<.012);
 const local=c.position;assert.ok(local.x>41.8&&local.x<42.87&&Math.abs(local.z)<11.65);
 cite.detachBlender();asset.dispose();r.dispose();aulnaie.dispose();optic.dispose();
});
test('Les deux amers réemploient le vrai Blender de la lanterne et ses pigments, posé sans débord',async()=>{
 const {GLTFLoader}=await import('three/addons/loaders/GLTFLoader.js');
 const {readFileSync}=await import('node:fs');const raw=readFileSync(new URL('../src/assets/rivage.glb',import.meta.url));
 const {scene}=await new GLTFLoader().parseAsync(raw.buffer.slice(raw.byteOffset,raw.byteOffset+raw.byteLength),'');
 const {optic}=await actualAmerModels();
 const model=(scene.getObjectByName('lantern') as T.Mesh).geometry,seed=42,s=newWorld(seed),r=makeGouletOuvrages(seed),aulnaie=await actualAulnaieModel();r.useBlender(aulnaie.model);
 s.veillemerPonton=true;r.sync(s,model,optic.model);const a=r.group.getObjectByName('AmerAulnaie')!,box=new T.Box3().setFromObject(a);
 assert.ok(Math.abs(box.min.y-height(r.group.getObjectByName('ponton-veillemer')!,a.position.x,a.position.z)!)<.01);
 assert.ok(box.min.x>=PONTON_AULNAIE.land.x-1.1&&box.max.x<=PONTON_AULNAIE.land.x+1.1);
 assert.ok(box.max.z<PONTON_AULNAIE.berth.z-1.76);
 const g=makeCiteScene(seed),asset=await actualCiteModel();g.useBlender(asset.model);s.cite={ouvrage:'ponton'};g.sync(s,model,optic.model);const c=g.root.getObjectByName('AmerCite')!,bc=new T.Box3().setFromObject(c);
 assert.ok(Math.abs(bc.min.y-1.275)<.001);assert.ok(bc.max.x<42.875&&bc.max.z<11.65);
 g.detachBlender();asset.dispose();let disposed=0;model.addEventListener('dispose',()=>disposed++);r.dispose();aulnaie.dispose();assert.equal(disposed,0,'source Blender partagée non libérée');optic.dispose();
});
for(const seed of [42,233])test('Sol affiché (pas seulement moteur) '+seed+' : l’ancien plan .93 clignote, la nouvelle surface le dépasse',async()=>{
 const {makeShoalVisual}=await import('../src/shoal-visual.ts');
 const t=makeShoalVisual(seed,'visite'),relief=t.getObjectByName('Goulet noir / relief')!;
 const r=makeGouletOuvrages(seed),aulnaie=await actualAulnaieModel();r.useBlender(aulnaie.model);
 let oldCoplanar=0,min=Infinity;
 for(const [name,x0,x1,z0,z1] of [['digue-oseraie',-15,2,32.6,35.4],['digue-mare',0,15,32.6,35.4],['claie-couchee',-15,1.2,35.35,37.45],['ponton-veillemer',-16.1,-13.9,36.4,41.35]] as const){
  const deck=r.group.getObjectByName(name)!;
  for(let x=x0+.03;x<x1;x+=.4)for(let z=z0+.03;z<z1;z+=.4){
   const floor=height(relief,x,z)??0,y=height(deck,x,z)!;
   if(name.startsWith('digue')&&Math.abs(floor-.93)<.001)oldCoplanar++;
   min=Math.min(min,y-floor);
  }
 }
 assert.ok(oldCoplanar>100);assert.ok(min>=.02);
 r.dispose();aulnaie.dispose();t.traverse(o=>{if(o instanceof T.Mesh){o.geometry.dispose();for(const m of Array.isArray(o.material)?o.material:[o.material])m.dispose();}});
});
