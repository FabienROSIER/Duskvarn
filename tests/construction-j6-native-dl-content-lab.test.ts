import {test} from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {createHash} from 'node:crypto';
import * as T from 'three';
import * as g from '../src/world.ts';
import {createJ6NativeDLReadOnlyLab} from '../src/construction-j6-native-cas-dl-lab.ts';
import {campJ6,P42,stand} from './j6-codec-fixture.ts';
import {worldPoint} from '../src/construction-mezzanine.ts';
const raw=readFileSync(new URL('../src/assets/construction-j6-dl.glb',import.meta.url)),bytes=()=>raw.buffer.slice(raw.byteOffset,raw.byteOffset+raw.byteLength) as ArrayBuffer;
const ATLAS='8da1e7fc1e381a16f7974420dce377db40032f6957a214cdbbd0cf47b8003208';
class CpuBitmap{width:number;height:number;constructor(w:number,h:number){this.width=w;this.height=h;}close(){this.width=this.height=0;}}
let plain=false;
Object.defineProperty(globalThis,'self',{configurable:true,value:globalThis});
Object.defineProperty(globalThis,'ImageBitmap',{configurable:true,value:CpuBitmap});
// Transparent CPU shim: actual PNG signature/digest/dimensions, no decoded pixels.
Object.defineProperty(globalThis,'createImageBitmap',{configurable:true,value:async(blob:Blob)=>{const a=Buffer.from(await blob.arrayBuffer());assert.equal(createHash('sha256').update(a).digest('hex'),ATLAS);assert.equal(a.toString('hex',0,8),'89504e470d0a1a0a');const w=a.readUInt32BE(16),h=a.readUInt32BE(20);return plain?{width:w,height:h,close(){}}:new CpuBitmap(w,h);}});
const D={action:'new',kind:'D',pose:P42,mode:'toe'} as const;
function site(){const s=campJ6();stand(s,worldPoint(P42,3.5,0));return s;}
const capture=(s:g.State)=>[g.serialize(s),JSON.stringify(s)];
type Mesh=T.Mesh<T.BufferGeometry,T.MeshStandardMaterial>;
const attr=(name:'position'|'normal'|'uv')=>(mesh:Mesh)=>{const a=mesh.geometry.getAttribute(name) as T.BufferAttribute,arr=a.array,old=a.getX(0);a.setX(0,old+.01);assert.equal(mesh.geometry.getAttribute(name),a);assert.equal(a.array,arr);return ()=>{a.setX(0,old);};};
const mutations:Record<string,(m:Mesh)=>()=>void>={
 'position bytes':attr('position'),
 'normal bytes':attr('normal'),
 'UV bytes':attr('uv'),
 'index bytes':m=>{const a=m.geometry.index!,arr=a.array,old=a.getX(0);a.setX(0,(old+1)%m.geometry.getAttribute('position').count);assert.equal(m.geometry.index,a);assert.equal(a.array,arr);return ()=>{a.setX(0,old);};},
 'drawRange/group metadata':m=>{const geo=m.geometry,{start,count}=geo.drawRange;geo.setDrawRange(0,0);geo.addGroup(0,3,0);assert.equal(m.geometry,geo);return ()=>{geo.setDrawRange(start,count);geo.clearGroups();};},
 'material scalar/color same reference':m=>{const mat=m.material,rough=mat.roughness,r=mat.color.r;mat.roughness=.1;mat.color.r*=.5;assert.equal(m.material,mat);return ()=>{mat.roughness=rough;mat.color.r=r;};},
 'texture transform same reference':m=>{const tex=m.material.map!,x=tex.offset.x;tex.offset.x+=.125;assert.equal(m.material.map,tex);return ()=>{tex.offset.x=x;};},
 'image dimensions same reference':m=>{const tex=m.material.map!,im=tex.image as CpuBitmap,w=im.width;assert.ok(im instanceof CpuBitmap);im.width++;assert.equal(tex.image,im);return ()=>{im.width=w;};},
 'image replacement same texture/source':m=>{const tex=m.material.map!,source=tex.source,im=tex.image;const other=new CpuBitmap(512,192);tex.image=other;assert.equal(m.material.map,tex);assert.equal(tex.source,source);return ()=>{tex.image=im;other.close();};},
};
for(const [name,mutate] of Object.entries(mutations))test(`J6 authentic content: refuse in-place ${name} despite intact object identities; restored bytes can be freshly presented`,async()=>{
 const stage=new T.Group(),lab=createJ6NativeDLReadOnlyLab(stage),s=site(),before=capture(s);try{lab.bind(s);assert.ok(await lab.load(bytes()));const root=lab.present(s,D);assert.ok(root);const q=lab.preview(s,D);assert.ok(q.ok);const mesh=root.children.find(c=>c.name==='J6_D_Dalle') as Mesh;assert.ok(mesh instanceof T.Mesh);const geom=mesh.geometry,mat=mesh.material,reset=mutate(mesh);let result;
 try{assert.equal(mesh.geometry,geom);assert.equal(mesh.material,mat);result=lab.confirm(s,q.token);}finally{reset();}
 assert.equal(result!.ok,false);assert.deepEqual(capture(s),before);assert.equal(stage.children.length,0);assert.ok(lab.present(s,D));const fresh=lab.preview(s,D);assert.ok(fresh.ok);assert.ok(lab.confirm(s,fresh.token).ok);assert.deepEqual(capture(s),before);
 }finally{lab.dispose();}
});
test('unsupported mutable image object cannot certify readiness merely by dimensions and original PNG metadata',async()=>{
 const stage=new T.Group(),lab=createJ6NativeDLReadOnlyLab(stage),s=site(),before=capture(s);try{lab.bind(s);plain=true;const loaded=await lab.load(bytes());plain=false;assert.equal(loaded,false);assert.equal(lab.present(s,D),null);assert.equal(lab.preview(s,D).ok,false);assert.equal(stage.children.length,0);assert.deepEqual(capture(s),before);assert.ok(await lab.load(bytes()));assert.ok(lab.present(s,D));const fresh=lab.preview(s,D);assert.ok(fresh.ok);assert.ok(lab.confirm(s,fresh.token).ok);assert.deepEqual(capture(s),before);}finally{plain=false;lab.dispose();}
});

test('CPU exact seal copies the 13 authored mesh buffers once and can verify at candidate boundaries without decoding pixels',async()=>{
 const {loadJ6DLBytes}=await import('../src/construction-j6-dl-loader.ts'),{createJ6DLContentSeal}=await import('../src/construction-j6-dl-content-lab.ts');const pack=await loadJ6DLBytes(bytes());try{const seal=createJ6DLContentSeal(pack.model);assert.ok(seal);assert.equal(seal.bytes,179760);assert.equal(Object.keys(pack.model).length,13);const start=performance.now();for(let i=0;i<32;i++)assert.equal(seal.verify(),true);console.log('J6-CONTENT-SEAL-CPU '+JSON.stringify({meshes:13,snapshotBytes:seal.bytes,checks:32,elapsedMs:performance.now()-start,pixelDecode:false,renderFrameHook:false}));}finally{pack.dispose();}
});
