/** Standalone native-world J6 evaluation. No mutations, no runtime import of this script. */
import {newWorld,constructionGround,dist,serialize,type State} from '../../src/world.ts';
import {legacyBuildingShore} from '../../src/rive-ouvrages.ts';
import {J6,planMezzanine,advanceMezzanine,worldPoint,localPoint,type Pose,type Bounds,type Plan,type Walker,type Terrain} from '../../src/construction-mezzanine.ts';
import assert from 'node:assert/strict';

const grid=(b:Bounds,fn:(x:number,z:number)=>boolean)=>{
 const nx=Math.max(1,Math.ceil((b.xMax-b.xMin)/.10)),nz=Math.max(1,Math.ceil((b.zMax-b.zMin)/.10));
 for(let i=0;i<=nx;i++)for(let j=0;j<=nz;j++)if(!fn(b.xMin+(b.xMax-b.xMin)*i/nx,b.zMin+(b.zMax-b.zMin)*j/nz))return false;
 return true;
};
const box=(xMin:number,xMax:number,zMin:number,zMax:number):Bounds=>({xMin,xMax,zMin,zMax});
// Fresh native worlds have no buildings or J2 kits. Native J2 protection from world.ts
// with actor-radius expanded reservations (largest native resource collision pierre 1.15m).
function protectedArea(s:State,x:number,z:number){
 const p={x,z};return legacyBuildingShore(p)!=='home'||dist(p,s.chart.docks.home.land)<4.4||dist(p,s.shelter)<4||dist(p,s.ruins)<3||dist(p,s.rack)<3||
 s.nodes.some(n=>n.max>=5&&(n.kind==='bois'||n.kind==='pierre')&&dist(n,p)<1.17);
}
const reserve=[box(-1.79,1.79,-1.79,1.79),box(-1.09,1.09,-9.59,-1.21),
 // actual underpass and side entries with radius; low approach reaches Z=-9.3
 box(-2.49,2.49,-.29,.29),box(-2.49,.29,-1.99,-1.41),box(-.29,.29,-1.99,2.49)];
function clearance(p:Plan,points:Walker[],terrain:Terrain){
 let minHeadroom=Infinity,groundMin=Infinity,groundMax=-Infinity;
 // Sample the actual walking swept footprint at each probe. Conservative: each
 // sample checks every overhead volume overlapping the entire disk and max ground under disk.
 for(const w of points){
  const q=localPoint(p.pose,w.x,w.z);
  let highest=-Infinity;
  const check=(x:number,z:number)=>{
    if(Math.hypot(x-q.x,z-q.z)>J6.radius+1e-8)return true;
    const k=worldPoint(p.pose,x,z),t=terrain(k.x,k.z);if(!t.dry)return false;
    highest=Math.max(highest,t.y);groundMin=Math.min(groundMin,t.y);groundMax=Math.max(groundMax,t.y);return true;
  };
  if(!grid(box(q.x-J6.radius,q.x+J6.radius,q.z-J6.radius,q.z+J6.radius),check))return {ok:false,minHeadroom,groundMin,groundMax};
  // Explicit circumference samples <=.10m arc spacing as well as the square grid.
  const n=Math.ceil(2*Math.PI*J6.radius/.10);
  for(let i=0;i<n;i++)if(!check(q.x+J6.radius*Math.cos(2*Math.PI*i/n),q.z+J6.radius*Math.sin(2*Math.PI*i/n)))return {ok:false,minHeadroom,groundMin,groundMax};
  for(const v of p.volumes){
   const b=v.bounds,dx=Math.max(b.xMin-q.x,0,q.x-b.xMax),dz=Math.max(b.zMin-q.z,0,q.z-b.zMax);
   if(Math.hypot(dx,dz)>J6.radius+1e-8)continue;
   if(v.yMax<=highest+1e-8)continue;
   minHeadroom=Math.min(minHeadroom,v.yMin-highest);
  }
 }
 return {ok:minHeadroom>=J6.bodyHeight-1e-8,minHeadroom,groundMin,groundMax};
}
export function evaluate(s:State,pose:Pose){
 const terrain:Terrain=(x,z)=>{const y=constructionGround(s,x,z);return {y,dry:Number.isFinite(y)&&y>=.36};};
 const r=planMezzanine(pose,terrain);if(!r.ok)return {ok:false,why:r.why,stage:'plan'};
 const p=r.plan;
 for(const b of reserve)if(!grid(b,(x,z)=>{const w=worldPoint(pose,x,z);return terrain(w.x,w.z).dry&&!protectedArea(s,w.x,w.z);}))return {ok:false,why:'réserve sèche/protection',stage:'reserve'};
 const make=(x:number,z:number):Walker=>({...worldPoint(pose,x,z),surfaceId:'ground'});
 const run=(w:Walker,x:number,z:number)=>{const target=worldPoint(pose,x,z);return advanceMezzanine(p,w,target.x-w.x,target.z-w.z,terrain);};
 const x0=make(-2.2,0),side0=make(-2.2,-1.7),up0=make(-.15,-8.5);
 const x=run(x0,2.2,0);if(x.blocked)return {ok:false,why:'trajet X '+x.why,stage:'walk'};
 const side=run(side0,0,-1.7);if(side.blocked)return {ok:false,why:'entrée Z '+side.why,stage:'walk'};
 const z=run(side.walker,0,2.2);if(z.blocked)return {ok:false,why:'trajet Z '+z.why,stage:'walk'};
 const c=clearance(p,[x0,...x.samples,side0,...side.samples,...z.samples],terrain);
 if(!c.ok)return {...c,ok:false,stage:'clearance',why:'clair sous corps'};
 const up=run(up0,.15,0);if(up.blocked||up.crossings.length!==21||up.walker.surfaceId!=='deck')return {ok:false,why:'montée '+up.why,stage:'walk'};
 const down=run(up.walker,-.15,-8.5);if(down.blocked||down.crossings.length!==21||down.walker.surfaceId!=='ground')return {ok:false,why:'descente '+down.why,stage:'walk'};
 return {ok:true,pose,datum:p.datum,clearance:c,upCrossings:up.crossings.length,downCrossings:down.crossings.length,probeCount:x.samples.length+side.samples.length+z.samples.length+up.samples.length+down.samples.length};
}
if(import.meta.main){
const started=performance.now(),results=[];
for(const [seed,old] of [[42,{x:-20,z:9,a:3*Math.PI/2}],[233,{x:-25,z:18,a:Math.PI}]] as const){
 const s=newWorld(seed);assert.equal(s.buildings.length,0);assert.equal(s.j2,undefined);const before=serialize(s);
 const t=performance.now(),oldResult=evaluate(s,old),reasons:Record<string,number>={},accepted=[],stage:Record<string,number>={};
 let n=0;
 for(let x=-25;x<=25;x++)for(let z=-25;z<=25;z++)for(let a=0;a<8;a++){
  const r=evaluate(s,{x,z,a:a*Math.PI/4});n++;
  if(r.ok)accepted.push(r);else {const why=r.why??'unknown';reasons[why]=(reasons[why]??0)+1;const st=r.stage??'unknown';stage[st]=(stage[st]??0)+1;}
 }
 assert.equal(serialize(s),before);
 results.push({seed,old,oldResult,n,accepted,stage,reasons,wallSeconds:(performance.now()-t)/1000});
}
console.log(JSON.stringify({method:'full -25..25 inclusive, step1, rotation8; all native newWorld; no mutation',results,wallSeconds:(performance.now()-started)/1000},null,2));

}
