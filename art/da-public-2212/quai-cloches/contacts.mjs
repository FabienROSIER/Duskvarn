/** Native berth/land, real old hull and moored motion. No runtime, no changed navigation. */
import fs from 'node:fs';import{gzipSync}from'node:zlib';
import {clochesIsland,clochesLeg} from '../../../src/cloches-island-trial.ts';
import {launch,tryDock,navigationPose} from '../../../src/navigation.ts';
import {newWorld,worldHeight} from '../../../src/world.ts';
const f=fs.readFileSync(new URL('../../../src/assets/canot.glb',import.meta.url)),l=f.readUInt32LE(12),g=JSON.parse(f.subarray(20,20+l).toString()),bin=f.subarray(28+l);
function vertices(name){const node=g.nodes.find(n=>n.name===name),a=g.accessors[g.meshes[node.mesh].primitives[0].attributes.POSITION],v=g.bufferViews[a.bufferView],o=(v.byteOffset??0)+(a.byteOffset??0),stride=v.byteStride??12;return Array.from({length:a.count},(_,i)=>[bin.readFloatLE(o+i*stride),bin.readFloatLE(o+i*stride+4),bin.readFloatLE(o+i*stride+8)]);}
const points=vertices('hull');let maxZ=-Infinity,minZ=Infinity,oldOverlap=0,newOverlap=0,maxOldAt=0,maxT=0;
function transform(p,t,reduced=false){
 const a=reduced?0:Math.cos(t*1.35)*.017,c=reduced?0:Math.sin(t*1.25)*.038,yoff=.12+(reduced?0:Math.sin(t*1.13)*.045+Math.sin(t*1.8)*.026);
 // Three XYZ Euler: R_x R_y(pi) R_z, moored speed/turn=0.
 const [x,y,z]=p,xx=x*Math.cos(c)-y*Math.sin(c),yy=x*Math.sin(c)+y*Math.cos(c),zz=-z;
 return [-xx,yy*Math.cos(a)-zz*Math.sin(a)+yoff,yy*Math.sin(a)+zz*Math.cos(a)];
}
for(let k=-1;k<7200;k++){let t=Math.max(0,k)*.025,reduced=k<0,localOld=0;for(const p of points){const[x,y,z]=transform(p,t,reduced);if(z>maxZ){maxZ=z;maxT=t;}minZ=Math.min(minZ,z);
 if(Math.abs(x)<=.95&&y>=.36&&y<=.56&&z>=0&&z<=6.5){oldOverlap++;localOld++;}
 if(Math.abs(x)<=.95&&y>=-.10&&y<=.654&&z>=1.86&&z<=6.5)newOverlap++;
 }maxOldAt=Math.max(maxOldAt,localOld);}
const maxAbsX=Math.max(...points.map(p=>Math.abs(p[0]))),maxAbsY=Math.max(...points.map(p=>Math.abs(p[1]))),maxAft=Math.max(...points.map(p=>-p[2]));
const analyticalBound=maxAft+Math.sin(.017)*(maxAbsY+maxAbsX*Math.sin(.038));
if(analyticalBound>=1.86||newOverlap!==0||oldOverlap===0)throw Error('Marge coque incompatible');
let seedProof=[],minLand=Infinity,maxLand=-Infinity;
for(let seed=0;seed<512;seed++){const s=clochesIsland(seed),{berth,land}=s.dock,y=s.height(land);minLand=Math.min(minLand,y);maxLand=Math.max(maxLand,y);
 if(land.x!==berth.x||Math.abs(land.z-berth.z-6.5)>1e-8||s.dock.departHeading!==Math.PI||y<.36||s.height(berth)!==0)throw Error('Dock changed');
 for(let i=0;i<17;i++)for(let j=0;j<21;j++){
  const p={x:berth.x-.95+1.9*i/16,z:berth.z+6.5*j/20};
  const source=clochesIsland(seed%2).height({x:clochesIsland(seed%2).dock.berth.x-.95+1.9*i/16,z:clochesIsland(seed%2).dock.berth.z+6.5*j/20});
  if(Math.abs(s.height(p)-source)>1e-9)throw Error('Non invariant');
 }
}
for(const seed of [42,317,118,233]){
 const w=newWorld(seed),f=clochesLeg(seed,w.chart,p=>worldHeight(seed,p.x,p.z)),d=f.site.dock;
 const nativeMoored={version:1,mode:'moored',dock:'shoal'};const a=launch(f.chart,f.ports,nativeMoored,d.land);
 if(!a.ok)throw Error('native launch refused '+seed);const b=tryDock(f.chart,f.ports,a.state);
 if(!b.ok||b.dock.island!=='shoal')throw Error('native dock refused '+seed);
 seedProof.push({seed,berth:d.berth,land:d.land,height:f.site.height(d.land),pose:navigationPose(f.chart,b.state),launch:a.ok,dock:b.ok});
}
const sites=[];
for(const seed of [42,317]){
 const s=clochesIsland(seed),b=s.dock.berth;let grid=[];
 for(let i=0;i<=72;i++)for(let j=0;j<=96;j++){
  const x=-4+i*8/72,z=-3+j*13/96;grid.push([x,s.height({x:b.x+x,z:b.z+z}),z]);
 }
 sites.push({seed,grid,profile:Array.from({length:14},(_,i)=>({z:i*.5,h:[-.95,0,.95].map(x=>s.height({x:b.x+x,z:b.z+i*.5}))})),berth:b,land:s.dock.land});
}
const out={maxZ,maxT,oldOverlap,maxOldAt,newOverlap,analyticalBound,clearance:1.86-analyticalBound,minLand,maxLand,seedProof};
fs.writeFileSync(new URL('contacts.json',import.meta.url),JSON.stringify(out,null,2));fs.writeFileSync(new URL('terrain.json.gz',import.meta.url),gzipSync(JSON.stringify(sites),{level:9}));console.log(JSON.stringify(out,null,2));
