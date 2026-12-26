import * as W from '../../src/world.ts';
import {planBenchAssises} from '../../src/etabli-assises-v3.ts';
const p={x:-28,z:-10,a:5*Math.PI/4},s=W.newWorld(233),g=(x:number,z:number)=>W.constructionGround(s,x,z),base=g(p.x,p.z),plan=planBenchAssises(p,base,g),verts:number[][]=[];
for(let i=0;i<41;i++)for(let j=0;j<41;j++){const x=-2+i*.1,z=-2+j*.1;verts.push([x,-z,g(p.x+x,p.z+z)-base]);}
console.log(JSON.stringify({p,base,plan,verts,n:41}));
