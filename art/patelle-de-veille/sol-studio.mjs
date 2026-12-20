/** Prélèvement local pour le studio, aucune écriture ni modification du monde. */
import {worldHeight} from '../../src/world.ts';
const seed=233, x=156.26981, z=-4.24533, a=-.80650, c=Math.cos(a), s=Math.sin(a);
const h=worldHeight(seed,x,z);
const at=(lx,lz)=>worldHeight(seed,x+lx*c+lz*s,z-lx*s+lz*c)-h;
const samples=Array.from({length:32},(_,i)=>{
  const t=i*Math.PI/16,u=.41*.85*Math.sin(t),v=.56*.85*Math.cos(t)-.0765;
  return [u,v,at(u,v)];
});
samples.push([0,0,0]);
const mean=f=>samples.reduce((r,p)=>r+f(...p),0)/samples.length;
const mx=mean(x=>x),mz=mean((x,z)=>z),my=mean((x,z,y)=>y);
const xx=mean(x=>(x-mx)**2),zz=mean((x,z)=>(z-mz)**2),xz=mean((x,z)=>(x-mx)*(z-mz));
const xy=mean((x,z,y)=>(x-mx)*(y-my)),zy=mean((x,z,y)=>(z-mz)*(y-my)),det=xx*zz-xz*xz;
const gx=(xy*zz-zy*xz)/det,gz=(zy*xx-xy*xz)/det;
const N=35,step=.19;
const vertices=Array.from({length:N*N},(_,i)=>{
  const u=(i%N-(N-1)/2)*step,v=(Math.floor(i/N)-(N-1)/2)*step;
  return [u,-v,at(u,v)];
});
const tris=[];
for(let i=0;i<N-1;i++)for(let j=0;j<N-1;j++){
  const a=i*N+j;tris.push([a,a+N,a+1],[a+1,a+N,a+N+1]);
}
console.log(JSON.stringify({gx,gz,h:my-gx*mx-gz*mz,vertices,tris}));
