import {installSail} from "../src/world.ts";
import {test} from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {newWorld,step,choose,useCargo,WINCH_SECONDS,serialize,restore} from '../src/world.ts';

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

test('un atlas original sur les trois vrais maillages du treuil, exactement les mêmes triangles',()=>{
  const base=readGLB('rivage'),next=readGLB('treuil-rivage');
  assert.equal(next.doc.nodes.length,3);assert.equal(next.doc.meshes.length,3);assert.equal(next.doc.materials.length,1);assert.equal(next.doc.images.length,1);
  const m=next.doc.materials[0];
  assert.equal(m.pbrMetallicRoughness.baseColorTexture.index,0);assert.equal(m.emissiveTexture,undefined);
  assert.deepEqual(m.emissiveFactor??[0,0,0],[0,0,0]);assert.equal(m.alphaMode??'OPAQUE','OPAQUE');
  for(const [prev,name,count] of [['winch','Winch',1338],['sail','Sail',1328],['cargo','Cargo',488]] as const){
    const prim=(f:ReturnType<typeof readGLB>,label:string)=>{
      const n=f.doc.nodes.find((x:any)=>x.name===label);assert.ok(n);
      assert.deepEqual(n.translation??[0,0,0],[0,0,0]);assert.deepEqual(n.rotation??[0,0,0,1],[0,0,0,1]);assert.deepEqual(n.scale??[1,1,1],[1,1,1]);
      const mesh=f.doc.meshes[n.mesh];assert.equal(mesh.primitives.length,1);return mesh.primitives[0];
    };
    const a=prim(base,prev),b=prim(next,name);
    assert.equal(b.material,0);assert.equal(b.attributes.COLOR_0,undefined);
    const uv=next.array(b.attributes.TEXCOORD_0);
    assert.equal(uv.length,next.array(b.attributes.POSITION).length);
    assert.ok(uv.every(x=>x.every(c=>c>0&&c<1)));
    const shape=orderedTriangles(next,b);assert.equal(shape.length,count);
    assert.deepEqual(shape,orderedTriangles(base,a));
  }
});
test('les deux vrais choix sont exclusifs ; douze secondes et un seul prélèvement par carnet',()=>{
  const create=()=>{const s=newWorld(42);Object.assign(s.player,s.rack);s.axe=true;s.t=220;return s;};
  const shelter=create();assert.ok(choose(shelter,'toit').ok);assert.equal(shelter.sailCarried,true);assert.equal(shelter.buildings.length,0);Object.assign(shelter.player,shelter.shelter);assert.ok(installSail(shelter).ok);
  assert.equal(shelter.cargo,'absent');assert.equal(shelter.buildings[0].kind,'toit');
  assert.ok(!choose(shelter,'treuil').ok);assert.ok(!useCargo(shelter).ok);
  const loaded=create();assert.ok(choose(loaded,'treuil').ok);assert.equal(WINCH_SECONDS,12);
  for(let i=0;i<47;i++)step(loaded,.25,{x:0,z:0});
  assert.equal(loaded.cargo,'enRoute');
  const reload=restore(serialize(loaded))!;step(reload,.25,{x:0,z:0});
  assert.equal(reload.t-reload.launchAt,12);assert.equal(reload.cargo,'livre');
  assert.ok(useCargo(reload).ok);assert.deepEqual(reload.bag,{bois:5,pierre:3,fibre:2,baies:0});
  assert.ok(!useCargo(restore(serialize(reload))!).ok);
});
