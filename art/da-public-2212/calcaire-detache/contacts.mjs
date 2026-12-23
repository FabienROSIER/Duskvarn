// Run on a read-only native .110 checkout: node --experimental-strip-types contacts.mjs /path/to/.110
import {readFileSync} from 'node:fs';import {resolve} from 'node:path';import {pathToFileURL} from 'node:url';import assert from 'node:assert/strict';
const base=resolve(process.argv[2]);const source=p=>import(pathToFileURL(resolve(base,p)).href);
const Three=await source('node_modules/three/build/three.module.js');
const {makeShoalVisual}=await source('src/shoal-visual.ts'),{shoalWorldHeight:shoalHeight}=await source('src/shoal.ts'),{makeClochesVisual}=await source('src/cloches-visual.ts'),{clochesApproaches}=await source('src/cloches-approaches-trial.ts'),{newWorld,worldHeight}=await source('src/world.ts');
const bytes=readFileSync(new URL('./CalcaireDetache.glb',import.meta.url));let n=bytes.readUInt32LE(12);const gltf=JSON.parse(bytes.subarray(20,20+n)),raw=28+n;
function points(name){const node=gltf.nodes.find(x=>x.name===name),p=gltf.meshes[node.mesh].primitives[0],a=gltf.accessors[p.attributes.POSITION],v=gltf.bufferViews[a.bufferView],off=raw+(v.byteOffset??0)+(a.byteOffset??0),stride=v.byteStride??12;return Array.from({length:a.count},(_,i)=>new Three.Vector3(...[0,4,8].map(k=>bytes.readFloatLE(off+stride*i+k))));}
const needle=points('AiguilleCalcaire'),blade=points('LameCalcaire');
function probe(mesh,index,part,height,seed){
 const matrix=new Three.Matrix4();mesh.getMatrixAt(index,matrix);const original=mesh.geometry.attributes.position;
 const old=Array.from({length:original.count},(_,i)=>new Three.Vector3().fromBufferAttribute(original,i).applyMatrix4(matrix));const actual=part.map(p=>p.clone().applyMatrix4(matrix));const ob=new Three.Box3().setFromPoints(old),nb=new Three.Box3().setFromPoints(actual);for(const axis of ['x','y','z'])assert(nb.min[axis]>=ob.min[axis]-.003&&nb.max[axis]<=ob.max[axis]+.003,[seed,index,axis,ob,nb]);
 const bottom=actual.filter(p=>p.y-height(p.x,p.z)<=.003).length;const visible=actual.filter(p=>p.y-height(p.x,p.z)>.1).length;
 // Historical vertex gap is the baseline. A terrain cliff can leave old and new
 // vertices above the relief; do not silently change the original placement.
 const oldGap=Math.min(...old.map(p=>p.y-height(p.x,p.z))),newGap=Math.min(...actual.map(p=>p.y-height(p.x,p.z)));
 assert(Math.abs(oldGap-newGap)<.003,[seed,index,'vertex contact changed',oldGap,newGap]);
 assert(visible>0,[seed,index,visible]);
 return {index,oldBounds:[ob.min.toArray(),ob.max.toArray()].map(a=>a.map(x=>+x.toFixed(5))),newBounds:[nb.min.toArray(),nb.max.toArray()].map(a=>a.map(x=>+x.toFixed(5))),oldMinVertexGap:+oldGap.toFixed(5),newMinVertexGap:+newGap.toFixed(5),bottomContactVertices:bottom,visibleVertices:visible};
}
const results=[];for(const seed of [42,317,118,233]){
 const s=makeShoalVisual(seed,'visite'),pillars=s.children.find(x=>x.name.startsWith('Aiguilles blanches'));assert.equal(pillars.count,3);
 const a=Array.from({length:pillars.count},(_,i)=>probe(pillars,i,needle,(x,z)=>shoalHeight(seed,x,z),seed));
 const distant=makeShoalVisual(seed,'silhouette');assert(!distant.children.some(x=>x.name.startsWith('Aiguilles blanches')));
 const world=newWorld(seed),r=clochesApproaches(seed,world.chart,p=>worldHeight(seed,p.x,p.z));const ground=(x,z)=>Math.max(r.site.height({x,z}),r.stack.h*Math.max(0,1-Math.hypot(x-r.stack.x,z-r.stack.z)/r.stack.r));
 const site={fins:[{at:r.site.center,height:2.1,width:1.75,yaw:.3}],vents:[{at:{x:r.site.center.x-2,z:r.site.center.z+1},bearing:Math.PI/2}],ground};const c=makeClochesVisual(site,'near');const f=c.group.children[0];assert.equal(f.count,1);const b=probe(f,0,blade,ground,seed);c.dispose();results.push({seed,aiguilles:a,lame:b});
}
console.log(JSON.stringify({base:'db25a0ba0e7dffc4c177a5cc6cb626ad7bbde13a',nativeGroups:results,tests:'16 placements, AABB native, écart min des sommets inchangé et une portion de sommets hors sol ; les écarts positifs historiques ne prouvent pas le contact continu, LOD aiguilles distant absent; aucun code runtime changé'},null,2));
