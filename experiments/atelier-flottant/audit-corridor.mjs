/** Pré-audit de corridor en lecture seule : pas de nouveau câble, flotteur, énergie ou comportement moteur. */
import {newWorld,worldHeight} from '../../src/world.ts';
const results=[];
for(const seed of [42,233,317]){
 const s=newWorld(seed),f=s.chart.forward,r=s.chart.side, candidates=[];
 for(let cross=-16;cross<=-4;cross+=.5){
  const anchors=['home','shoal'].map((id,i)=>{
   const d=s.chart.docks[id],sign=i===0?1:-1;
   for(let n=0;n<12;n+=.25){
    const c={x:d.land.x+r.x*cross-f.x*sign*n,z:d.land.z+r.z*cross-f.z*sign*n},h=worldHeight(seed,c.x,c.z);
    const heights=[-.6,.6].flatMap(a=>[-.6,.6].map(b=>worldHeight(seed,c.x+f.x*a+r.x*b,c.z+f.z*a+r.z*b)));
    if(h>=.5&&Math.min(...heights)>=.36&&Math.max(...heights,h)-Math.min(...heights,h)<=.45)return {p:c,h};
   }return null;
  });
  if(!anchors.every(Boolean))continue;
  const [a,b]=anchors,V={x:b.p.x-a.p.x,z:b.p.z-a.p.z},L=Math.hypot(V.x,V.z),u={x:V.x/L,z:V.z/L},w={x:-u.z,z:u.x};
  let wetStart=null,wetEnd=null,wetGap=false,minReef=Infinity,overheadClear=Infinity;
  for(let n=0;n<=L;n+=.1){
   const c={x:a.p.x+n*u.x,z:a.p.z+n*u.z};
   let allowed=true,localReef=Infinity;
   // 9 points du gabarit d'une petite barge 2.5 × 1.4m, pas de collision balayée attestée.
   for(const dx of [-1.25,0,1.25])for(const dz of [-.7,0,.7]){
    const p={x:c.x+dx*u.x+dz*w.x,z:c.z+dx*u.z+dz*w.z};
    const d={x:p.x-s.chart.reef.center.x,z:p.z-s.chart.reef.center.z},reef=Math.hypot((d.x*f.x+d.z*f.z)/(s.chart.reef.alongRadius+.1),(d.x*r.x+d.z*r.z)/(s.chart.reef.acrossRadius+.1));
    if(worldHeight(seed,p.x,p.z)>0||reef<1)allowed=false;
    localReef=Math.min(localReef,reef);
   }
   if(allowed){
    minReef=Math.min(minReef,localReef);
    if(wetEnd!==null&&n-wetEnd>.101)wetGap=true;wetStart??=n;wetEnd=n;
    const t=n/L,wire=(1-t)*(a.h+4.5)+t*(b.h+4.5)-4*1.5*t*(1-t);
    overheadClear=Math.min(overheadClear,wire);
   }
  }
  if(wetStart!==null&&!wetGap&&wetEnd-wetStart>30)candidates.push({cross,anchors,length:L,waterSpan:wetEnd-wetStart,wetStart,wetEnd,minReef,overheadClear});
 }
 candidates.sort((a,b)=>a.length-b.length);
 results.push({seed,count:candidates.length,best:candidates[0],homeNodes:s.nodes.reduce((acc,n)=>({...acc,[n.kind]:(acc[n.kind]??0)+1}),{}),shoalNodes:s.shoal.nodes.map(n=>({id:n.id,kind:n.kind,max:n.max}))});
}
console.log(JSON.stringify(results,null,2));
