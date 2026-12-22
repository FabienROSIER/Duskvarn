import {massifIsland,initialMassifProfile} from '../../src/massif-terrain.ts';
import {anchorContact} from '../../src/massif-frein-geometry.ts';
import {skidPoint,sledGrade} from '../../src/massif-sled.ts';
import fs from 'node:fs';
const sub=(a,b)=>a.map((v,i)=>v-b[i]);const dot=(a,b)=>a.reduce((s,v,i)=>s+v*b[i],0);
const norm=a=>a.map(v=>v/Math.hypot(...a));const cross=(a,b)=>[a[1]*b[2]-a[2]*b[1],a[2]*b[0]-a[0]*b[2],a[0]*b[1]-a[1]*b[0]];
const result=[];
for(const [seed,lx,lz,a,method] of [[42,26,-84,Math.PI*5/6,'bois'],[317,14,-100,Math.PI,'fer']]){
 const f=massifIsland(seed,initialMassifProfile(seed)),p={...f.at(lx,lz),heading:a,speed:0},h=(x,z)=>f.height(skidPoint(p,a,z,x)),base=h(0,0);
 const contact=anchorContact(f,p,a,method);if(!contact.engaged)throw Error('Pose réelle invalide '+seed);
 const forwardSlope=(h(-.32,.45)+h(.32,.45)-h(-.32,-.45)-h(.32,-.45))/1.8;
 const crossSlope=(h(.32,-.45)+h(.32,.45)-h(-.32,-.45)-h(-.32,.45))/1.28;
 const forward=norm([0,forwardSlope,1]),right0=[1,crossSlope,0],up=norm(cross(forward,right0)),right=norm(cross(up,forward));let y=-Infinity;
 for(const x of [-.32,.32])for(const z of [-.45,-.28,0,.28,.40,.45]){let q=right.map((v,i)=>x*v+z*forward[i]);y=Math.max(y,h(q[0],q[2])-q[1]);}
 const heights=contact.contacts.map(c=>c.y-base);const grid=[];
 for(let i=0;i<=24;i++)for(let j=0;j<=32;j++){const x=-.90+1.80*i/24,z=-1.05+1.8*j/32;grid.push([x,h(x,z)-base,z]);}
 result.push({seed,method,p,grade:sledGrade(f,p,a),contact,heights,grid,right,up,forward,sledY:y+.006-base,base});
}
fs.writeFileSync(new URL('sites.json',import.meta.url),JSON.stringify(result));
console.log(result.map(({seed,method,grade,heights,sledY})=>({seed,method,grade,heights,sledY})));
