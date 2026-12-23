import {shoalWorldHeight} from '../../../src/shoal.ts';
import {aiguillesService} from '../../../src/aiguilles.ts';
import {DIGUE_MANIVELLE,VEILLEMER_CORDAGE,aulnaieDigue} from '../../../src/aulnaie.ts';
const corners=(seed,p,r)=>[-r,0,r].flatMap(x=>[-r,0,r].map(z=>shoalWorldHeight(seed,p.x+x,p.z+z)));
let lo=Infinity,hi=-Infinity;
for(let seed=0;seed<512;seed++){const a=aiguillesService(seed),p={x:a.lever.x,z:a.lever.z-1},h=shoalWorldHeight(seed,p.x,p.z);for(const q of corners(seed,p,.2)){lo=Math.min(lo,q-h);hi=Math.max(hi,q-h);}}
const seeds=[42,317,118,233].map(seed=>{
 const a=aiguillesService(seed),p={x:a.lever.x,z:a.lever.z-1},ground=shoalWorldHeight(seed,p.x,p.z),base=corners(seed,p,.2);
 const b=a.bridge,deck=[];
 for(let i=0;i<=68;i++)for(let j=0;j<=14;j++)deck.push(shoalWorldHeight(seed,b.x-b.width/2+i*.25,b.z-b.depth/2+j*.2));
 // Terrain strip for studio apparatus actual, 17x17 point samples around lever.
 const terrain=Array.from({length:17},(_,i)=>Array.from({length:17},(_,j)=>{
   const x=p.x+(i-8)*.1,z=p.z+(j-8)*.1;return [x,shoalWorldHeight(seed,x,z),z];
 }));
 return {seed,lever:a.lever,visual:p,ground,oldTop:2.2,baseMin:Math.min(...base),baseMax:Math.max(...base),actionDistance:Math.hypot(p.x-a.lever.x,p.z-a.lever.z),terrain,
   bridge:{...b,top:1.275,n:deck.length,nearCoplanar:deck.filter(y=>Math.abs(y-1.275)<.002).length,buried:deck.filter(y=>y>1.275).length,min:Math.min(...deck),max:Math.max(...deck)},
   manivelle:{...DIGUE_MANIVELLE,ground:shoalWorldHeight(seed,DIGUE_MANIVELLE.x,DIGUE_MANIVELLE.z)},
   bornes:[{x:-15,z:33},{x:15,z:35}].map(p=>({...p,ground:shoalWorldHeight(seed,p.x,p.z)})),
   cordage:{...VEILLEMER_CORDAGE,ground:shoalWorldHeight(seed,VEILLEMER_CORDAGE.x,VEILLEMER_CORDAGE.z),deckTop:.956,
   coveredBy:['oseraie','mare'].filter(k=>{const d=aulnaieDigue(k);return VEILLEMER_CORDAGE.x-.265>=d.from&&VEILLEMER_CORDAGE.x+.265<=d.to&&Math.abs(VEILLEMER_CORDAGE.z-34)+.208<=1.4;})}
 };
});
console.log(JSON.stringify({footRelative:{sampledSeeds:512,min:lo,max:hi},seeds},null,2));
