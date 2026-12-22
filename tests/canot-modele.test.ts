import {test} from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {makeSkiff,animateSkiff} from '../src/skiff-visual.ts';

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

test('le vrai GLB UV du canot préserve chaque triangle orienté et chaque normale du Rivage',()=>{
  const old=readGLB('rivage'),next=readGLB('canot');
  assert.equal(next.doc.nodes.length,3);assert.equal(next.doc.meshes.length,3);
  assert.equal(next.doc.materials.length,1);assert.equal(next.doc.images.length,1);
  assert.equal(next.doc.materials[0].doubleSided,true);
  assert.equal(next.doc.materials[0].pbrMetallicRoughness.baseColorTexture.index,0);
  for(const [name,count] of [['hull',1193],['port',94],['starboard',94]] as const){
    const use=(f:ReturnType<typeof readGLB>)=>{
      const n=f.doc.nodes.find((x:any)=>x.name===name);assert.ok(n);
      assert.deepEqual(n.translation??[0,0,0],[0,0,0]);
      assert.deepEqual(n.rotation??[0,0,0,1],[0,0,0,1]);assert.deepEqual(n.scale??[1,1,1],[1,1,1]);
      const m=f.doc.meshes[n.mesh];
      assert.equal(m.primitives.length,1);
      return m.primitives[0];
    };
    const source=use(old),textured=use(next);
    assert.equal(textured.material,0);
    const uv=next.array(textured.attributes.TEXCOORD_0);
    assert.equal(uv.length,next.array(textured.attributes.POSITION).length);
    assert.ok(uv.every(x=>x.every(c=>c>0&&c<1)));
    const shape=orderedTriangles(next,textured);
    assert.equal(shape.length,count);
    assert.deepEqual(shape,orderedTriangles(old,source));
  }
});
test('les avirons gardent ensemble leur cadence et leurs tolets, aussi au repos réduit',()=>{
  const s=makeSkiff();
  const anchors=s.oars.map(o=>o.position.toArray());
  assert.deepEqual(anchors,[[-.66,.396,-.22],[.66,.396,-.22]]);
  const sample=(t:number,reduced:boolean)=>{
    animateSkiff(s,t,4,0,reduced);
    assert.deepEqual(s.oars.map(o=>o.position.toArray()),anchors);
    return [s.group.position.y,s.stroke,...s.oars.map(o=>[o.rotation.y,o.rotation.z])];
  };
  assert.notDeepEqual(sample(.1,false),sample(.2,false));
  assert.deepEqual(sample(.3,true),sample(.4,true));
});

test('le pigment clair réservé à la proue est visible sur les faces hautes vers +Z, jamais à la poupe ou sur les avirons',()=>{
  const model=readGLB('canot');
  // Cinquième colonne : tuile 16, explicitement réservée à l'avant.
  let marked: number[]=[];let surface=0;
  for(const name of ['hull','port','starboard']){
    const node=model.doc.nodes.find((x:any)=>x.name===name),p=model.doc.meshes[node.mesh].primitives[0];
    const pos=model.array(p.attributes.POSITION),uv=model.array(p.attributes.TEXCOORD_0),idx=model.array(p.indices);
    for(let i=0;i<idx.length;i+=3){
      const ids=idx.slice(i,i+3).map(([v])=>v);
      if(!ids.every(v=>uv[v][0]>.8)) continue;
      assert.equal(name,'hull');
      assert.ok(ids.every(v=>pos[v][2]>.95));
      const [a,b,c]=ids.map(v=>pos[v]);
      surface+=Math.abs((b[0]-a[0])*(c[2]-a[2])-(b[2]-a[2])*(c[0]-a[0]))/2;
      marked.push(...ids);
    }
  }
  assert.ok(marked.length>=12);
  assert.ok(surface>=.18,'surface de pigment en vue de dessus');
});
