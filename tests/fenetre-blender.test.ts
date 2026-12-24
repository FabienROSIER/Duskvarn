import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {createHash} from 'node:crypto';
import * as T from 'three';
import {GLTFLoader} from 'three/addons/loaders/GLTFLoader.js';

const path=new URL('../src/assets/mur-fenetre-i.glb',import.meta.url);
const artwork=new URL('../art/paroi-fenetre/MurFenetreI.glb',import.meta.url);
const sha='2f19a8213053f99e72ac38d6b34413bcfcdaaecd6375eaa0ab301c8f40640252';
const bytes=()=>readFileSync(path);

// Node parses the actual GLB through Three's real loader (geometry, materials, texture buffer).
// Only the platform image decoder is substituted here; read its actual JPEG SOF dimensions.
// Browser texture decode/visibility remains a later integration test, not claimed by this unit suite.
function jpegSize(b:Buffer){
  assert.equal(b.readUInt16BE(0),0xffd8);
  let i=2;
  while(i<b.length){
    assert.equal(b[i++],0xff);
    while(b[i]===0xff)i++;
    const marker=b[i++],length=b.readUInt16BE(i);
    if([0xc0,0xc1,0xc2,0xc3].includes(marker))return {width:b.readUInt16BE(i+5),height:b.readUInt16BE(i+3)};
    if(marker===0xda||marker===0xd9)break;
    assert.ok(length>=2);i+=length;
  }
  throw Error('Atlas JPEG sans dimensions');
}
class Bitmap {
  closed=false;
  readonly width:number;readonly height:number;
  constructor(width:number,height:number){this.width=width;this.height=height;}
  close(){this.closed=true;}
}
async function withImageDecoder<A>(run:()=>Promise<A>){
  const g=globalThis as any,previous={self:g.self,createImageBitmap:g.createImageBitmap,ImageBitmap:g.ImageBitmap,ProgressEvent:g.ProgressEvent};
  g.self=g;g.ImageBitmap=Bitmap;
  g.createImageBitmap=async(blob:Blob)=>{
    assert.equal(blob.type,'image/jpeg');
    const {width,height}=jpegSize(Buffer.from(await blob.arrayBuffer()));
    return new Bitmap(width,height);
  };
  if(!g.ProgressEvent)g.ProgressEvent=class extends Event{constructor(type:string,init:any={}){super(type);Object.assign(this,init);}};
  try{return await run();}
  finally{for(const [k,v] of Object.entries(previous))if(v===undefined)delete g[k];else g[k]=v;}
}
const parsed=()=>withImageDecoder(async()=>{
  const b=bytes();
  return new GLTFLoader().parseAsync(Uint8Array.from(b).buffer as ArrayBuffer,'');
});
async function contract(){
  const m=await import('../src/fenetre-blender.ts').catch(()=>undefined);
  assert.ok(m,'Contrat Blender Fenêtre I absent');
  assert.equal(typeof m.selectFenetreRig,'function');
  assert.equal(typeof m.acceptFenetreModel,'function');
  assert.equal(typeof m.makeFenetre,'function');
  return m;
}
function mesh(gltf:Awaited<ReturnType<typeof parsed>>){return gltf.scene.children[0] as T.Mesh<T.BufferGeometry,T.MeshStandardMaterial>;}

test('GLB scellé identique à l’œuvre réelle, atlas JPEG intégré et pivot identité',()=>{
  const raw=bytes(),n=raw.readUInt32LE(12),j=JSON.parse(raw.toString('utf8',20,20+n));
  assert.equal(raw.length,162384);assert.equal(createHash('sha256').update(raw).digest('hex'),sha);
  assert.deepEqual(raw,readFileSync(artwork));
  assert.equal(raw.toString('ascii',0,4),'glTF');assert.equal(raw.readUInt32LE(4),2);
  assert.deepEqual(j.nodes,[{mesh:0,name:'WindowWallI'}]);
  assert.equal(j.meshes.length,1);assert.equal(j.meshes[0].primitives.length,1);
  assert.equal(j.materials.length,1);assert.equal(j.materials[0].alphaMode??'OPAQUE','OPAQUE');
  assert.equal(j.images.length,1);assert.equal(j.images[0].mimeType,'image/jpeg');
  assert.equal(typeof j.images[0].bufferView,'number');
  assert.equal(j.animations,undefined);assert.equal(j.skins,undefined);
  const p=j.meshes[0].primitives[0];
  assert.equal(j.accessors[p.indices].count,3192);
  for(const key of ['POSITION','NORMAL','TEXCOORD_0'])assert.equal(j.accessors[p.attributes[key]].count,1912);
});

test('la vraie scène GLTFLoader respecte l’ouverture et le soubassement dans les deux sens',async()=>{
  const {selectFenetreRig}=await contract(),gltf=await parsed(),panel=selectFenetreRig(gltf.scene);
  assert.equal(panel,mesh(gltf));assert.ok(panel?.material.map);
  panel.updateMatrixWorld(true);
  for(const dir of [-1,1]){
    for(const x of [-.47,-.25,0,.25,.47])for(const y of [.89,1.3,1.73]){
      const ray=new T.Raycaster(new T.Vector3(x,y,-2*dir),new T.Vector3(0,0,dir),0,4);
      assert.equal(ray.intersectObject(panel).length,0,`baie ${x} ${y} ${dir}`);
    }
    for(const [x,y] of [[0,.4],[0,.8],[0,1.82],[-.57,1.3],[.57,1.3],[-.9,1.3],[.9,1.3]]){
      const ray=new T.Raycaster(new T.Vector3(x,y,-2*dir),new T.Vector3(0,0,dir),0,4);
      assert.ok(ray.intersectObject(panel).length,`partie physique ${x},${y},${dir}`);
    }
  }
  for(const x of [-1.266,1.254]){
    const ray=new T.Raycaster(new T.Vector3(x,-1,.134),new T.Vector3(0,1,0),0,2);
    const hit=ray.intersectObject(panel)[0];
    assert.ok(hit);assert.ok(Math.abs(hit.point.y+.22)<1e-5);
  }
  const asset=(await contract()).acceptFenetreModel(gltf);assert.equal(asset.panel,panel);asset.dispose();
});

type Alter=(gltf:Awaited<ReturnType<typeof parsed>>)=>void;
const mutations:[string,Alter][]=[
  ['nom',g=>{mesh(g).name='Wall';}],
  ['pivot décalé',g=>{mesh(g).position.x=.01;}],
  ['racine déplacée',g=>{g.scene.position.z=.01;}],
  ['rotation enfant',g=>{mesh(g).rotation.y=.1;}],
  ['échelle enfant',g=>{mesh(g).scale.x=1.01;}],
  ['objet supplémentaire caché',g=>{const hidden=new T.Group();hidden.visible=false;g.scene.add(hidden);}],
  ['morph caché',g=>{mesh(g).geometry.morphAttributes.position=[mesh(g).geometry.getAttribute('position').clone()];}],
  ['nombres non finis',g=>{mesh(g).geometry.getAttribute('position').setX(10,NaN);}],
  ['AABB déplacée',g=>{mesh(g).geometry.getAttribute('position').setX(10,2);}],
  ['UV hors atlas',g=>{mesh(g).geometry.getAttribute('uv').setX(0,-.2);}],
  ['UV manquants',g=>{mesh(g).geometry.deleteAttribute('uv');}],
  ['normales nulles',g=>{mesh(g).geometry.getAttribute('normal').setXYZ(0,0,0,0);}],
  ['indice hors maillage',g=>{mesh(g).geometry.index!.setX(0,1912);}],
  ['draw range incomplet',g=>{mesh(g).geometry.setDrawRange(0,3);}],
  ['matériau transparent',g=>{mesh(g).material.transparent=true;}],
  ['alpha test',g=>{mesh(g).material.alphaTest=.3;}],
  ['atlas absent',g=>{mesh(g).material.map=null;}],
  ['atlas de mauvaise taille',g=>{mesh(g).material.map!.image=new Bitmap(512,512);}],
  ['émission',g=>{mesh(g).material.emissive.setRGB(1,0,0);}],
  ['normale artificielle',g=>{mesh(g).material.normalMap=new T.Texture();}],
];
for(const [name,alter] of mutations)test('rejette une altération du vrai asset : '+name,async()=>{
  const {selectFenetreRig}=await contract(),g=await parsed();alter(g);
  assert.equal(selectFenetreRig(g.scene),null);
});

function putTriangleInOpening(gltf:Awaited<ReturnType<typeof parsed>>,edgeOn=false){
  const g=mesh(gltf).geometry,p=g.getAttribute('position'),ix=g.index!;
  g.computeBoundingBox();const {min,max}=g.boundingBox!.clone();
  const interior=(i:number)=>['x','y','z'].every((k,j)=>{
    const value=p.getComponent(i,j);
    return value>min.getComponent(j)+1e-4&&value<max.getComponent(j)-1e-4;
  });
  let ids:number[]|undefined;
  for(let i=0;i<ix.count;i+=3){
    const tri=[ix.getX(i),ix.getX(i+1),ix.getX(i+2)];
    if(tri.every(interior)){ids=tri;break;}
  }
  assert.ok(ids);
  const xyz=edgeOn?[[0,1.05,-.10],[0,1.50,-.10],[0,1.30,.10]]:[[-.2,1.05,0],[.2,1.05,0],[0,1.50,0]];
  ids.forEach((v,i)=>p.setXYZ(v,...xyz[i] as [number,number,number]));
  // Bounds & triangle count remain the genuine ones: an envelope-only contract is insufficient.
  g.computeBoundingBox();
  assert.ok(g.boundingBox!.min.distanceTo(min)<1e-6&&g.boundingBox!.max.distanceTo(max)<1e-6);
  assert.equal(ix.count,3192);
}
for(const edge of [false,true])test('rejette un vrai triangle ajouté dans le vide, '+(edge?'même de chant':'face à la baie'),async()=>{
  const {selectFenetreRig}=await contract(),g=await parsed();putTriangleInOpening(g,edge);
  assert.equal(selectFenetreRig(g.scene),null);
});

test('refus libère géométrie, matière, atlas sans retourner de fallback ; libération valide idempotente',async()=>{
  const {acceptFenetreModel}=await contract();
  await withImageDecoder(async()=>{for(const invalid of [true,false]){
    const g=await parsed(),m=mesh(g),t=m.material.map!,bitmap=t.image as Bitmap;
    let disposed=0;
    for(const x of [m.geometry,m.material,t])x.addEventListener('dispose',()=>disposed++);
    if(invalid){m.position.x=.1;assert.throws(()=>acceptFenetreModel(g),/Fenêtre/);}
    else{const loaded=acceptFenetreModel(g);assert.equal(loaded.panel,m);loaded.dispose();loaded.dispose();}
    assert.equal(disposed,3);assert.equal(bitmap.closed,true);
  }});
});

test('rejette une seconde scène ou animation malgré un panneau authentique',async()=>{
  const {acceptFenetreModel}=await contract();
  {const g=await parsed();g.animations.push(new T.AnimationClip('cache',1,[]));assert.throws(()=>acceptFenetreModel(g),/Fenêtre/);}
  {const g=await parsed();g.scenes.push(new T.Group());assert.throws(()=>acceptFenetreModel(g),/Fenêtre/);}
});

test('makeFenetre charge réellement le GLB via le transport data local, aucun substitut',async()=>{
  const {makeFenetre}=await contract();
  await withImageDecoder(async()=>{
    const loaded=await makeFenetre('data:model/gltf-binary;base64,'+bytes().toString('base64'));
    assert.equal(loaded.panel.name,'WindowWallI');assert.equal(loaded.panel.geometry.index!.count,3192);
    loaded.dispose();
  });
});
