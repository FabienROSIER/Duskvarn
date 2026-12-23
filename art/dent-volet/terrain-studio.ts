import {writeFileSync} from 'node:fs';import {resolve} from 'node:path';import {pathToFileURL} from 'node:url';
const repo=process.argv[2];if(!repo)throw Error('Exact Dent checkout');const {dentIsland}=await import(pathToFileURL(resolve(repo,'src/dent-terrain.ts')).href);
const seed=42,f=dentIsland(seed),p=f.at(0,1.9),step=.05,R=5,N=Math.round(2*R/step)+1;
const rows=Array.from({length:N},(_,i)=>Array.from({length:N},(_,j)=>f.height({x:p.x-R+j*step,z:p.z-R+i*step})));
writeFileSync(process.argv[3]??'/tmp/volet-native-studio.json',JSON.stringify({seed,p,base:f.height(p),top:f.height(p)+.8,rows,R,step,handles:[-1.25,1.25].map(x=>({x,z:0,y:f.height({x:p.x+x,z:p.z})})),pockets:[-2.3,2.3].map(x=>({x,z:0,y:f.height({x:p.x+x,z:p.z})}))}));
