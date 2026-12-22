import * as w from './src/world.ts';
import {siteCite, heightOuvrageCite, coteCite} from './src/cite.ts';
import {clochesApproaches} from './src/cloches-approaches-trial.ts';
import {landBlocksDirectRoute,reefBlocksDirectRoute} from './src/navigation.ts';
import * as THREE from 'three';
const D=(a,b)=>Math.hypot(a.x-b.x,a.z-b.z),angle=(a,b)=>Math.atan2(b.x-a.x,b.z-a.z)*180/Math.PI;
const clamp=(x,a,b)=>Math.max(a,Math.min(b,x));
function assess(seed){
 const s=w.newWorld(seed),site=siteCite(seed),c=s.chart.centers.shoal,at=p=>({x:c.x+p.x,z:c.z+p.z});
 const clo=clochesApproaches(seed,s.chart,p=>w.worldHeight(seed,p.x,p.z));
 function height(p,mode){return Math.max(w.worldHeight(seed,p.x,p.z),clo.site.height(p),Math.max(0,1-D(p,clo.stack)/clo.stack.r)*clo.stack.h,mode?heightOuvrageCite(seed,p.x-c.x,p.z-c.z,mode):0);}
 const candidates={hauts:at(site.hauts),halle:at(site.halle),goulet:point(s.chart.docks.shoal.land,2,0)};
 const docks={rivage:s.chart.docks.home,goulet:s.chart.docks.shoal,cloches:clo.site.dock,cite:{land:at(site.jetee),berth:at(site.mouillage),departHeading:Math.PI/2}};
 const observers=[];
 for(const [name,d] of Object.entries(docks)){
  observers.push({name:name+'-land',...d.land,base:height(d.land),atSea:false});
  observers.push({name:name+'-berth',...d.berth,base:height(d.berth),atSea:true});
  for(const n of [8,10,20]){
   let p={x:d.berth.x+n*Math.sin(d.departHeading),z:d.berth.z+n*Math.cos(d.departHeading)};
   observers.push({name:name+'-approach'+n,...p,base:height(p),atSea:true});
  }
 }
 for(const [name,route] of Object.entries(s.chart.routes))for(const [i,p] of route.entries())observers.push({name:name+'-buoy'+i,...p,base:height(p),atSea:true});
 function ray(o,p,h,mode){
  const n=Math.max(2,Math.ceil(D(o,p)/.25));let maxBlock=-Infinity,where=null,minRequired=0;
  // Eye 1.5m over terrain is conservative game-world observer, not actual orthographic camera.
  const oy=o.base+1.5,ty=height(p,mode)+h;
  for(let i=1;i<n;i++){let t=i/n,q={x:o.x+(p.x-o.x)*t,z:o.z+(p.z-o.z)*t},ground=height(q,mode);
    let margin=ground-(oy+(ty-oy)*t);if(margin>maxBlock){maxBlock=margin;where={...q,ground,t};}
    minRequired=Math.max(minRequired,(ground-oy*(1-t))/t-height(p,mode));
  }
  return {visible:maxBlock<=0,maxBlock,minHeadHeight:Math.max(0,minRequired),where};
 }
 function frame(o,p,h,w,hpx,zoom,azi){
  const aspect=w/hpx,pitch=.785,y=clamp(23.9+(1-aspect)*7.4,20.7,28.7)*zoom*(o.atSea?1.39:1)*.5;
  const camera=new THREE.OrthographicCamera(-y*aspect,y*aspect,y,-y,.18,176);
  const focus=new THREE.Vector3(o.x,o.base+.39,o.z),horizontal=Math.cos(pitch)*62;
  camera.position.set(focus.x+Math.sin(azi)*horizontal,focus.y+Math.sin(pitch)*62,focus.z+Math.cos(azi)*horizontal);
  camera.lookAt(focus);camera.updateMatrixWorld(true);const v=new THREE.Vector3(p.x,height(p)+h,p.z).project(camera);
  return {inside:Math.abs(v.x)<=1&&Math.abs(v.y)<=1&&Math.abs(v.z)<=1,x:v.x,y:v.y,z:v.z};
 }
 let report=[];
 for(const [name,p] of Object.entries(candidates)){
  let base={height:height(p),p,modeHeights:[height(p,'ponton'),height(p,'terrasses')],siteMargin:name==='goulet'?null:coteCite(seed,p.x-c.x,p.z-c.z)};
  const targets=observers.map(o=>{
   const rays=[1.8,3,6].map(h=>ray(o,p,h,'ponton'));
   const views=[{dims:[320,568]},{dims:[844,390]}].map(({dims})=>{let r={dims};for(const zoom of [.84,1.29]){
     let n=0;for(let i=0;i<36;i++)if(frame(o,p,3,...dims,zoom,i*Math.PI/18).inside)n++;
     r['z'+zoom]={azimuths:n,default:frame(o,p,3,...dims,zoom,0).inside};}return r;});
   return {name:o.name,distance:D(o,p),bearing:angle(o,p),ground:o.base,ray3:rays[1],ray1_8:rays[0].visible,ray6:rays[2].visible,views};
  });
  const supports=[];for(let dx=-.75;dx<=.75;dx+=.25)for(let dz=-.75;dz<=.75;dz+=.25){const q=point(p,dx,dz);supports.push(height(q));}
  report.push({name,...base,supportMin:Math.min(...supports),supportMax:Math.max(...supports),targets});
 }
 // Native approach direction and line obstruction at hypothesized entry bearings.
 let approaches=[];
 for(const [name,d] of Object.entries(docks)){
  const chart=name==='cloches'?clo.chart:s.chart,ports=name==='cloches'?clo.ports:{isLand:p=>height(p)>0};
  for(const n of [8,10,20]){
   let p=point(d.berth,Math.sin(d.departHeading)*n,Math.cos(d.departHeading)*n);
   approaches.push({name,n,land:height(p)>0,blocked:landBlocksDirectRoute(ports,p,d.berth)||reefBlocksDirectRoute(chart,p,d.berth),direction:angle(p,d.berth)});
  }
 }
 return {seed,centers:{...s.chart.centers,cloches:clo.site.center},docks,approaches,report};
}
function point(p,x,z){return{x:p.x+x,z:p.z+z}}
const result=[42,317].map(assess);
console.log(JSON.stringify(result));
