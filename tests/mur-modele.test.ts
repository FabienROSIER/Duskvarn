import {test} from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {newWorld,step,place,joinWall,dist} from '../src/world.ts';

function readGLB(name:string){
  const b=readFileSync(new URL('../src/assets/'+name+'.glb',import.meta.url));
  const size=b.readUInt32LE(12),doc=JSON.parse(b.toString('utf8',20,20+size)),bin=28+size;
  function array(i:number){
    const a=doc.accessors[i],v=doc.bufferViews[a.bufferView];
    const fields:Record<string,number>={SCALAR:1,VEC2:2,VEC3:3,VEC4:4},n=fields[a.type];
    const f=a.componentType===5126?[4,(off:number)=>b.readFloatLE(off)] as const:
      a.componentType===5125?[4,(off:number)=>b.readUInt32LE(off)] as const:
      a.componentType===5123?[2,(off:number)=>b.readUInt16LE(off)] as const:
        [1,(off:number)=>b.readUInt8(off)] as const;
    const start=bin+(v.byteOffset??0)+(a.byteOffset??0),stride=v.byteStride??n*f[0];
    return Array.from({length:a.count},(_,j)=>Array.from({length:n},(_,k)=>f[1](start+j*stride+k*f[0])));
  }
  return {doc,array};
}
function orderedTriangles(g:ReturnType<typeof readGLB>,primitive:any){
  const pos=g.array(primitive.attributes.POSITION),norm=g.array(primitive.attributes.NORMAL);
  const corners=g.array(primitive.indices).map(([v])=>[...pos[v],...norm[v].map(x=>+x.toFixed(5))].join(','));
  const all:string[]=[];
  for(let i=0;i<corners.length;i+=3){
    const [a,b,c]=corners.slice(i,i+3);
    all.push([a+';'+b+';'+c,b+';'+c+';'+a,c+';'+a+';'+b].sort()[0]);
  }
  return all.sort();
}

test('le panneau Blender déplié préserve chaque triangle orienté de la paroi Rivage',()=>{
  const old=readGLB('rivage'),next=readGLB('mur');
  assert.equal(next.doc.nodes.length,1);assert.equal(next.doc.meshes.length,1);
  assert.equal(next.doc.materials.length,1);assert.equal(next.doc.images.length,1);
  const material=next.doc.materials[0];
  assert.equal(material.pbrMetallicRoughness.baseColorTexture.index,0);
  assert.deepEqual(material.emissiveFactor??[0,0,0],[0,0,0]);
  assert.equal(material.emissiveTexture,undefined);
  assert.equal(material.alphaMode??'OPAQUE','OPAQUE');
  assert.equal(next.doc.images[0].mimeType,'image/jpeg');
  const use=(f:ReturnType<typeof readGLB>,name:string)=>{
    const n=f.doc.nodes.find((x:any)=>x.name===name);assert.ok(n);
    assert.deepEqual(n.translation??[0,0,0],[0,0,0]);assert.deepEqual(n.rotation??[0,0,0,1],[0,0,0,1]);assert.deepEqual(n.scale??[1,1,1],[1,1,1]);
    const mesh=f.doc.meshes[n.mesh];assert.equal(mesh.primitives.length,1);return mesh.primitives[0];
  };
  const base=use(old,'wall'),uvMesh=use(next,'Wall');
  assert.equal(uvMesh.attributes.COLOR_0,undefined);
  const uv=next.array(uvMesh.attributes.TEXCOORD_0);
  assert.equal(uv.length,next.array(uvMesh.attributes.POSITION).length);
  assert.ok(uv.every(x=>x.every(c=>c>0&&c<1)));
  const shape=orderedTriangles(next,uvMesh);
  assert.equal(shape.length,1654);
  assert.deepEqual(shape,orderedTriangles(old,base));
});

for(const a of [0,Math.PI/4,Math.PI/2]){
  test('le mur protège contre l’approche et la charge perpendiculaires à '+Math.round(a*180/Math.PI)+'°',()=>{
    const center={x:-9,z:17},normal={x:-Math.sin(a),z:Math.cos(a)},current={x:center.x-.74*normal.x,z:center.z-.74*normal.z};
    const offset=(n:number)=>({x:center.x+n*normal.x,z:center.z+n*normal.z});
    for(const shield of [true,false]){
      const walk=newWorld(118);
      Object.assign(walk.player,offset(-2.7));walk.bag={bois:6,pierre:0,fibre:2,baies:0};
      if(shield){assert.ok(place(walk,'mur',center,a).ok);
        const point={x:center.x+2.6*Math.cos(a)+.11,z:center.z+2.6*Math.sin(a)-.11};
        assert.ok(Math.abs(dist(joinWall(walk,point,a),center)-2.6)<1e-8);
      }
      for(let n=0;n<80;n++)step(walk,1/60,normal);
      const local=(walk.player.x-center.x)*normal.x+(walk.player.z-center.z)*normal.z;
      assert.ok(shield?local<=-.44&&local>-.59:local>1.3);
      const charge=newWorld(118);charge.bag={bois:3,pierre:0,fibre:1,baies:0};
      Object.assign(charge.player,offset(-2.7));
      if(shield)assert.ok(place(charge,'mur',center,a).ok);
      Object.assign(charge.player,current);charge.t=719;charge.enemySeen=true;
      charge.enemy={...offset(1.6),a:Math.atan2(-normal.x,-normal.z),phase:'charge',hp:42,timer:.67,spent:false};
      for(let n=0;n<20;n++)step(charge,1/60,{x:0,z:0});
      assert.equal(charge.player.hp,shield?100:80);
    }
  });
}

test('la variante Rivage ne valide pas un cube recoloré comme panneau historique',async()=>{
  const {BufferGeometry,Float32BufferAttribute,BoxGeometry}=await import('three');
  const contract=await import('../src/rivage-blender.ts') as {validRivageWall?:(g:InstanceType<typeof BufferGeometry>)=>boolean};
  assert.ok(contract.validRivageWall,'contrat de mur Rivage absent');
  const old=readGLB('rivage'),n=old.doc.nodes.find((x:any)=>x.name==='wall'),p=old.doc.meshes[n.mesh].primitives[0];
  const g=new BufferGeometry();
  for(const [name,a] of [['position',p.attributes.POSITION],['normal',p.attributes.NORMAL],['color',p.attributes.COLOR_0]] as const){
    g.setAttribute(name,new Float32BufferAttribute(old.array(a).flat(),name==='color'?4:3));
  }
  g.setIndex(old.array(p.indices).flat());assert.equal(contract.validRivageWall(g),true);
  const cube=new BoxGeometry(2.77,2.45,.46);cube.setAttribute('color',new Float32BufferAttribute(new Float32Array(cube.getAttribute('position').count*3).fill(1),3));
  assert.equal(contract.validRivageWall(cube),false);
  g.getAttribute('position').setX(0,20);assert.equal(contract.validRivageWall(g),false);
});
