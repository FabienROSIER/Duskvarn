import {test} from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {createHash} from 'node:crypto';
import {Matrix4,Quaternion,Vector3,Euler,Mesh} from 'three';
import {GLTFLoader} from 'three/addons/loaders/GLTFLoader.js';
import {newWorld} from '../src/world.ts';

test('aucun volume optique maritime primitif dans seaMarks, mais vraie écume conservée',()=>{
 const render=readFileSync(new URL('../src/render.ts',import.meta.url),'utf8'),section=render.split('function seaMarks(s:State){')[1].split('const clochesGrain')[0];
 assert.doesNotMatch(section,/glints\.(?:shape|beam)\(/,'les volumes opaques historiques restent procéduraux');
 assert.match(section,/makeMaritimeOptics\(s\.chart\)/);
 assert.match(section,/glints\.tri\(/,'ne pas effacer l’écume native');
});

test('optiques Blender exactes, quatre pièces et atlas; transformations historiques et budget mobile',async()=>{
 const {makeMaritimeOpticsParts,maritimeOpticsPlacements,makeMaritimeOptics}=await import('../src/amers-optiques-baked.ts');
 const {parts,material}=makeMaritimeOpticsParts();assert.ok(material.map);assert.equal(material.transparent,false);
 const bytes=readFileSync(new URL('../src/assets/optiques-maritimes.glb',import.meta.url));
 const g=globalThis as any,prev={createImageBitmap:g.createImageBitmap,self:g.self};g.self=g;g.createImageBitmap=async()=>({width:128,height:128});
 try{
  const {scene}=await new GLTFLoader().parseAsync(Uint8Array.from(bytes).buffer,'');const names=['VerreAmbre','BagueFeu','EmboutFourche','LosangeDore'] as const;
  assert.deepEqual(scene.children.map(o=>o.name).sort(),[...names].sort());
  const n=bytes.readUInt32LE(12),json=JSON.parse(bytes.subarray(20,20+n).toString('utf8')),v=json.bufferViews[json.images[0].bufferView];
  assert.deepEqual(bytes.subarray(28+n+(v.byteOffset??0),28+n+(v.byteOffset??0)+v.byteLength),readFileSync(new URL('../art/da-public-2212/optiques-maritimes/textures/atlas.png',import.meta.url)));
  assert.equal(createHash('sha256').update(material.map.image.data).digest('hex'),createHash('sha256').update(readFileSync(new URL('../art/da-public-2212/optiques-maritimes/textures/atlas.rgba',import.meta.url))).digest('hex'));
  for(const name of names){const mesh=scene.getObjectByName(name);assert.ok(mesh instanceof Mesh);const baked=parts[name];
   for(const att of ['position','normal','uv'])assert.deepEqual(baked.getAttribute(att).array,mesh.geometry.getAttribute(att).array,`${name}/${att}`);
   assert.deepEqual(baked.index!.array,mesh.geometry.index!.array,`${name}/indices`);
   baked.computeBoundingBox();const e=name==='LosangeDore'?1:.5;
   assert.deepEqual(baked.boundingBox!.min.toArray().map(v=>+v.toFixed(5)),[-e,-e,-e]);assert.deepEqual(baked.boundingBox!.max.toArray().map(v=>+v.toFixed(5)),[e,e,e]);
  }
  const matrix=(x:number,y:number,z:number,sx:number,sy:number,sz:number,ry:number,rz:number)=>new Matrix4().compose(new Vector3(x,y,z),new Quaternion().setFromEuler(new Euler(0,ry,rz)),new Vector3(sx,sy,sz));
  for(const seed of [0,1,5,42,118,233,317,4294967295]){
    const chart=newWorld(seed).chart,expected:{part:string;matrix:Matrix4}[]=[];const dock=chart.docks.shoal,bearing=dock.departHeading,sn=Math.sin(bearing),cs=Math.cos(bearing);
    for(const sign of [-1,1]){const seaward=1.53+sign*.56,x=dock.berth.x+sn*seaward+cs*1.29*sign,z=dock.berth.z+cs*seaward-sn*1.29*sign;
     expected.push({part:'VerreAmbre',matrix:matrix(x,2.23,z,.60,.52,.49,bearing,.13*sign)},{part:'BagueFeu',matrix:matrix(x,1.69,z,.66,.14,.40,bearing,.13*sign)});}
    for(const [name,route] of Object.entries(chart.routes))for(const b of route){if(name==='chenal')for(let i=0;i<3;i++){
     const a=.27+i*Math.PI*2/3,dx=Math.cos(a),dz=Math.sin(a),from=new Vector3(b.x+dx*.44,1.92,b.z+dz*.44),to=new Vector3(b.x+dx*.80,2.58,b.z+dz*.80),axis=to.clone().sub(from);
     expected.push({part:'EmboutFourche',matrix:new Matrix4().compose(from.clone().lerp(to,.5),new Quaternion().setFromUnitVectors(new Vector3(0,1,0),axis.clone().normalize()),new Vector3(.27,axis.length(),.27))});
    }else expected.push({part:'LosangeDore',matrix:matrix(b.x,2.07,b.z,.30,.335,.30,.785,.02)});}
    const actual=maritimeOpticsPlacements(chart);assert.equal(actual.length,expected.length);actual.forEach((x,i)=>{assert.equal(x.part,expected[i].part);assert.ok(x.matrix.elements.every((v,j)=>Math.abs(v-expected[i].matrix.elements[j])<1e-10));});
    const batch=makeMaritimeOptics(chart);assert.ok(batch instanceof Mesh);assert.ok(batch.material.map);assert.equal(batch.geometry.index!.count/3,actual.reduce((n,x)=>n+parts[x.part].index!.count/3,0));
    assert.equal(batch.geometry.index!.count/3,380,'budget exact de la seule couche optique');assert.equal(batch.geometry.groups.length,0,'un seul draw optique');
    batch.geometry.dispose();batch.material.map?.dispose();batch.material.dispose();
  }
 }finally{if(prev.self===undefined)delete g.self;else g.self=prev.self;if(prev.createImageBitmap===undefined)delete g.createImageBitmap;else g.createImageBitmap=prev.createImageBitmap;for(const geo of Object.values(parts))geo.dispose();material.map?.dispose();material.dispose();}
});
