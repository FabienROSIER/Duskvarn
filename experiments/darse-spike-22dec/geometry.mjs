// Standalone geometry only, not a game simulation. Source contracts .109 GLB.
const hull={lo:-1.751113534,hi:1.975621343,w:.806874335}, module={half:3.88499999,w:1.210000038};
const R=.46,step=.10;
function test(seed){
 const dx=seed===42?0:4,dz=seed===42?0:0.22, A=-40,B=40+dx;
 // Fixed topology, two unsculpted parameter sets. Shore height is +.415, water floor -1.5.
 const circle=(x,z,cx,cz)=>9-Math.hypot(x-cx,z-cz);
 const box=(x,z,x0,x1,z0,z1)=>Math.min(x-x0,x1-x,z-z0,z1-z);
 function water(x,z){return Math.max(circle(x,z,A,0),circle(x,z,B,dz),box(x,z,A,B,-2.5,2.5),box(x,z,A,B,-6.4,-3.6),box(x,z,A-2.5,A+2.5,-50,0),-40-z);}
 function sample(p,angle,flo,fhi,w){
  let min=Infinity, count=0;
  let c=Math.cos(angle),s=Math.sin(angle);
  for(let i=0;i<=Math.ceil((fhi-flo)/.15);i++){let f=flo+(fhi-flo)*i/Math.ceil((fhi-flo)/.15);
   for(let j=0;j<=Math.ceil(2*w/.15);j++){let l=-w+2*w*j/Math.ceil(2*w/.15);
    min=Math.min(min,water(p.x+f*c-l*s,p.z+f*s+l*c));count++;
   }}
  return {min,count};
 }
 function tow(path){
  let center,heading=0, min=Infinity, fail=null, n=0, maxArtic=0, selfCollision=null;
  function overlap(a,b){const corners=([x,z,t,lo,hi,w])=>[[lo,-w],[lo,w],[hi,-w],[hi,w]].map(([f,l])=>[x+f*Math.cos(t)-l*Math.sin(t),z+f*Math.sin(t)+l*Math.cos(t)]);const ca=corners(a),cb=corners(b);for(const t of [a[2],a[2]+Math.PI/2,b[2],b[2]+Math.PI/2]){const project=c=>c.map(([x,z])=>x*Math.cos(t)+z*Math.sin(t));let p=project(ca),q=project(cb);if(Math.max(...p)<=Math.min(...q)||Math.max(...q)<=Math.min(...p))return false;}return true;}
  for(const [x,z,a] of path){
   const u={x:Math.cos(a),z:Math.sin(a)},h={x:x+hull.lo*u.x,z:z+hull.lo*u.z};
   if(!center) center={x:h.x-(1+module.half)*u.x,z:h.z-(1+module.half)*u.z};
   let v={x:h.x-center.x,z:h.z-center.z};let d=Math.hypot(v.x,v.z);v={x:v.x/d,z:v.z/d};
   heading=Math.atan2(v.z,v.x);center={x:h.x-v.x*(1+module.half),z:h.z-v.z*(1+module.half)};
   const h1=sample({x,z},a,hull.lo,hull.hi,hull.w), p1=sample(center,heading,-module.half,module.half,module.w);
   if(!selfCollision&&overlap([x,z,a,hull.lo,hull.hi,hull.w],[center.x,center.z,heading,-module.half,module.half,module.w]))selfCollision={x,z,a,center:{...center},heading};
   const clear=Math.min(h1.min,p1.min);min=Math.min(min,clear);n++;
   const art=Math.abs(Math.atan2(Math.sin(a-heading),Math.cos(a-heading)));maxArtic=Math.max(maxArtic,art);
   if(clear<R&&!fail)fail={x,z,a,clear,center:{...center},heading};
  }return {n,min,fail,selfCollision,articulation:maxArtic,final:center};
 }
 const seq=(x0,x1,z)=>Array.from({length:Math.round((x1-x0)/step)+1},(_,i)=>[x0+i*step,z,0]);
 const straight=seq(A+5.7,B+3,0);
 const narrow=seq(A+5.7,B+3,-5);
 const soloNarrow=narrow.reduce((m,[x,z,a])=>Math.min(m,sample({x,z},a,hull.lo,hull.hi,hull.w).min),Infinity);
 // Arrival at basin centre, then fixed radius 3.5m 180° turn, tangent to straight channel.
 const turning=seq(A+5.7,B,0);
 for(let i=1;i<=180;i++){const a=i*Math.PI/180;turning.push([B+3.5*Math.sin(a),3.5*(1-Math.cos(a)),a]);}
 const quay=[A,B].map((x,i)=>{const z=6.5+(i?dz:0), shoreZ=9+(i?dz:0);
  const mid=sample({x,z},0,-module.half,module.half,module.w);
  const ramp={length:shoreZ-z-module.w+.3,width:1.5,deck:+.415,land:+.415};
  return {x,z,clear:mid.min,ramp,landAtCenter:water(x,shoreZ+.3),dryWalk:[0,1,2,3,4,5,6,7,8].every(k=>water(x,shoreZ+.3+k)<0)};
 });
 return {seed,A,B,dz,straight:tow(straight),narrow:tow(narrow),turn:tow(turning),soloNarrow,quay};
}
const result=[42,317].map(test); console.log(JSON.stringify(result,null,2));