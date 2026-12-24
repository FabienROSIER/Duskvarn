import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {createHash} from 'node:crypto';
import * as T from 'three';
import {GLTFLoader} from 'three/addons/loaders/GLTFLoader.js';

const path=new URL('../src/assets/mur-fenetre-ii.glb',import.meta.url);
const artwork=new URL('../art/paroi-fenetre-ii/MurFenetreII.glb',import.meta.url);
const sha='03af1baf85afb4ab2de7dd95213224f94428aa1c9884b5af94baa7babda31f9d';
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
 const m=await import('../src/fenetre-ii-blender.ts').catch(()=>undefined);
 assert.ok(m,'Contrat Fenêtre II strict absent');return m;
}
type G=Awaited<ReturnType<typeof parsed>>;
const meshes=(g:G)=>g.scene.children as T.Mesh<T.BufferGeometry,T.MeshStandardMaterial>[];
const names=['WindowWallII_Frame','WindowWallII_ShutterLeft','WindowWallII_ShutterRight'];
test('GLB II runtime strictement identique à l’art scellé, trois nœuds d’identité et un atlas opaque',()=>{
 const b=bytes(),n=b.readUInt32LE(12),j=JSON.parse(b.toString('utf8',20,20+n));
 assert.equal(b.length,197032);assert.equal(createHash('sha256').update(b).digest('hex'),sha);
 assert.deepEqual(b,readFileSync(artwork));assert.deepEqual(j.nodes,names.map((name,mesh)=>({mesh,name})));
 assert.equal(j.images.length,1);assert.equal(j.images[0].mimeType,'image/jpeg');assert.equal(j.materials[0].alphaMode??'OPAQUE','OPAQUE');
 assert.equal(j.animations,undefined);assert.equal(j.skins,undefined);
 assert.deepEqual(j.meshes.map((m:any)=>j.accessors[m.primitives[0].indices].count),[4056,324,324]);
});
test('réelle ouverture et fermeture : géométrie exacte, rayons des deux côtés, pas de changement de matériel',async()=>{
 const {selectFenetreIIRig,acceptFenetreIIModel,createWindowIIMount,applyWindowIIState}=await contract(),g=await parsed();
 const rig=selectFenetreIIRig(g.scene);assert.ok(rig);assert.deepEqual([rig.frame,rig.left,rig.right],meshes(g));
 const asset=acceptFenetreIIModel(g),root=createWindowIIMount(asset.rig,'open');
 for(const closed of [false,true]){
  applyWindowIIState(root,closed?'closed':'open');root.updateMatrixWorld(true);
  assert.equal(root.children[1].position.x,closed?.55:0);assert.equal(root.children[2].position.x,closed?-.55:0);
  for(const angle of [0,15,-15,30,-30,45,-45,54.55,-54.55])for(const x of [-.49,-.25,-.03,-.001,0,.001,.03,.25,.49])for(const y of [.861,1.3,1.759]){
   const dx=Math.tan(angle*Math.PI/180),a=new T.Vector3(x+dx*(-2-.185),y,-2),b=new T.Vector3(x+dx*(2-.185),y,2);
   for(const [from,to] of [[a,b],[b,a]]){
    const ray=new T.Raycaster(from,to.clone().sub(from).normalize(),0,6),hits=ray.intersectObject(root,true);
    if(closed)assert.ok(hits.length,'rayon fermé '+[angle,x,y]);
    else if([-.195,.265].every(z=>Math.abs(x+dx*(z-.185))<.4999))assert.equal(hits.length,0,'rayon ouvert '+[angle,x,y]);
   }
  }
 }
 asset.dispose();
});
type Alter=(g:G)=>void;
const alterations:[string,Alter][]=[
 ['nom',g=>{meshes(g)[1].name='Autre';}],
 ['pivot',g=>{meshes(g)[1].position.x=.55;}],
 ['racine hors origine',g=>{g.scene.position.y=.01;}],
 ['rotation',g=>{meshes(g)[2].rotation.z=.1;}],
 ['échelle',g=>{meshes(g)[0].scale.x=1.1;}],
 ['maillage manquant',g=>{meshes(g)[1].removeFromParent();}],
 ['objet caché supplémentaire',g=>{const o=new T.Group();o.visible=false;g.scene.add(o);}],
 ['volet invisible',g=>{meshes(g)[2].visible=false;}],
 ['matériau transparent',g=>{meshes(g)[0].material.transparent=true;}],
 ['couleur non écrite',g=>{meshes(g)[0].material.colorWrite=false;}],
 ['matière invisible',g=>{meshes(g)[0].material.visible=false;}],
 ['alpha',g=>{meshes(g)[0].material.alphaTest=.01;}],
 ['atlas absent',g=>{meshes(g)[0].material.map=null;}],
 ['atlas mauvaise taille',g=>{meshes(g)[0].material.map!.image=new Bitmap(512,512);}],
 ['atlas décalé',g=>{meshes(g)[0].material.map!.offset.x=.1;}],
 ['UV invalide',g=>{meshes(g)[1].geometry.getAttribute('uv').setX(0,-.2);}],
 ['normal invalide',g=>{meshes(g)[2].geometry.getAttribute('normal').setXYZ(0,0,0,0);}],
 ['index invalide',g=>{meshes(g)[2].geometry.index!.setX(0,216);}],
 ['draw partiel',g=>{meshes(g)[0].geometry.setDrawRange(0,3);}],
 ['morph',g=>{meshes(g)[1].geometry.morphAttributes.position=[meshes(g)[1].geometry.getAttribute('position').clone()];}],
 ['NaN',g=>{meshes(g)[0].geometry.getAttribute('position').setX(0,NaN);}],
 ['dimension fausse',g=>{meshes(g)[2].geometry.getAttribute('position').setX(0,1.2);}],
];
for(const [name,mutate] of alterations)test('refus du vrai GLB altéré : '+name,async()=>{
 const {selectFenetreIIRig}=await contract(),g=await parsed();mutate(g);assert.equal(selectFenetreIIRig(g.scene),null);
});
function moveInteriorTriangle(g:G,point:number[][]){
 const geo=meshes(g)[0].geometry,p=geo.getAttribute('position'),ix=geo.index!;
 geo.computeBoundingBox();const old=geo.boundingBox!.clone();
 const inside=(i:number)=>[0,1,2].every(j=>p.getComponent(i,j)>old.min.getComponent(j)+.0001&&p.getComponent(i,j)<old.max.getComponent(j)-.0001);
 let ids:number[]|undefined;
 for(let i=0;i<ix.count;i+=3){const t=[ix.getX(i),ix.getX(i+1),ix.getX(i+2)];if(t.every(inside)){ids=t;break;}}
 assert.ok(ids);ids.forEach((id,i)=>p.setXYZ(id,...point[i] as [number,number,number]));
 geo.computeBoundingBox();assert.ok(geo.boundingBox!.min.distanceTo(old.min)<1e-6&&geo.boundingBox!.max.distanceTo(old.max)<1e-6);
}
for(const [name,pts] of [
 ['fausse feuille dans baie',[[-.2,1.05,0],[.2,1.05,0],[0,1.5,0]]],
 ['triangle de chant dans baie',[[0,1.05,-.1],[0,1.5,-.1],[0,1.3,.1]]],
 ['obstacle de course sur aile',[[-.85,1.1,.15],[-.7,1.2,.15],[-.7,1.4,.15]]],
] as const)test('refus géométrique : '+name,async()=>{
 const {selectFenetreIIRig}=await contract(),g=await parsed();moveInteriorTriangle(g,pts.map(p=>[...p]));assert.equal(selectFenetreIIRig(g.scene),null);
});
test('rejette un volet troué au joint fermé sans changer AABB, nombre de triangles ni pivot',async()=>{
 const {selectFenetreIIRig}=await contract(),g=await parsed(),geo=meshes(g)[1].geometry,p=geo.getAttribute('position'),ix=geo.index!;
 let altered=0;
 for(let i=0;i<ix.count;i+=3){
  const a=ix.getX(i),b=ix.getX(i+1),c=ix.getX(i+2);
  if([a,b,c].every(id=>p.getX(id)>-.666)){ix.setX(i+1,a);ix.setX(i+2,a);altered++;}
 }
 assert.ok(altered>0);assert.equal(ix.count,324);
 assert.equal(selectFenetreIIRig(g.scene),null);
});
test('montage strict et clé de pose II : état, identité réellement montée, aucun substitut',async()=>{
 const {acceptFenetreIIModel,createWindowIIMount,applyWindowIIState,mountedWindowIIRig,windowIIMountKey}=await contract(),a=acceptFenetreIIModel(await parsed());
 const stage=new T.Group(),root=createWindowIIMount(a.rig,'open','pose-1');stage.add(root);root.position.set(3,1,4);root.rotation.y=-.4;
 const pose={id:'pose-1',x:3,y:1,z:4,a:.4,windowShutters:'open' as 'open'|'closed'};
 const s={seed:42,region:'home',buildings:[{...pose,kind:'fenetre'}]};
 const key=windowIIMountKey(s);assert.ok(key);assert.equal(mountedWindowIIRig(stage,root,a.rig,pose),true);
 assert.equal(mountedWindowIIRig(stage,root,a.rig,{...pose,id:'pose-2'}),false);
 pose.windowShutters='closed';s.buildings[0].windowShutters='closed';assert.notEqual(windowIIMountKey(s),key);
 assert.equal(mountedWindowIIRig(stage,root,a.rig,pose),false);applyWindowIIState(root,'closed');
 assert.equal(mountedWindowIIRig(stage,root,a.rig,pose),true);
 root.children[1].position.x=.35;assert.equal(mountedWindowIIRig(stage,root,a.rig,pose),false);
 applyWindowIIState(root,'closed');root.children[1].matrixAutoUpdate=false;root.children[1].matrix.makeTranslation(.21,0,0);assert.equal(mountedWindowIIRig(stage,root,a.rig,pose),false);root.children[1].matrixAutoUpdate=true;applyWindowIIState(root,'closed');root.children[2].visible=false;assert.equal(mountedWindowIIRig(stage,root,a.rig,pose),false);
 root.children[2].visible=true;const right=root.children[2] as T.Mesh;right.material=new T.MeshStandardMaterial();assert.equal(mountedWindowIIRig(stage,root,a.rig,pose),false);
 a.dispose();
});
test('refus libère toutes les géométries, matière et atlas partagé une fois ; dispose valide idempotent',async()=>{
 const {acceptFenetreIIModel}=await contract();
 await withImageDecoder(async()=>{for(const invalid of [true,false]){
  const g=await parsed(),parts=meshes(g),material=parts[0].material,t=material.map!,bitmap=t.image as Bitmap;
  let disposed=0;for(const x of [...parts.map(m=>m.geometry),material,t])x.addEventListener('dispose',()=>disposed++);
  if(invalid){parts[1].position.x=.1;assert.throws(()=>acceptFenetreIIModel(g),/Fenêtre II/);}
  else{const a=acceptFenetreIIModel(g);a.dispose();a.dispose();}
  assert.equal(disposed,5);assert.equal(bitmap.closed,true);
 }});
});
test('makeFenetreII charge le vrai GLB via data URL ; refuse une autre scène ou animation',async()=>{
 const {acceptFenetreIIModel,makeFenetreII}=await contract();
 const g=await parsed();g.animations.push(new T.AnimationClip('cache',1,[]));assert.throws(()=>acceptFenetreIIModel(g),/Fenêtre II/);
 const g2=await parsed();g2.scenes.push(new T.Group());assert.throws(()=>acceptFenetreIIModel(g2),/Fenêtre II/);
 await withImageDecoder(async()=>{const a=await makeFenetreII('data:model/gltf-binary;base64,'+bytes().toString('base64'));assert.equal(a.rig.frame.name,names[0]);a.dispose();});
});
