import {resolve} from 'node:path';import {pathToFileURL} from 'node:url';import {createHash} from 'node:crypto';
const W=await import(pathToFileURL(resolve(process.argv[2],'src/world.ts')));
for(const seed of [42,317,233,77])for(const mode of ['fresh','supplied','bench','upgraded','away'])for(const r of W.recipes){
 const w=W.newWorld(seed);if(mode!=='fresh'){w.bag={bois:24,pierre:20,fibre:20,baies:4};w.axe=true;w.atelier={...W.stock(w),corde:20,planche:20};w.player.hp=50;if(mode!=='supplied'){w.buildings.push({id:'pose-1',kind:'etabli',x:w.player.x+(mode==='away'?20:0),z:w.player.z,a:0});}if(mode==='upgraded')Object.assign(w.atelier,{bench2:true,lame:true,pic:true,cape:true});}
 const info=W.recipeState(w,r),result=W.assemble(w,r.id),sha=createHash('sha256').update(W.serialize(w)).digest('hex');console.log(JSON.stringify({seed,mode,id:r.id,info,result,sha}));
}
