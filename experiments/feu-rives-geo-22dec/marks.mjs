import * as w from './src/world.ts';import * as T from 'three';
const clamp=(x,a,b)=>Math.max(a,Math.min(b,x));
let all=[];
for(const seed of [42,317]){
 const s=w.newWorld(seed);
 for(const [name,d] of Object.entries(s.chart.docks)){
 const dists=name==='home'?[8,12]:[7.8,10.5],u={x:Math.sin(d.departHeading),z:Math.cos(d.departHeading)},cross={x:u.z,z:-u.x};
 const p=(a,b)=>({x:d.berth.x+u.x*a+cross.x*b,z:d.berth.z+u.z*a+cross.z*b});
 const mark=[];
 for(const a of dists)for(const b of [-1.4,1.4]){
  const q=p(-a,b),hs=[];for(let x=-.25;x<=.25;x+=.125)for(let z=-.25;z<=.25;z+=.125)hs.push(w.walkingHeight(s,q.x+x,q.z+z));
  mark.push({a,b,q,low:Math.min(...hs),high:Math.max(...hs),distanceLand:Math.hypot(q.x-d.land.x,q.z-d.land.z)});
 }
 const view=[];
 for(const a of [2,8,10])for(const dims of [[320,568],[844,390]]){
  const [ww,hh]=dims,aspect=ww/hh,y=clamp(23.9+(1-aspect)*7.4,20.7,28.7)*.84*1.39*.5,focus=p(a,0);
  let rotations=0,def=null,look=null;
  for(let i=0;i<36;i++){const azi=i*Math.PI/18,pitch=.785,cam=new T.OrthographicCamera(-y*aspect,y*aspect,y,-y,.18,176),f=new T.Vector3(focus.x,.39,focus.z);cam.position.set(f.x+Math.sin(azi)*Math.cos(pitch)*62,f.y+Math.sin(pitch)*62,f.z+Math.cos(azi)*Math.cos(pitch)*62);cam.lookAt(f);cam.updateMatrixWorld(true);
   const v=mark.map(m=>new T.Vector3(m.q.x,w.walkingHeight(s,m.q.x,m.q.z)+1.8,m.q.z).project(cam));const visible=v.filter(v=>Math.abs(v.x)<=1&&Math.abs(v.y)<=1&&Math.abs(v.z)<=1).length;
   if(visible===4)rotations++;if(i===0)def=visible;
  }
  view.push({a,dims,allFourRotations:rotations,defaultVisible:def});
 }
 all.push({seed,name,mark,view});
 }
}
console.log(JSON.stringify(all));