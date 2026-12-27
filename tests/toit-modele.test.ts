import {chooseAndInstallSailFixture} from './sail-install-fixture.ts';
import {test} from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {DoubleSide,MeshStandardMaterial,Texture} from 'three';
import {carrierRoofInReach,firstChoiceShelterId,makeRoofVeil,roofVeiled} from '../src/toit-modele.ts';
import {newWorld,choose,place,restore,serialize,warmth} from '../src/world.ts';

function openGLB(name:string){
  const b=readFileSync(new URL('../src/assets/'+name+'.glb',import.meta.url));
  return JSON.parse(b.toString('utf8',20,20+b.readUInt32LE(12)));
}
test('le vrai abri reprend exactement ses deux parties, l’orientation et ses atlas une seule fois',()=>{
  const doc=openGLB('abri');
  assert.equal(doc.nodes.length,2);assert.equal(doc.meshes.length,2);
  assert.equal(doc.materials.length,2);assert.equal(doc.images.length,2);
  assert.deepEqual(doc.images.map((x:any)=>x.mimeType).sort(),['image/jpeg','image/png']);
  for(const [name,count,min,max,twoSides] of [
    ['Frame',1420,[-1.827846,-.230,-1.338724],[1.838952,2.518263,1.34],false],
    ['Cloth',252,[-1.850,1.901646,-1.340],[1.850,2.490,1.340],true],
  ] as const){
    const node=doc.nodes.find((x:any)=>x.name===name);assert.ok(node);
    assert.deepEqual(node.translation??[0,0,0],[0,0,0]);assert.deepEqual(node.rotation??[0,0,0,1],[0,0,0,1]);assert.deepEqual(node.scale??[1,1,1],[1,1,1]);
    const mesh=doc.meshes[node.mesh];assert.equal(mesh.primitives.length,1);
    const p=mesh.primitives[0], a=p.attributes, pos=doc.accessors[a.POSITION];
    assert.equal(doc.accessors[p.indices].count/3,count);
    assert.equal(pos.count,doc.accessors[a.NORMAL].count);assert.equal(pos.count,doc.accessors[a.TEXCOORD_0].count);
    assert.ok(pos.min.every((v:number,i:number)=>Math.abs(v-min[i])<1e-5));
    assert.ok(pos.max.every((v:number,i:number)=>Math.abs(v-max[i])<1e-5));
    const m=doc.materials[p.material];
    assert.equal(m.doubleSided??false,twoSides);
    assert.equal(m.alphaMode??'OPAQUE','OPAQUE');assert.equal(m.emissiveTexture,undefined);
    assert.deepEqual(m.emissiveFactor??[0,0,0],[0,0,0]);
    assert.equal(doc.textures[m.pbrMetallicRoughness.baseColorTexture.index].source,1);
    assert.equal(doc.textures[m.occlusionTexture.index].source,0);
  }
});
test('seule la toile utilise une seule passe voilée, l’objet opaque garde sa texture et n’est pas modifié',()=>{
  const albedo=new Texture(),m=new MeshStandardMaterial({map:albedo,side:DoubleSide});
  const v=makeRoofVeil(m);
  assert.notEqual(v,m);assert.equal(v.map,albedo);assert.equal(v.side,DoubleSide);
  assert.equal(v.forceSinglePass,true);assert.equal(v.transparent,true);assert.equal(v.opacity,.31);assert.equal(v.depthWrite,false);
  assert.equal(m.transparent,false);assert.equal(m.opacity,1);assert.equal(m.depthWrite,true);
  assert.equal(roofVeiled(1.69,'joueur'),true);assert.equal(roofVeiled(1.70,'joueur'),false);
  assert.equal(roofVeiled(0,'construction'),false);
  v.dispose();m.dispose();albedo.dispose();
});
test('la voile du premier choix reste le dernier toit exactement au refuge, y compris au rechargement',()=>{
  const s=newWorld(42);s.bag={bois:8,pierre:3,fibre:4,baies:0};
  Object.assign(s.player,s.shelter);
  assert.ok(place(s,'toit',s.shelter,0).ok);
  const own=s.buildings[0].id;
  assert.equal(firstChoiceShelterId(s),undefined);
  Object.assign(s.player,s.rack);assert.ok(chooseAndInstallSailFixture(s).ok);
  const saved=restore(serialize(s))!;
  assert.equal(saved.buildings.length,2);
  assert.equal(firstChoiceShelterId(saved),saved.buildings[1].id);
  assert.notEqual(firstChoiceShelterId(saved),own);
  const choiceId=firstChoiceShelterId(saved);
  saved.buildings.reverse();
  assert.equal(firstChoiceShelterId(saved),choiceId);
  assert.equal(saved.cargo,'absent');
  Object.assign(saved.player,saved.shelter);assert.ok(warmth(saved).covered);
});

test('le rayon supplémentaire est borné au porteur et à sa toile sur le Goulet',()=>{
  const read=(name:string)=>restore(readFileSync(new URL('./fixtures/toit-porteur/'+name+'.json',import.meta.url),'utf8'))!;
  const s=read('entree-215'),roof={x:143,z:7},before=serialize(s);
  assert.ok(carrierRoofInReach(s,roof,2.15));
  assert.ok(carrierRoofInReach(s,roof,1.70));
  assert.ok(carrierRoofInReach(s,roof,2.449));
  for(const d of [1.69,2.45,2.52,Infinity,NaN])assert.equal(carrierRoofInReach(s,roof,d),false);
  assert.equal(carrierRoofInReach({...s,region:'home'},roof,2.15),false);
  assert.equal(carrierRoofInReach(s,{x:10,z:7},2.15),false);
  assert.equal(carrierRoofInReach({...s,cameraMode:'construction'},roof,2.15),false);
  assert.equal(carrierRoofInReach(read('monte-bord'),roof,1.99),false);
  assert.equal(carrierRoofInReach(read('pose-bord'),roof,1.97),false);
  assert.equal(serialize(s),before);
});

test('absence de toit garde le foyer protégé même à distance du toit, en distinguant la voile gratuite',async()=>{
  const mod=await import('../src/construction-display.ts') as {roofAssetBarrier?:(s:ReturnType<typeof newWorld>,r:{toit:boolean;voile:boolean},e:boolean)=>boolean};
  assert.ok(mod.roofAssetBarrier,'garde des toits absente');
  const s=newWorld(42);s.bag={bois:40,pierre:20,fibre:20,baies:0};
  Object.assign(s.player,{x:-8,z:5.2,a:0});assert.ok(place(s,'toit',{x:-8,z:8},0).ok);assert.ok(place(s,'feu',{x:-8,z:10.4},0).ok);
  s.player.z=15.5;
  const before=serialize(s),r={toit:false,voile:true};
  assert.equal(mod.roofAssetBarrier(s,r,false),true);
  assert.equal(mod.roofAssetBarrier(s,{...r,toit:true},false),false);
  assert.equal(mod.roofAssetBarrier(s,r,true),false);assert.equal(serialize(s),before);
  s.player.z=16.5;assert.equal(mod.roofAssetBarrier(s,r,false),false);
  Object.assign(s.player,s.rack);assert.ok(chooseAndInstallSailFixture(s).ok);Object.assign(s.player,s.shelter);
  assert.equal(mod.roofAssetBarrier(s,{toit:true,voile:false},false),true);
  assert.equal(mod.roofAssetBarrier(s,{toit:true,voile:true},false),false);
  s.region='shoal';assert.equal(mod.roofAssetBarrier(s,{toit:true,voile:false},false),false);
});

test('les deux maillages Rivage historiques sont acceptés, pas un volume de secours ni une autre échelle',async()=>{
  const {GLTFLoader}=await import('three/addons/loaders/GLTFLoader.js');
  const {BoxGeometry,Float32BufferAttribute,Mesh}=await import('three');
  const {validRivageRoof}=await import('../src/rivage-blender.ts');
  const raw=readFileSync(new URL('../src/assets/rivage.glb',import.meta.url));
  const {scene}=await new GLTFLoader().parseAsync(Uint8Array.from(raw).buffer,'');
  for(const name of ['frame','canvas'] as const){
    const part=scene.getObjectByName(name);assert.ok(part instanceof Mesh);
    assert.equal(validRivageRoof(part.geometry,name),true);
    const copy=part.geometry.clone();copy.scale(2,2,2);assert.equal(validRivageRoof(copy,name),false);copy.dispose();
  }
  const fake=new BoxGeometry(3.7,2.4,2.68);fake.setAttribute('color',new Float32BufferAttribute(new Float32Array(fake.getAttribute('position').count*3).fill(1),3));
  assert.equal(validRivageRoof(fake,'frame'),false);assert.equal(validRivageRoof(fake,'canvas'),false);fake.dispose();
});
