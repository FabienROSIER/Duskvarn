/** Read exact Dent terrain from 803d12d0 (caller supplies repo path); no world edits. */
import {writeFileSync,readFileSync} from 'node:fs';import {resolve} from 'node:path';import {pathToFileURL} from 'node:url';
const root=process.argv[2];if(!root)throw Error('Donner le checkout exact Dent 803d12d0');const {dentIsland}=await import(pathToFileURL(resolve(root,'src/dent-terrain.ts')).href);
const data=[42,317].map(seed=>{
 const f=dentIsland(seed),s=f.shelter,marker={x:f.dock.land.x-3,z:f.dock.land.z+1.64},pts=[marker,...[-.27,.27].flatMap(x=>[-.27,.27].map(z=>({x:marker.x+x,z:marker.z+z})))],ys=pts.map(f.height),step=.1;
 if(!pts.every(f.standable)||Math.max(...ys)-Math.min(...ys)>.40)throw Error('Amer hors sol');
 const walls=s.walls.map(w=>({...w,grid:Array.from({length:33},(_,i)=>Array.from({length:9},(_,j)=>{const x=w.x+(i/16-1)*w.hx,z=w.z+(j/4-1)*w.hz;if(f.standable({x,z}))throw Error('mur hors collider');return f.height({x,z});}))}));
 const sample=(c:{x:number;z:number},radius:number)=>({center:c,radius,step,rows:Array.from({length:Math.round(radius*2/step)+1},(_,i)=>Array.from({length:Math.round(radius*2/step)+1},(_,j)=>f.height({x:c.x-radius+j*step,z:c.z-radius+i*step})))});
 if(!f.standable(s.approach)||!f.standable(s.center)||!f.exposure(s.center,'east').covered)throw Error('entrée ou couverture natif');
 return {seed,shelter:{...s,walls},marker:{...marker,y:Math.min(...ys),span:Math.max(...ys)-Math.min(...ys),points:pts},dock:f.dock,entry:{approach:s.approach,center:s.center,covered:f.exposure(s.center,'east').covered},refugeGround:sample(s.center,8),amerGround:sample(marker,8)};
});writeFileSync(process.argv[3]||'/tmp/dent-native-studio.json',JSON.stringify(data));
