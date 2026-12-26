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
 assert.equal(createHash('sha256').update(bytes).digest('hex'),'129289e317cd225755a77ab30b89e7edc2be20ed747efffe268e37b0e148f2b2');assert.ok(bytes.length<850000);
 const scene=await load(),parts=selectStationUpgrades(scene)!;assert.ok(parts);assert.deepEqual(Object.keys(parts),['Mur','Etabli','Scierie','Jardin']);
 const count=Object.values(parts).reduce((n,m)=>n+m.geometry.index!.count/3,0);assert.equal(count,8954);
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

// The original .139 byte fingerprints were measured directly from the original
// glTF accessors. Use the actual delivered binary, not a geometry-only fixture.
const sha=(b:Uint8Array)=>createHash('sha256').update(b).digest('hex');
function glbRaw(raw:Buffer){const jsonLength=raw.readUInt32LE(12);const j=JSON.parse(raw.subarray(20,20+jsonLength).toString('utf8')),bin=28+jsonLength;
 const view=(i:number)=>{const v=j.bufferViews[i],start=bin+(v.byteOffset??0);return raw.subarray(start,start+v.byteLength);};
 const accessor=(i:number)=>{const a=j.accessors[i],stride=({5126:4,5125:4,5123:2,5121:1} as Record<number,number>)[a.componentType]*({SCALAR:1,VEC2:2,VEC3:3,VEC4:4} as Record<string,number>)[a.type];assert.ok(stride);assert.equal(j.bufferViews[a.bufferView].byteStride,undefined);return {stride,buf:view(a.bufferView).subarray(a.byteOffset??0,(a.byteOffset??0)+a.count*stride),count:a.count};};
 const primitive=(name:string)=>{const n=j.nodes.find((x:any)=>x.name===name);assert.ok(n);const p=j.meshes[n.mesh].primitives[0];return {p,indices:accessor(p.indices),attributes:Object.fromEntries(Object.entries(p.attributes).map(([field,i])=>[field,accessor(i as number)]))};};
 return {j,view,primitive};}
test('Scierie II : asset Blender éditable, atlas et les trois autres modèles bit-exacts, premier bâti historique intact',()=>{
 const {j,view,primitive}=glbRaw(bytes);assert.match(j.asset.generator,/Blender I\/O/);assert.equal(j.images.length,1);assert.equal(j.materials.length,1);assert.equal(j.images[0].mimeType,'image/jpeg');assert.equal(sha(view(j.images[0].bufferView)),'060255862e46c7febf91129897f7917360be5d801cd94dba4fe509f981ee276b');
 assert.equal(sha(readFileSync(new URL('../art/scierie-lisibilite-ii/AteliersScierieII.blend',import.meta.url))),'f0eb3b912c37cf3ee5f9ad3b1e70e68e2e79ca9f1e5b7dc18ab8f102af292862');
 const originals={Mur:['f1972cb41d0e6a3ab973b8f9f30ad1b08fd04530086e16363a9e20162e394064','403baf4bfa54a8d09c9d242d2e4f3b6670d19809137dfd8dca6d68112311986a','70aa1e03daef76bf4651df4145ffbe6f25235607835a7554005046f6b5b1ae63','54e0d2be214bc554e11ebdab306d276723c5ef2c64101bf10abb54c65e5bff49'],Etabli:['c09c2c4c09c58b91108bf31614ff3e18b880ecea8a7f225db26cf856d458d5e5','82f20f1af7fe7a6337a7ed42f04b8adb66b58c59d6e1ee4de35140fddc537e2c','c066a24d17a3607a692853f2f69f9095d47fd250cc0be6b31a6b0c4c78816dfa','4030deb176cccd9e92c4de533008ddeef65d888c6abaaa4c9f1380fca92b4d26'],Jardin:['b496ae3e6123d20cc4deb57c3e051913b9ef47ec4e243ca3621c68df83182120','523b003105bc3d699176a4ab7038df52bfcbf81b8c243dc8e25b0ce3640142f7','395aaac4c6bc0116d52efcbdc172afa006b5dcc111b04c9843d47f5a26603548','373ea308ccdd19bb92f916c02c27a5ec7fa5a5191060e065646b65c78183fc52']};
 for(const [name,expected] of Object.entries(originals)){const p=primitive(name);assert.deepEqual(['POSITION','NORMAL','TEXCOORD_0'].map(k=>sha(p.attributes[k].buf)).concat(sha(p.indices.buf)),expected);}
 const p=primitive('Scierie'),idx=(i:number)=>p.indices.stride===2?p.indices.buf.readUInt16LE(i*2):p.indices.buf.readUInt32LE(i*4);const originalTrianglePayload=['abc1bce81ba75cf6d36723bbd3d82e64dcf1b4ca6e1b510471b988bd98762b34','2f95ff6881a51465a4bbb7d21dae335d4ca0936ad87cbd598af1562182358ae9','eea94401363303582374f8efa076e4bcdf5e1b40765aa8eae3777e6d4b49efa9'];
 assert.deepEqual(['POSITION','NORMAL','TEXCOORD_0'].map(k=>{const a=p.attributes[k];return sha(Buffer.concat(Array.from({length:1304*3},(_,i)=>a.buf.subarray(idx(i)*a.stride,(idx(i)+1)*a.stride))));}),originalTrianglePayload);
});
test('Scierie II : les 664 triangles nouveaux ne rencontrent ni le volume balayé de la lame ni le stock au maximum',async()=>{
 const s=glbRaw(bytes).primitive('Scierie'),src=readFileSync(new URL('../src/assets/scierie.glb',import.meta.url)),g=glbRaw(src);
 const bounds=(name:string)=>{const p=g.primitive(name),b=p.attributes.POSITION.buf;const lo=[Infinity,Infinity,Infinity],hi=[-Infinity,-Infinity,-Infinity];for(let i=0;i<b.length;i+=12)for(let k=0;k<3;k++){const v=b.readFloatLE(i+4*k);lo[k]=Math.min(lo[k],v);hi[k]=Math.max(hi[k],v);}return {lo,hi};};
 assert.equal(sha(src),'af5d4c5c04183fd3b4768ad797c60611c30bf118a814cbc890d7127a552d3781');const blade=bounds('Cutter'),stock=bounds('Lumber');const bladeRad=Math.hypot(Math.max(Math.abs(blade.lo[0]),Math.abs(blade.hi[0])),Math.max(Math.abs(blade.lo[1]),Math.abs(blade.hi[1])));
 // A conservative enclosing box of the true cutter, even under all rotations.
 // New triangles spanning z=0 are the side crowns, separated by x; others
 // are entirely outside the z slab. Stock never reaches the lowest new face.
 const slab=Math.max(Math.abs(blade.lo[2]),Math.abs(blade.hi[2]));const pos=s.attributes.POSITION.buf;assert.equal(s.indices.count,(1304+664)*3);
 for(let t=1304*3;t<s.indices.count;t+=3){const v=Array.from({length:3},(_,k)=>{const i=s.indices.stride===2?s.indices.buf.readUInt16LE((t+k)*2):s.indices.buf.readUInt32LE((t+k)*4);return [0,1,2].map(j=>pos.readFloatLE(i*12+j*4));});const a=v[1].map((x,i)=>x-v[0][i]),b=v[2].map((x,i)=>x-v[0][i]);assert.ok(Math.hypot(a[1]*b[2]-a[2]*b[1],a[2]*b[0]-a[0]*b[2],a[0]*b[1]-a[1]*b[0])/2>1e-10);assert.ok(v.every(p=>p[1]>stock.hi[1]+.09));assert.ok(v.every(p=>p[2]>slab)||v.every(p=>p[2]<-slab)||v.every(p=>p[0]>bladeRad)||v.every(p=>p[0]<-bladeRad),'added triangle intersects conservative swept blade bound');}
});
