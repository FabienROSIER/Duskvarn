import {test} from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync,existsSync} from 'node:fs';
import {createHash} from 'node:crypto';
import * as T from 'three';
import {newWorld,place,serialize,restore,manage,stock,step,act} from '../src/world.ts';

const rawFile=new URL('../src/assets/construction-bois.glb',import.meta.url);
function fixture(){
  assert.ok(existsSync(rawFile),'GLB Blender final absent');
  const raw=readFileSync(rawFile);
  const n=raw.readUInt32LE(12),j=JSON.parse(raw.toString('utf8',20,20+n)),bin=20+n+8;
  return {raw,j,bin};
}
async function contract(){
  const m=await import('../src/construction-blender.ts').catch(()=>undefined);
  assert.ok(m,'Contrat Blender/charnière absent');
  return m;
}
function rig(){
  const {raw,j,bin}=fixture(),root=new T.Group();
  const mat=new T.MeshStandardMaterial({map:new T.Texture()});
  for(const node of j.nodes){
    const p=j.meshes[node.mesh].primitives[0],g=new T.BufferGeometry();
    for(const [name,attr] of [['position','POSITION'],['normal','NORMAL'],['uv','TEXCOORD_0']] as const){
      const a=j.accessors[p.attributes[attr]],v=j.bufferViews[a.bufferView],len=name==='uv'?2:3;
      assert.equal(a.componentType,5126);const base=bin+(v.byteOffset??0)+(a.byteOffset??0);
      assert.ok(!v.byteStride||v.byteStride===4*len);
      const data=new Float32Array(a.count*len);
      for(let i=0;i<data.length;i++)data[i]=raw.readFloatLE(base+i*4);
      g.setAttribute(name,new T.BufferAttribute(data,len));
    }
    const a=j.accessors[p.indices],v=j.bufferViews[a.bufferView],base=bin+(v.byteOffset??0)+(a.byteOffset??0);
    const index=new Uint32Array(a.count);
    for(let i=0;i<index.length;i++)index[i]=a.componentType===5123?raw.readUInt16LE(base+i*2):raw.readUInt32LE(base+i*4);
    g.setIndex(new T.BufferAttribute(index,1));
    const mesh=new T.Mesh(g,mat);mesh.name=node.name;root.add(mesh);
  }
  return root;
}
test('GLB Blender final de la planche, 3 pièces, une matière JPEG, budget exact',()=>{
  const {raw,j}=fixture();
  assert.equal(raw.length,279212);assert.equal(createHash('sha256').update(raw).digest('hex'),'52abb5fab7e00f175024513ce79f71463c926d8af4d9e043fdebbf56fa203b79');
  assert.equal(j.materials.length,1);assert.equal(j.images.length,1);assert.equal(j.animations,undefined);
  assert.deepEqual(j.nodes.map((n:any)=>n.name).sort(),['DoorLeaf','DoorPosts','WallII']);
});
test('contrat DOM Three réel : battant monté sans second offset, deux orientations de racine, fermeture exacte',async()=>{
  const {selectConstructionRig,doorVisual}=await contract(),r=rig(),parts=selectConstructionRig(r);
  assert.ok(parts);const root=new T.Group(),door=doorVisual(root,parts);
  for(const a of [0,Math.PI/4])for(const open of [false,true]){
    root.rotation.y=-a;door.hinge.rotation.y=open?Math.PI/2:0;root.updateMatrixWorld(true);
    assert.deepEqual(door.hinge.position.toArray(),[-1.11,0,.03]);
    assert.deepEqual(door.leaf.position.toArray(),[0,0,0]);
    assert.deepEqual(door.posts.position.toArray(),[0,0,0]);
    const v=new T.Vector3(),p=door.leaf.geometry.getAttribute('position');
    for(let i=0;i<p.count;i++){
      v.fromBufferAttribute(p,i);door.leaf.localToWorld(v);root.worldToLocal(v);
      assert.ok(open?(v.x>=-1.22-1e-5&&v.x<=-1.03+1e-5&&v.z>=-2.14&&v.z<=.12):(Math.abs(v.x)<=1.385&&v.z>=-.195&&v.z<=.265));
    }
  }
  parts.DoorLeaf.position.x=1.08;assert.equal(selectConstructionRig(r),null);
});
test('barrière limitée au voisinage des vrais ouvrages sur la rive active sans mutation du carnet',async()=>{
  const {constructionAssetBarrier}=await import('../src/construction-display.ts').catch(()=>({constructionAssetBarrier:null}));
  assert.ok(constructionAssetBarrier,'barrière absente');
  const s=newWorld(42),p={x:s.player.x+3,z:s.player.z};
  Object.assign(s.bag,{bois:60,pierre:20,fibre:20});
  assert.ok(place(s,'etabli',{x:s.player.x,z:s.player.z-3},0).ok);
  assert.equal(constructionAssetBarrier(s,false,false),false);
  assert.ok(place(s,'porte',p,0).ok);const old=serialize(s);
  assert.equal(constructionAssetBarrier(s,false,false),true);
  assert.equal(constructionAssetBarrier(s,true,false),false);
  assert.equal(constructionAssetBarrier(s,false,true),false);
  assert.equal(serialize(s),old);
  s.player.x=p.x+6.01;assert.equal(constructionAssetBarrier(s,false,false),false);
});
test('vrai Mur II et porte gardent stocks, id et état en reprise; traversée depuis les deux côtés',async()=>{
  const {constructionVariant}=await contract();
  const s=newWorld(118),p={x:-9,z:17};
  Object.assign(s.player,{x:-9,z:14.3});s.bag={bois:6,pierre:0,fibre:2,baies:0};
  assert.ok(place(s,'mur',p,0).ok);const wall=s.buildings[0];assert.equal(constructionVariant(wall),'WallI');
  s.atelier={...stock(s),planche:3,corde:1};s.buildings.push({id:'pose-2',kind:'etabli',x:-11,z:15,a:0});
  assert.ok(manage(s,wall.id,'brace').ok);assert.equal(manage(s,wall.id,'brace').ok,false);
  assert.equal(s.atelier.planche,1);assert.equal(s.atelier.corde,0);
  const re=restore(serialize(s))!;assert.equal(constructionVariant(re.buildings[0]),'WallII');assert.equal(re.buildings[0].id,wall.id);
  const t=newWorld(42),q={x:t.player.x+3,z:t.player.z};Object.assign(t.bag,{bois:60,pierre:20,fibre:20});
  assert.ok(place(t,'etabli',{x:t.player.x,z:t.player.z-3},0).ok);const before={...t.bag};assert.ok(place(t,'porte',q,0).ok);
  assert.equal(t.bag.bois,before.bois-4);assert.equal(t.bag.fibre,before.fibre-1);
  assert.equal(constructionVariant(t.buildings.at(-1)!),'Door');
  Object.assign(t.player,{x:q.x,z:q.z-1.1});assert.equal(act(t).ok,true);
  const u=restore(serialize(t))!;assert.equal(u.buildings.at(-1)?.doorOpen,true);
  for(let i=0;i<80;i++)step(u,1/60,{x:0,z:1});assert.ok(u.player.z>q.z+1);
  Object.assign(u.player,{x:q.x,z:q.z+1.1});assert.equal(act(u).ok,true);assert.equal(u.buildings.at(-1)?.doorOpen,undefined);
});
test('réessai transport distinct après 12 s bornées, réponse tardive nettoyée',async()=>{
  const {constructionDeadline,constructionRetryUrl}=await contract();
  const url='https://example.invalid/construction.glb';
  assert.equal(constructionRetryUrl(url,1),url);assert.equal(constructionRetryUrl(url,2),url+'?retry=2');
  let done!:(asset:{dispose():void})=>void,disposed=0;
  const old=constructionDeadline(()=>new Promise(res=>{done=res;}),5);
  await assert.rejects(old,/Délai/);
  const asset={dispose(){disposed++}};
  assert.equal(await constructionDeadline(async()=>asset),asset);
  done(asset);await new Promise(r=>setTimeout(r,0));assert.equal(disposed,1);
});
test('Mur II existant : vrai Mur I temporaire sûr; pas de collision invisible si aucun mesh',async()=>{
  const {constructionAssetBarrier}=await import('../src/construction-display.ts');
  const s=newWorld(118);Object.assign(s.player,{x:-9,z:14.3});s.bag={bois:6,pierre:0,fibre:2,baies:0};
  assert.ok(place(s,'mur',{x:-9,z:17},0).ok);
  s.atelier={...stock(s),planche:3,corde:1};s.buildings.push({id:'pose-2',kind:'etabli',x:-11,z:15,a:0});
  assert.ok(manage(s,s.buildings[0].id,'brace').ok);
  assert.equal(constructionAssetBarrier(s,false,false,true),false);
  assert.equal(constructionAssetBarrier(s,false,false,false),true);
  assert.equal(constructionAssetBarrier(s,true,false,false),false);
});

test('Mur I ancien sans vrai modèle : garde la zone et les octets du carnet même si le pack porte est prêt',async()=>{
  const {constructionAssetBarrier}=await import('../src/construction-display.ts');
  const s=newWorld(118);Object.assign(s.player,{x:-9,z:14.3});s.bag={bois:6,pierre:0,fibre:2,baies:0};
  assert.ok(place(s,'mur',{x:-9,z:17},0).ok);const old=serialize(s);
  assert.equal(constructionAssetBarrier(s,true,false,false),true);
  assert.equal(constructionAssetBarrier(s,true,false,true),false);
  assert.equal(constructionAssetBarrier(s,true,true,false),false);
  assert.equal(serialize(s),old);
  s.player.x=0;assert.equal(constructionAssetBarrier(s,true,false,false),false);
});

test('potager et scierie anciens : aucun obstacle de production invisible sur la rive active',async()=>{
  const contract=await import('../src/construction-display.ts') as {productionAssetBarrier?:(s:ReturnType<typeof newWorld>,r:{jardin:boolean;scierie:boolean},e:boolean)=>boolean};
  assert.ok(contract.productionAssetBarrier,'barrière des postes de production absente');
  for(const kind of ['jardin','scierie'] as const){
    const s=newWorld(42);Object.assign(s.bag,{bois:60,pierre:20,fibre:20});
    const p=Array.from({length:16},(_,i)=>({x:Math.round(s.player.x+Math.sin(i*Math.PI/8)*2.8),z:Math.round(s.player.z+Math.cos(i*Math.PI/8)*2.8)})).find(q=>place(s,kind,q,0).ok);
    assert.ok(p);const old=serialize(s);
    const ready={jardin:kind!=='jardin',scierie:kind!=='scierie'};
    assert.equal(contract.productionAssetBarrier(s,ready,false),true);
    assert.equal(contract.productionAssetBarrier(s,{jardin:true,scierie:true},false),false);
    assert.equal(contract.productionAssetBarrier(s,ready,true),false);
    assert.equal(serialize(s),old);
    s.player.x=p.x+6.01;assert.equal(contract.productionAssetBarrier(s,ready,false),false);
  }
});
