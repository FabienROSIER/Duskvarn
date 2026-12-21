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
  Object.assign(s.player,s.rack);assert.ok(choose(s,'toit').ok);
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
