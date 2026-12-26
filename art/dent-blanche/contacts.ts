/** Verify actual GLB vertices against exact native Dent site, no runtime geometry creation. */
import assert from 'node:assert/strict';import {readFileSync} from 'node:fs';import {resolve} from 'node:path';import {pathToFileURL} from 'node:url';
const root=process.argv[2];if(!root)throw Error('checkout natif Dent 803d12d0 requis');
const {dentIsland}=await import(pathToFileURL(resolve(root,'src/dent-terrain.ts')).href);
const glb=readFileSync(new URL('./dent-blanche.glb',import.meta.url));
const n=glb.readUInt32LE(12),j=JSON.parse(glb.subarray(20,20+n).toString()),bin=glb.subarray(28+n);
function pos(name:string):number[][]{
 const node=j.nodes.find((o:any)=>o.name===name),p=j.meshes[node.mesh].primitives[0],a=j.accessors[p.attributes.POSITION],v=j.bufferViews[a.bufferView],off=(v.byteOffset??0)+(a.byteOffset??0),stride=v.byteStride??12;
 return Array.from({length:a.count},(_,i)=>[0,4,8].map(k=>bin.readFloatLE(off+i*stride+k)));
}
const wall=pos('DentWallUnit'),roof=pos('DentRoofUnit'),amer=pos('DentCoastMarker');
for(const seed of [42,317]){
 const f=dentIsland(seed),s=f.shelter;
 let count=0,feet=0,tops=0;
 for(const w of s.walls)for(const [x,y,z] of wall){
  const l=x*2,t=z*2,long=w.hx>=w.hz,X=w.x+(long?l:t)*w.hx,Z=w.z+(long?t:-l)*w.hz,g=f.height({x:X,z:Z}),Y=g+(s.roofY-g)*y;
  assert.ok(Math.abs(X-w.x)<=w.hx+1e-6&&Math.abs(Z-w.z)<=w.hz+1e-6);
  assert.ok(!f.standable({x:X,z:Z}));
  assert.ok(Y>=g-1e-6&&Y<=s.roofY+1e-6);
  if(y===0){assert.equal(Y,g);feet++;}if(y===1){assert.equal(Y,s.roofY);tops++;}count++;
 }
 assert.ok(feet>0&&tops>0);
 for(const [x,y,z] of roof){assert.ok(Math.abs(x*2*s.halfX)<=s.halfX+1e-6&&Math.abs(z*2*s.halfZ)<=s.halfZ+1e-6);assert.ok(s.roofY+y>=s.roofY-1e-6);}
 assert.ok(f.standable(s.approach)&&f.standable(s.center)&&f.exposure(s.center,'east').covered&&f.exposure(s.center,'west').covered);
 const p={x:f.dock.land.x-3,z:f.dock.land.z+1.64},samples=[p,...[-.27,.27].flatMap(x=>[-.27,.27].map(z=>({x:p.x+x,z:p.z+z})))],h=samples.map(f.height);
 assert.ok(samples.every(f.standable)&&Math.max(...h)-Math.min(...h)<.4);
 assert.ok(amer.filter(([,y])=>y<.32).every(([x,,z])=>Math.abs(x)<=.22+1e-6&&Math.abs(z)<=.22+1e-6));
 const seg=(a:{x:number,z:number},b:{x:number,z:number})=>{const dx=b.x-a.x,dz=b.z-a.z,t=Math.max(0,Math.min(1,((p.x-a.x)*dx+(p.z-a.z)*dz)/(dx*dx+dz*dz)));return Math.hypot(p.x-a.x-dx*t,p.z-a.z-dz*t);};
 const path=Math.min(...[f.west,f.east].flatMap(line=>line.slice(1).map((b,i)=>seg(line[i],b))));
 assert.ok(path>2.7);
 console.log(JSON.stringify({seed,wallPositions:count,exactFeet:feet,exactTops:tops,roofVertices:roof.length,roofY:s.roofY,entranceStandable:true,coverBothWinds:true,marker:p,markerMinY:Math.min(...h),markerSpan:Math.max(...h)-Math.min(...h),minDistanceToWitnessPath:path,markerLandDistance:Math.hypot(p.x-f.dock.land.x,p.z-f.dock.land.z)}));
}
