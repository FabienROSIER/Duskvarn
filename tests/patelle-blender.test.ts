import {createHash} from 'node:crypto';
import {readFileSync} from 'node:fs';
import {test} from 'node:test';
import assert from 'node:assert/strict';
import {BufferGeometry,Float32BufferAttribute,Group,Mesh,MeshStandardMaterial,Texture,Vector3} from 'three';
import {applyPatellePose,makePatelleBlender,selectPatelleRig} from '../src/patelle-blender.ts';
import {patellePose} from '../src/patelle-pose.ts';

const raw=readFileSync(new URL('../src/assets/patelle-de-veille.glb',import.meta.url));
const jsonBytes=raw.readUInt32LE(12);
const g=JSON.parse(raw.toString('utf8',20,20+jsonBytes)),bin=28+jsonBytes;
const contract={Base:{pivot:[0,0,0],triangles:196},Coque:{pivot:[0,.27,-.97],triangles:316},Levre:{pivot:[0,.21,.45],triangles:228}} as const;
const close=(a:number,b:number)=>Math.abs(a-b)<1e-5;
test('GLB exact : origine, pivots, une matière et un atlas partagés',()=>{
  assert.equal(createHash('sha256').update(raw).digest('hex'),'bf7b5641acc72207cd0b18f5b388aaf6ee6071bfc1f9c93eeeb1a4a6019b74b3');
  assert.equal(raw.length,59544);
  assert.equal(g.materials.length,1);
  assert.equal(g.images.length,1);
  const root=g.nodes.find((n:{name:string})=>n.name==='PatelleRoot');
  assert.ok(!root.translation&&!root.scale&&!root.rotation);
  assert.deepEqual(new Set(root.children.map((i:number)=>g.nodes[i].name)),new Set(Object.keys(contract)));
  for(const [name,c] of Object.entries(contract)){
    const n=g.nodes.find((n:{name:string})=>n.name===name);
    assert.ok((n.translation??[0,0,0]).every((v:number,i:number)=>close(v,c.pivot[i])));
    assert.ok(!n.scale&&!n.rotation);
    const [prim]=g.meshes[n.mesh].primitives;
    assert.equal(g.meshes[n.mesh].primitives.length,1);
    assert.equal(prim.material,0);
    assert.equal(g.accessors[prim.indices].count/3,c.triangles);
    assert.ok(prim.attributes.NORMAL!==undefined&&prim.attributes.TEXCOORD_0!==undefined);
  }
  const b=g.nodes.find((n:{name:string})=>n.name==='Base');
  const p=g.meshes[b.mesh].primitives[0], a=g.accessors[p.attributes.POSITION],v=g.bufferViews[a.bufferView];
  const start=bin+(v.byteOffset??0)+(a.byteOffset??0),stride=v.byteStride??12;
  assert.equal(Math.min(...Array.from({length:a.count},(_,i)=>raw.readFloatLE(start+i*stride+4))),0);
});

function fixture(){
  const scene=new Group(),root=new Group();root.name='PatelleRoot';scene.add(root);
  const mat=new MeshStandardMaterial({map:new Texture()});
  const meshes={} as Record<keyof typeof contract,Mesh<BufferGeometry,MeshStandardMaterial>>;
  for(const name of Object.keys(contract) as (keyof typeof contract)[]){
    const g=new BufferGeometry(),cnt=contract[name].triangles*3,positions=new Float32Array(cnt*3);
    const box={
      Base:[-1.11,0,-1.416,1.10,.32,1.37],
      Coque:[-1.09,-.03,-.446,1.07,.83,2.29],
      Levre:[-.81,-.12,.21,.74,.06,.99],
    }[name];
    positions.set(box);
    g.setAttribute('position',new Float32BufferAttribute(positions,3));
    g.setAttribute('normal',new Float32BufferAttribute(new Float32Array(cnt*3),3));
    g.setAttribute('uv',new Float32BufferAttribute(new Float32Array(cnt*2),2));
    const part=new Mesh(g,mat);part.name=name;part.position.set(...contract[name].pivot);
    root.add(part);meshes[name]=part;
  }
  return {scene,root,meshes,mat};
}

test('sélection : trois pièces articulables seulement, même matériau, pivots inchangés',()=>{
  const f=fixture(), rig=selectPatelleRig(f.scene);
  assert.ok(rig);
  assert.equal(rig.root,f.root);
  assert.equal(rig.shell,f.meshes.Coque);
  assert.equal(rig.lip,f.meshes.Levre);
  const wrong=fixture();wrong.meshes.Coque.position.z=.97;
  assert.equal(selectPatelleRig(wrong.scene),null);
  const two=fixture();two.meshes.Levre.material=two.mat.clone();
  assert.equal(selectPatelleRig(two.scene),null);
  const naked=fixture();naked.mat.map=null;
  assert.equal(selectPatelleRig(naked.scene),null);
  const extra=fixture();extra.root.add(extra.meshes.Base.clone());
  assert.equal(selectPatelleRig(extra.scene),null);
});

test('la coque annonce la menace avant l’impact et laisse un repli bas lisible, aussi en mouvement réduit',()=>{
  const rest=patellePose('calme',0,false);
  assert.equal(rest.shellPitch,0);
  assert.equal(rest.shellHeight,1);
  for(const reduced of [false,true]){
    assert.deepEqual(patellePose('redressement',1.15,reduced),rest);
    const middle=patellePose('redressement',.58,reduced);
    assert.ok(middle.shellPitch<-.18);
    assert.equal(patellePose('redressement',0,reduced).shellPitch,-.49);
    assert.equal(patellePose('souffle',.18,reduced).shellPitch,-.49);
    const down=patellePose('recuperation',.94,reduced);
    assert.equal(down.shellPitch,0);
    assert.ok(down.shellHeight<.76);
    assert.deepEqual(patellePose('recuperation',0,reduced),rest);
    assert.ok(patellePose('vaincue',0,reduced).shellHeight<down.shellHeight);
  }
  assert.deepEqual(patellePose('redressement',NaN,false),rest);
});

test('une pose laisse intacts le cap, le parent, les appuis et les axes horizontaux',()=>{
  const f=fixture(), rig=selectPatelleRig(f.scene);
  assert.ok(rig);
  const parent=new Group();parent.position.set(17,2,46);parent.rotation.y=1.14;parent.add(f.scene);
  f.scene.position.set(.1,.2,.3);f.scene.rotation.set(.03,0,.1);
  f.root.scale.setScalar(.85);
  const feet=f.meshes.Base.position.clone();
  const pitch=f.scene.rotation.clone();
  applyPatellePose(rig,patellePose('redressement',0,false));
  assert.deepEqual(f.scene.position.toArray(),[.1,.2,.3]);
  assert.deepEqual(f.scene.rotation.toArray(),pitch.toArray());
  assert.deepEqual(parent.position.toArray(),[17,2,46]);
  assert.deepEqual(parent.scale.toArray(),[1,1,1]);
  assert.deepEqual(f.root.scale.toArray(),[.85,.85,.85]);
  assert.deepEqual(f.meshes.Base.position.toArray(),feet.toArray());
  assert.equal(f.meshes.Coque.position.z,-.97);
  const look=new Vector3(0,0,1).applyQuaternion(f.meshes.Coque.quaternion);
  assert.ok(look.y>.45); // Pour le pivot X négatif, l’avant +Z monte vraiment.
  applyPatellePose(rig,patellePose('calme',0,true));
  assert.equal(f.meshes.Coque.rotation.x,0);
  assert.equal(f.meshes.Levre.position.y,.21);
  assert.equal(f.meshes.Coque.scale.y,1);
});

test('le vrai GLB est accepté sans WebGL ; racine interne seule mise à .85 et libération unique',async()=>{
  // Node transporte les vrais octets JPEG ; seul le décodeur d’image est simulé.
  const globals=globalThis as unknown as Record<string,unknown>;
  const keys=['self','createImageBitmap','ProgressEvent'];
  const original=new Map(keys.map(k=>[k,Object.getOwnPropertyDescriptor(globals,k)]));
  const decoded:{mime:string;bytes:number}[]=[];
  try{
    globals.self=globalThis;
    globals.createImageBitmap=async(blob:Blob)=>{
      decoded.push({mime:blob.type,bytes:blob.size});
      return {width:512,height:256,close(){}};
    };
    globals.ProgressEvent??=class extends Event{
      constructor(type:string,options:Record<string,number>={}){super(type);Object.assign(this,options);}
    };
    const asset=await makePatelleBlender('data:model/gltf-binary;base64,'+raw.toString('base64'));
    assert.deepEqual(decoded,[{mime:'image/jpeg',bytes:12902}]);
    assert.deepEqual(asset.scene.scale.toArray(),[1,1,1]);
    const root=asset.scene.getObjectByName('PatelleRoot')!;
    assert.deepEqual(root.scale.toArray(),[.85,.85,.85]);
    const meshes=root.children as Mesh<BufferGeometry,MeshStandardMaterial>[];
    let geometry=0,material=0,texture=0;
    for(const mesh of meshes)mesh.geometry.addEventListener('dispose',()=>{geometry++;});
    meshes[0].material.addEventListener('dispose',()=>{material++;});
    meshes[0].material.map!.addEventListener('dispose',()=>{texture++;});
    const shell=root.getObjectByName('Coque')!;
    asset.pose('redressement',0,false);
    assert.equal(shell.rotation.x,-.49);
    asset.dispose();asset.dispose();
    asset.pose('calme');
    assert.equal(shell.rotation.x,-.49);
    assert.deepEqual([geometry,material,texture],[3,1,1]);
  }finally{
    for(const [k,d] of original){if(d)Object.defineProperty(globals,k,d);else delete globals[k];}
  }
});
