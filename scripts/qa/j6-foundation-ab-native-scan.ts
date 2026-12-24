/** Standalone J6 foundation A/B native scan. No world mutations or runtime binding. */
import {newWorld,constructionGround,dist,serialize,type State} from '../../src/world.ts';
import {legacyBuildingShore} from '../../src/rive-ouvrages.ts';
import {J6,worldPoint,localPoint,type Pose,type Bounds,type Walker,type Terrain} from '../../src/construction-mezzanine.ts';
import {J6Wide} from '../../src/construction-mezzanine-u-wide.ts';
import {measureRailClearanceFoundation,surfaceHeightFoundation,planMezzanineFoundation,advanceMezzanineFoundation,groundRouteClearanceFoundation,type FoundationWalkResult,type FoundationMode} from '../../src/construction-mezzanine-foundation.ts';
import assert from 'node:assert/strict';
function grid(b:Bounds,fn:(x:number,z:number)=>boolean){
 const nx=Math.max(1,Math.ceil((b.xMax-b.xMin)/.10)),nz=Math.max(1,Math.ceil((b.zMax-b.zMin)/.10));
 for(let i=0;i<=nx;i++)for(let j=0;j<=nz;j++)if(!fn(b.xMin+(b.xMax-b.xMin)*i/nx,b.zMin+(b.zMax-b.zMin)*j/nz))return false;
 return true;
}
// Native J2 protection predicate on untouched home world, as in the straight study.
function protectedArea(s:State,x:number,z:number){
 const p={x,z};return legacyBuildingShore(p)!=='home'||dist(p,s.chart.docks.home.land)<4.4||dist(p,s.shelter)<4||dist(p,s.ruins)<3||dist(p,s.rack)<3||
 s.nodes.some(n=>n.max>=5&&(n.kind==='bois'||n.kind==='pierre')&&dist(n,p)<1.17);
}
export function evaluateFoundation(s:State,pose:Pose,mode:FoundationMode){
 const terrain:Terrain=(x,z)=>{const y=constructionGround(s,x,z);return {y,dry:Number.isFinite(y)&&y>=.36};};
 const r=planMezzanineFoundation(pose,terrain,mode);if(!r.ok)return {ok:false,why:r.why,detail:detailPlanFailure(pose,terrain,mode,r.why),stage:'plan'};
 const p=r.plan;
 const visual=measureRailClearanceFoundation(p);if(!visual.ok)return {ok:false,why:"marge rails",stage:"visual"};
 for(const b of p.reservations)if(!grid(b,(x,z)=>{const w=worldPoint(pose,x,z);return terrain(w.x,w.z).dry&&!protectedArea(s,w.x,w.z);}))return {ok:false,why:'réserve sèche/protection',stage:'reserve'};
 const make=(x:number,z:number):Walker=>({...worldPoint(pose,x,z),surfaceId:'ground'});
 const run=(w:Walker,x:number,z:number)=>{const target=worldPoint(pose,x,z);return advanceMezzanineFoundation(p,w,target.x-w.x,target.z-w.z,terrain);};
 function chain(start:Walker,targets:readonly (readonly [number,number])[]){
  let w=start;const runs:FoundationWalkResult[]=[];
  for(const [x,z] of targets){const a=run(w,x,z);if(a.blocked)return {ok:false as const,why:a.why};let prev={...w,y:surfaceHeightFoundation(p,w,terrain)!};
   for(const q of a.samples){
    if(Math.hypot(q.x-prev.x,q.z-prev.z)>J6.maxSubstep+1e-7||Math.abs(q.y-prev.y)>J6.maxStep+1e-7)return {ok:false as const,why:'garde probe'};
    if(q.surfaceId.startsWith('low:')||q.surfaceId.startsWith('high:')){
     const c=q.surfaceId.startsWith('low:')?J6Wide.lowCenter:J6Wide.highCenter;if(Math.abs(localPoint(p.pose,q.x,q.z).x-c)>1e-7)return {ok:false as const,why:'trajet non centré'};
    }
    prev=q;
   }
   runs.push(a);w=a.walker;}
  return {ok:true as const,w,samples:runs.flatMap(q=>q.samples),crossings:runs.flatMap(q=>q.crossings)};
 }
 const x0=make(-2.5,0),z0=make(-3,-1.7),l0=make(-3,-1.82);
 const x=chain(x0,[[2.5,0]]);if(!x.ok)return {ok:false,why:'trajet X '+x.why,stage:'walk'};
 const z=chain(z0,[[0,-1.7],[0,2.2]]);if(!z.ok)return {ok:false,why:'trajet Z '+z.why,stage:'walk'};
 const l=chain(l0,[[-1.37,-1.82]]);if(!l.ok)return {ok:false,why:'approche basse '+l.why,stage:'walk'};
 if([x,z,l].some(q=>q.w.surfaceId!=='ground'||q.crossings.length!==0))return {ok:false,why:'transition sol incohérente',stage:'walk'};
 const cx=groundRouteClearanceFoundation(p,[x0,...x.samples],terrain),cz=groundRouteClearanceFoundation(p,[z0,...z.samples],terrain),cl=groundRouteClearanceFoundation(p,[l0,...l.samples],terrain);
 if(!cx.ok||!cz.ok||!cl.ok)return {ok:false,why:'clair sous corps',stage:'clearance',clearance:{x:cx,z:cz,approach:cl}};
 const up=chain(l.w,[[-1.37,-6.62],[ .65,-6.62],[ .65,.1]]);
 if(!up.ok)return {ok:false,why:'montée '+up.why,stage:'walk'};
 if(up.w.surfaceId!=='deck'||up.crossings.length!==24||up.crossings.some((q,i)=>q.to!==p.portals[i].to))return {ok:false,why:'montée séquence',stage:'walk'};
 const down=chain(up.w,[[ .65,-6.62],[-1.37,-6.62],[-1.37,-1.82],[-3,-1.82]]);
 if(!down.ok)return {ok:false,why:'descente '+down.why,stage:'walk'};
 if(down.w.surfaceId!=='ground'||down.crossings.length!==24||down.crossings.some((q,i)=>q.to!==p.portals[23-i].from))return {ok:false,why:'descente séquence',stage:'walk'};
 return {ok:true,pose,datum:p.datum,modules:p.stacks.reduce((n,s)=>n+s.parts.length,0),maxSupportLength:Math.max(...p.stacks.map(s=>s.length)),visual,clearance:{x:cx,z:cz,approach:cl,minHeadroom:Math.min(cx.minHeadroom,cz.minHeadroom,cl.minHeadroom)},upCrossings:up.crossings.length,downCrossings:down.crossings.length,probeCount:x.samples.length+z.samples.length+l.samples.length+up.samples.length+down.samples.length};
}
/** Read-only cause refinement for a failed conservative terrain gate, same bounds/order. */
function detailPlanFailure(pose:Pose,terrain:Terrain,mode:FoundationMode,why:string){
 const point=(x:number,z:number)=>{let w=worldPoint(pose,x,z);return terrain(w.x,w.z);};
 const G=(mode==='fixed'?point(0,0):point(J6Wide.lowCenter,J6Wide.lowEntry)).y;
 const box=(xMin:number,xMax:number,zMin:number,zMax:number):Bounds=>({xMin,xMax,zMin,zMax});
 const test=(bounds:Bounds,under:number,approach=false)=>{
  let reason='';
  grid(bounds,(x,z)=>{const g=point(x,z);if(!g.dry||!Number.isFinite(g.y))reason='sec';
   else if(approach&&Math.abs(g.y-G)>.027+1e-8)reason='écart portail';
   else if(!approach&&g.y>=under-1e-8)reason='terrain pénètre volume';
   else if(!approach&&g.y>G+.04+1e-8)reason='garde conservative +.04';
   return !reason;});return reason;
 };
 if(why==='terrain sous dalle')return test(box(-1.8,1.8,-1.5,1.5),G+2.97)||why;
 if(why==='terrain palier')return test(box(-2.57,-.36,-7.82,-5.42),G+1.32)||test(box(-.36,1.85,-7.82,-5.02),G+1.32)||why;
 if(why==='approche basse')return test(box(-2.27,-.47,-2.22,-1.82),0,true)||why;
 if(why==='volée basse/appui'||why==='volée haute/appui'){
  const low=why==='volée basse/appui',c=low?-1.37:.65,start=low?-2.22:-5.02,dir=low?-1:1,base=G+(low?0:1.5);
  for(let i=0;i<(low?10:11);i++){const z0=start+dir*i*.32,z1=start+dir*(i+1)*.32;const r=test(box(c-1,c+1,Math.min(z0,z1),Math.max(z0,z1)),base+(i+1)*.15-.10);if(r)return r;}
 }
 return why;
}
if(import.meta.main){
 const mode:FoundationMode=process.argv.includes('--toe')?'toe':'fixed';
 const started=performance.now(),results=[],small=process.argv.includes('--small');
 for(const [seed,best,worst] of [[42,{x:3,z:0,a:Math.PI},{x:2,z:25,a:3*Math.PI/4}],[233,{x:18,z:20,a:7*Math.PI/4},{x:1,z:24,a:3*Math.PI/4}]] as const){
  const s=newWorld(seed);assert.equal(s.buildings.length,0);assert.equal(s.j2,undefined);const before=serialize(s);
  const t=performance.now(),bestWideResult=evaluateFoundation(s,best,mode),worstWideResult=evaluateFoundation(s,worst,mode),reasons:Record<string,number>={},details:Record<string,number>={},stages:Record<string,number>={},accepted=[];
  let n=0;
  if(!small)for(let x=-25;x<=25;x++)for(let z=-25;z<=25;z++)for(let a=0;a<8;a++){
   const r=evaluateFoundation(s,{x,z,a:a*Math.PI/4},mode);n++;
   if(r.ok)accepted.push(r);else{const why=r.why??'unknown',detail=r.detail??why;reasons[why]=(reasons[why]??0)+1;details[detail]=(details[detail]??0)+1;const stage=r.stage??'unknown';stages[stage]=(stages[stage]??0)+1;}
  }
  assert.equal(serialize(s),before);
  results.push({seed,bestWide:best,bestWideResult,worstWide:worst,worstWideResult,n,accepted,stages,reasons,details,wallSeconds:(performance.now()-t)/1000});
 }
 console.log(JSON.stringify({mode,method:small?'4 candidate poses only':'full -25..25 inclusive, step1, rotation8; all native newWorld; no mutation',results,wallSeconds:(performance.now()-started)/1000},null,2));
}
