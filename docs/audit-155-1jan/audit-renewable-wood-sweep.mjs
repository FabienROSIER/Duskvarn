// Node 24, --experimental-strip-types. No teleport, inventory grants, or clocks forced.
import {newWorld,dist,reach,gather} from '../../src/world.ts';
import {regrowDelay} from '../../src/resource-gather.ts';
import {marcher} from '../../tests/premiere-nuit-fixture.ts';
let x=1552027;
const seeds=[0,1,2,42,233,317,29039,2147483647,2147483648,4294967294,4294967295];
for(let i=0;i<512;i++){x=(Math.imul(x,1664525)+1013904223)>>>0;seeds.push(x);}
const counts={nearest:0,alternate:0,failed:0,maxSeconds:0,minHP:100,death:0};
const rows=[],alternate=[],failures=[];
for(const seed of seeds){
 const base=newWorld(seed),r=base.nodes.filter(n=>n.kind==='bois'&&regrowDelay(n)>0).sort((a,b)=>dist(a,base.spawn)-dist(b,base.spawn));
 rows.push({seed,total:r.length,stock:r.reduce((a,n)=>a+n.left,0),near:r.length?dist(r[0],base.spawn):Infinity,nearShelter:Math.min(...r.map(n=>dist(n,base.shelter)))});
 let worked=false;const errors=[];
 for(let i=0;i<Math.min(5,r.length);i++){
  const n=r[i],s=newWorld(seed);
  try{
   const start=s.t;marcher(s,n,2.1);
   if(reach(s)?.id!==n.id)throw Error('other node: '+reach(s)?.id);
   const before=s.bag.bois,left=reach(s).left;
   if(!gather(s).ok||s.bag.bois!==before+1||s.nodes.find(x=>x.id===n.id).left!==left-1)throw Error('not gathered');
   counts[i?'alternate':'nearest']++;counts.maxSeconds=Math.max(counts.maxSeconds,s.t-start);counts.minHP=Math.min(counts.minHP,s.player.hp);counts.death+=s.died;
   if(i)alternate.push({seed,i,n:n.id,errors});worked=true;break;
  }catch(e){errors.push([n.id,String(e).slice(0,250)]);}
 }
 if(!worked){counts.failed++;failures.push({seed,errors});}
}
const worst=rows.slice().sort((a,b)=>b.near-a.near);
console.log(JSON.stringify({total:rows.length,noRenewable:rows.filter(r=>!r.total).length,minTotal:Math.min(...rows.map(r=>r.total)),minStock:Math.min(...rows.map(r=>r.stock)),nearestSpawnQuantiles:[0,.5,.9,.95,1].map(q=>worst[Math.floor((1-q)*(worst.length-1))]?.near),furthest10:worst.slice(0,10),counts,alternate,failures},null,2));
if(failures.length)process.exitCode=1;
