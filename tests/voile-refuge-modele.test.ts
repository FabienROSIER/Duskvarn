import {readFileSync} from 'node:fs';
import {test} from 'node:test';
import assert from 'node:assert/strict';
import {BufferGeometry,DoubleSide,Float32BufferAttribute,Mesh,MeshBasicMaterial,Raycaster,Vector3} from 'three';

function calibratedGlb(file:string){
  const b=readFileSync(new URL('../src/assets/'+file,import.meta.url));
  const len=b.readUInt32LE(12),g=JSON.parse(b.toString('utf8',20,20+len)),start=28+len;
  const get=(id:number)=>{
    const a=g.accessors[id],v=g.bufferViews[a.bufferView],n=a.type==='VEC3'?3:1;
    const o=start+(a.byteOffset??0)+(v.byteOffset??0), width=a.componentType===5123?2:4;
    const f=a.componentType===5126?b.readFloatLE.bind(b):a.componentType===5123?b.readUInt16LE.bind(b):b.readUInt32LE.bind(b);
    return Array.from({length:a.count*n},(_,i)=>f(o+Math.floor(i/n)*(v.byteStride??n*width)+i%n*width));
  };
  return {bytes:b.length,g,mesh(name:string){
    const node=g.nodes.find((v:{name:string})=>v.name===name),parts=g.meshes[node.mesh].primitives;
    assert.equal(parts.length,1);
    assert.ok(!node.matrix&&!node.rotation&&!node.scale&&!node.translation);
    const p=parts[0],geom=new BufferGeometry();
    geom.setAttribute('position',new Float32BufferAttribute(get(p.attributes.POSITION),3));
    if(p.indices!==undefined)geom.setIndex(get(p.indices));
    return new Mesh(geom,new MeshBasicMaterial({side:DoubleSide}));
  }};
}

test('la voile gratuite garde deux parties, l’ourlet et le tissu en façade ne traversent pas la dalle',()=>{
  const canvas=calibratedGlb('voile-refuge.glb'),rock=calibratedGlb('refuge-roche.glb');
  const cloth=canvas.mesh('Cloth'), frame=canvas.mesh('Frame');
  assert.equal(canvas.g.meshes.length,2);
  assert.equal(canvas.g.images.length,1);
  assert.equal(canvas.g.materials.length,2);
  const p=cloth.geometry.getAttribute('position');
  for(let i=0;i<p.count;i++){
    assert.ok(Math.hypot(p.getX(i),p.getZ(i))<2.24);
    assert.ok(p.getY(i)>=2.54&&p.getY(i)<2.64);
  }
  assert.equal(cloth.geometry.index!.count/3,240);
  assert.equal(frame.geometry.index!.count/3,544);
  assert.ok(canvas.bytes<88_000);
  const stone=[rock.mesh('RefugeBody'),rock.mesh('RefugeOverhang')];
  const ray=new Raycaster(new Vector3(),new Vector3(0,-1,0));
  let seen=0,crossed=0,above=0,gap=Infinity;
  for(let x=-1.195;x<=1.195;x+=.02) for(let z=.937;z<2.231;z+=.02){
    ray.ray.origin.set(x,7,z);
    const a=ray.intersectObject(cloth)[0];if(!a)continue;seen++;
    const b=ray.intersectObjects(stone)[0];if(!b)continue;above++;
    const h=a.point.y-b.point.y;gap=Math.min(gap,h);if(h<=0)crossed++;
  }
  assert.ok(seen>4000);
  assert.ok(above>20);
  assert.equal(crossed,0);
  assert.ok(gap>.29);
  console.log({seen,above,crossed,gap});
});
