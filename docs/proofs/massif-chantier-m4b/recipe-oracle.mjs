import {pathToFileURL} from 'node:url';import {resolve} from 'node:path';import {createHash} from 'node:crypto';
const m=await import(pathToFileURL(resolve(process.argv[2])));
for(const seed of [42,317,233,77])for(const mode of ['fresh','supplied','bench','upgraded','away'])for(const recipe of m.recipes){
 const s=m.newWorld(seed);if(mode!=='fresh'){s.axe=true;s.bag={bois:24,pierre:20,fibre:20,baies:4};s.atelier={...m.stock(s),corde:20,planche:20};s.player.hp=50;s.player.temp=35;}
 if(['bench','upgraded','away'].includes(mode))s.buildings.push({id:'pose-1',kind:'etabli',x:s.player.x+(mode==='away'?40:1),z:s.player.z,a:0});
 if(mode==='upgraded')s.atelier={...s.atelier,bench2:true,pic:true,lame:true,cape:true};
 const info=m.recipeState(s,recipe),result=m.assemble(s,recipe.id),sha=createHash('sha256').update(m.serialize(s)).digest('hex');
 console.log(JSON.stringify({seed,mode,id:recipe.id,info,result,sha}));
}
