/** Native terrain and exact node offsets confirmed by combe engine agent, no game modification. */
import {massifIsland,initialMassifProfile} from '../../src/massif-terrain.ts';
import fs from 'node:fs';
import {gzipSync} from 'node:zlib';
const all=[];
for(const seed of [42,317,233]){
 const f=massifIsland(seed,initialMassifProfile(seed)),c=f.profile==='legacy'?f.at(-48,49):f.at(-50,51),base=f.height(c);
 const local=[[-3,0,'PinAlpin',.64], [3,0,'PinAlpin',.64],[-2,3,'GisementAlpin',1.15],[2,3,'FibreAlpine',0],[0,-3,'PinRampant',.64]];
 const nodes=local.map(([x,z,model,radius])=>{const p={x:c.x+x,z:c.z+z};if(!f.standable(p))throw Error(seed+' invalid '+model);return {x,z,model,radius,y:f.height(p)-base,world:p,snow:f.height(p)>=f.snowline}});
 const grid=[];for(let i=0;i<=64;i++)for(let j=0;j<=64;j++){const x=-5+i/64*10,z=-5+j/64*11;grid.push([x,f.height({x:c.x+x,z:c.z+z})-base,z]);}
 all.push({seed,profile:f.profile,center:c,base,nodes,grid});
}
fs.writeFileSync(new URL('sites.json.gz',import.meta.url),gzipSync(JSON.stringify(all),{level:9}));console.log(all.map(({seed,profile,center,base,nodes})=>({seed,profile,center,base,nodes})));
