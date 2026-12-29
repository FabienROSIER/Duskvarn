import {test} from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {makeDebris} from '../src/debris-blender.ts';

test('débris Blender : GLB autonome, trois pivots et budget de géométrie',()=>{
  const raw=readFileSync(new URL('../src/assets/debris-rivage.glb',import.meta.url));
  assert.equal(raw.toString('ascii',0,4),'glTF');
  const doc=JSON.parse(raw.toString('utf8',20,20+raw.readUInt32LE(12)));
  assert.ok(raw.byteLength<60000);
  assert.deepEqual(doc.nodes.filter((n:any)=>n.mesh!==undefined).map((n:any)=>n.name).sort(),['CutMark','Flake','Pebble']);
  for(const n of doc.nodes.filter((n:any)=>n.mesh!==undefined)){
    assert.deepEqual(n.translation??[0,0,0],[0,0,0]);
    const p=doc.meshes[n.mesh].primitives[0], a=p.attributes;
    for(const k of ['POSITION','NORMAL','TEXCOORD_0','COLOR_0'])assert.ok(a[k]!==undefined,n.name+' '+k);
    assert.ok(doc.accessors[p.indices].count/3<=48,n.name);
    const bound=doc.accessors[a.POSITION];
    if(n.name==='CutMark'){
      assert.ok(bound.min[1]>.8&&bound.max[1]<1.4);
      assert.ok(bound.max[0]-bound.min[0]>.7);
    }else{
      for(let i=0;i<3;i++){assert.ok(bound.min[i]<-.7&&bound.max[i]>.7,n.name);assert.ok(bound.max[i]-bound.min[i]<2.1,n.name);}
    }
  }
  assert.ok(doc.images?.[0]?.bufferView!==undefined);
  assert.ok(doc.materials.some((m:any)=>m.pbrMetallicRoughness?.baseColorTexture));
});

test('les débris remplacent la géométrie des seules coiffes et entailles, pas le monde',()=>{
 const source=readFileSync(new URL('../src/render.ts',import.meta.url),'utf8');
 assert.match(source,/skerry\.shape\(debris\.Flake,0xa3a694/);
 assert.match(source,/skerry\.shape\(debris\.Pebble,0xcfcebb/);
 assert.match(source,/cutMark=debrisParts\.CutMark/);
 assert.match(source,/if\(!taken&&cutMark&&!n\.decor\)cutMark\.setMatrixAt/);
 assert.match(source,/skerry\.shape\(reef,0x596a76/);
 assert.match(source,/reef:rivageBakedGeometry\('reef'\)/);
 assert.match(source,/sites\(s,dock,parts\.reef,loadedParts,debrisParts\)/);
});

test('chargement synchrone : chaque octet des positions, normales, UV, couleurs et indices est extrait du GLB Blender',()=>{
 const raw=readFileSync(new URL('../src/assets/debris-rivage.glb',import.meta.url));
 const length=raw.readUInt32LE(12),doc=JSON.parse(raw.toString('utf8',20,20+length)),binary=raw.subarray(28+length);
 const texture=doc.bufferViews[doc.images[0].bufferView],png=readFileSync(new URL('../art/da-public-2212/debris/atlas.png',import.meta.url));
 assert.ok(png.equals(binary.subarray(texture.byteOffset,texture.byteOffset+texture.byteLength)));
 const parts=makeDebris();
 for(const n of doc.nodes as {name:keyof typeof parts;mesh:number}[]){
  const p=doc.meshes[n.mesh].primitives[0],g=parts[n.name];
  for(const [key,accessor] of Object.entries({...p.attributes,INDEX:p.indices})){
   const a=doc.accessors[accessor as number],v=doc.bufferViews[a.bufferView];
   const offset=(v.byteOffset??0)+(a.byteOffset??0),item=key==='INDEX'?g.index!:g.getAttribute({POSITION:'position',NORMAL:'normal',TEXCOORD_0:'uv',COLOR_0:'color'}[key]!);
   const baked=Buffer.from(item.array.buffer,item.array.byteOffset,item.array.byteLength);
   assert.ok(baked.equals(binary.subarray(offset,offset+baked.byteLength)),n.name+' '+key);
  }
  const uv=g.getAttribute('uv'),col=g.getAttribute('color');
  for(let i=0;i<uv.count;i++){assert.ok(uv.getX(i)>.02&&uv.getX(i)<.98&&uv.getY(i)>.02&&uv.getY(i)<.98);assert.equal(col.getW(i),1);}
  g.dispose();
 }
});
