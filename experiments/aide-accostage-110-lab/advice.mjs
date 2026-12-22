import * as native from '../../src/navigation.ts';
const D=(a,b)=>Math.hypot(a.x-b.x,a.z-b.z),wrap=a=>Math.atan2(Math.sin(a),Math.cos(a));
const R=2.55,S=.62,A=5.1,LOCAL=16;
const dot=(a,b)=>a.x*b.x+a.z*b.z;
const sub=(a,b)=>({x:a.x-b.x,z:a.z-b.z});
function finitePoint(p){return p&&Number.isFinite(p.x)&&Number.isFinite(p.z);}
function relative(state,q){
 const h={x:Math.sin(state.heading),z:Math.cos(state.heading)},r={x:Math.cos(state.heading),z:-Math.sin(state.heading)},v=sub(q,state);
 const front=dot(v,h),right=dot(v,r),bearing=wrap(Math.atan2(v.x,v.z)-state.heading);
 return {front,right,longitudinal:front>.5?'ahead':front<-.5?'behind':'abeam',side:right>.5?'right':right<-.5?'left':'center',bowTurn:Math.abs(bearing)>Math.PI-.15?'either':bearing>0.15?'right':bearing<-.15?'left':'none',bearing};
}
function validPoint(f,state,p){
 return finitePoint(p)&&!!native.decodeNavigation(f.map,f.ports,{...state,...p,speed:0});
}
function segment(f,state,a,b){
 if(!validPoint(f,state,a)||!validPoint(f,state,b)||native.landBlocksDirectRoute(f.ports,a,b)||native.reefBlocksDirectRoute(f.map,a,b))return false;
 const n=Math.max(1,Math.ceil(D(a,b)/.23));
 for(let i=1;i<n;i++){const t=i/n;if(!validPoint(f,state,{x:a.x+(b.x-a.x)*t,z:a.z+(b.z-a.z)*t}))return false;}
 return true;
}
function alternatives(f,state,d){
 const out=[];
 for(const route of f.branches??[]){
  if(!route||typeof route.id!=='string'||!Array.isArray(route.points)||!route.points.every(finitePoint))continue;
  const points=[...route.points,d.berth];
  let best=null;
  for(let i=0;i<points.length-1;i++){
   const chain=[state,...points.slice(i)];
   if(!chain.slice(1).every((p,k)=>segment(f,state,chain[k],p)))continue;
   const length=chain.slice(1).reduce((n,p,k)=>n+D(chain[k],p),0);
   if(!best||length<best.length)best={id:route.id,waypoint:{...points[i]},via:points.slice(i).map(p=>({...p})),length,relative:relative(state,points[i])};
  }
  if(best)out.push(best);
 }
 return out;
}
function advisory(f,state,known=true){
 const none=(status)=>({status,canDock:false,brake:'none',target:null});
 if(!known||!f.map.docks[f.id]||state?.mode!=='sailing')return none('none');
 if(!native.decodeNavigation(f.map,f.ports,state))return none('invalid');
 const d=f.map.docks[f.id],gap=D(state,d.berth),dock=native.tryDock(f.map,f.ports,state);
 if(dock.ok)return {...none(dock.dock.island===f.id?'dock':'other-dock'),canDock:dock.dock.island===f.id,nativeDock:dock.dock.island,gap};
 if(gap>LOCAL)return {...none('remote'),gap};
 if(!f.ports.canDock(d))return {...none('unavailable'),gap};
 if(!segment(f,state,state,d.berth))return {...none('blocked'),gap,alternatives:alternatives(f,state,d)};
 const inbound={x:-Math.sin(d.departHeading),z:-Math.cos(d.departHeading)},cross={x:inbound.z,z:-inbound.x};
 const off=sub(state,d.berth),sideOffset=dot(off,cross);
 const a={x:Math.sin(state.heading),z:Math.cos(state.heading)};
 const absSpeed=Math.abs(state.speed),vel={x:a.x*Math.sign(state.speed),z:a.z*Math.sign(state.speed)};
 const target=sub(d.berth,state),along=dot(target,vel),latSq=Math.max(0,gap*gap-along*along);
 const movingAway=absSpeed>.05&&along<-.05;
 let entry=null;
 if(gap<=R)entry=0;
 else if(absSpeed>.05&&along>0&&latSq<=R*R+1e-8)entry=Math.max(0,along-Math.sqrt(Math.max(0,R*R-latSq)));
 const stop=Math.max(0,(absSpeed*absSpeed-S*S)/(2*A));
 let brake='none';
 if(absSpeed>S){
   if(gap<=R||(entry!==null&&entry<=stop+.75))brake='now';
   else if(entry!==null&&entry<=stop+3)brake='prepare';
 }
 return {status:'approach',canDock:false,target:{...d.berth},gap,brake,stop,entry,movingAway,
  sideOffset,axisSide:sideOffset>.5?'right':sideOffset<-.5?'left':'center',axisAhead:-dot(off,inbound),
  courseError:wrap(state.heading-Math.atan2(inbound.x,inbound.z)),movement:absSpeed<=.05?'stopped':state.speed<0?'reverse':'forward',
  relative:relative(state,d.berth),suggestion:brake==='now'?'brake':movingAway?'moving-away':entry!==null&&absSpeed>.05?'approach':'align'};
}

export {advisory,segment};