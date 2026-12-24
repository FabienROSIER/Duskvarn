/** Resumable bounded C native scan. Dev-only; never imported by the game.
 * Each invocation executes at most one deterministic chunk (128 poses) or validates
 * existing receipts. Run with taskset -c <allowed cpu> nice -n 10 node ... and timeout. */
import {createHash} from 'node:crypto';
import {readFileSync,writeFileSync,mkdirSync,renameSync,unlinkSync,existsSync} from 'node:fs';
import {join} from 'node:path';
import {availableParallelism} from 'node:os';
import {gunzipSync} from 'node:zlib';
import assert from 'node:assert/strict';
import {newWorld,constructionGround,dist,serialize,type State} from '../../src/world.ts';
import {legacyBuildingShore} from '../../src/rive-ouvrages.ts';
import {worldPoint,type Bounds,type Pose,type Terrain} from '../../src/construction-mezzanine.ts';
import {planMezzanineTerrain,measureRailClearanceTerrain} from '../../src/construction-mezzanine-terrain.ts';
type Mode='fixed'|'toe';
export const SCAN=Object.freeze({source:'84ddbb32919d241eccbe41f8c3045fbec1632405',tree:'b7941fe27caa439fffb64e308c5876c6e463676f',perSeed:20808,chunkSize:128,chunks:163,version:1});
const HASHES=Object.freeze({
 'src/construction-mezzanine-terrain.ts':'3412e6cc6a737e8ad985e1ff8f581e67eb0b512fc9567a28bbf74b701c8152c4',
 'src/construction-foundation-stack.ts':'295d769b9d7f77c90b9d6cb522160844f831c6756e4e3c47db9f0e8130ed1388',
 'src/construction-mezzanine-u-wide.ts':'af109474912d2749432d95f114d1003ab182715654f62068e9ba5f4d929c9a8e',
 'src/construction-mezzanine.ts':'06368cd41cf377e35bc07fd0507b5e51513e12feea237a8aa453e8b98812b347',
 'src/world.ts':'00aaff3e31b071ec49b8721e675825970fac754f8c67c9c8d3377591352e0d44',
 'src/terrain.ts':'e2cbc7e9e08602753166219cfddfa2a0ac76a5a66422fb66d10844e84f4b8a41',
 'src/rive-ouvrages.ts':'c22d62bd6518560aeec74c2a2fea1b57de0c64eb80ad68a32e086e77fcaa68d2'
});
const sha=(s:string|Buffer)=>createHash('sha256').update(s).digest('hex');
export const scanKernel=sha(JSON.stringify(HASHES));
const kernel=scanKernel;
export function verifyKernel(){for(const [p,h] of Object.entries(HASHES))assert.equal(sha(readFileSync(p)),h,'source mismatch '+p);}
export function chunkBounds(chunk:number){assert.ok(Number.isInteger(chunk)&&chunk>=0&&chunk<SCAN.chunks,'chunk hors borne');return {start:chunk*SCAN.chunkSize,end:Math.min(SCAN.perSeed,(chunk+1)*SCAN.chunkSize)};}
export function poseAtIndex(index:number):Pose{
 assert.ok(Number.isInteger(index)&&index>=0&&index<SCAN.perSeed,'index hors borne');
 return {x:Math.floor(index/408)-25,z:Math.floor((index%408)/8)-25,a:(index%8)*Math.PI/4};
}
const box=(xMin:number,xMax:number,zMin:number,zMax:number):Bounds=>({xMin,xMax,zMin,zMax});
function grid(b:Bounds,fn:(x:number,z:number)=>boolean,step=.10){
 const nx=Math.max(1,Math.ceil((b.xMax-b.xMin)/step)),nz=Math.max(1,Math.ceil((b.zMax-b.zMin)/step));
 for(let i=0;i<=nx;i++)for(let j=0;j<=nz;j++)if(!fn(b.xMin+(b.xMax-b.xMin)*i/nx,b.zMin+(b.zMax-b.zMin)*j/nz))return false;
 return true;
}
function protectedArea(s:State,x:number,z:number){
 const p={x,z};return legacyBuildingShore(p)!=='home'||dist(p,s.chart.docks.home.land)<4.4||dist(p,s.shelter)<4||dist(p,s.ruins)<3||dist(p,s.rack)<3||
 s.nodes.some(n=>n.max>=5&&(n.kind==='bois'||n.kind==='pierre')&&dist(n,p)<1.17);
}
/** Refine first real terrain-solid rejection with same .025 grid; never override result. */
function detail(pose:Pose,terrain:Terrain,mode:Mode,why:string){
 const g=(x:number,z:number)=>{const q=worldPoint(pose,x,z);return terrain(q.x,q.z);},G=(mode==='fixed'?g(0,0):g(-1.37,-2.22)).y;
 function check(b:Bounds,under:number,approach=false){
  let reason='';
  grid(b,(x,z)=>{const t=g(x,z);if(!t.dry||!Number.isFinite(t.y))reason='sec';else if(approach&&Math.abs(t.y-G)>.027+1e-8)reason='écart portail';else if(!approach&&t.y>=under-1e-8)reason='terrain pénètre volume';return !reason;},approach ? .10 : .025);
  return reason;
 }
 if(why==='terrain sous dalle')return check(box(-1.8,1.8,-1.5,1.5),G+2.97)||why;
 if(why==='terrain palier')return check(box(-2.57,-.36,-7.82,-5.42),G+1.32)||check(box(-.36,1.85,-7.82,-5.02),G+1.32)||why;
 if(why==='approche basse')return check(box(-2.27,-.47,-2.22,-1.82),0,true)||why;
 if(why==='volée basse/appui'||why==='volée haute/appui'){
  const low=why==='volée basse/appui',c=low?-1.37:.65,start=low?-2.22:-5.02,dir=low?-1:1,base=G+(low?0:1.50);
  for(let i=0;i<(low?10:11);i++){const z0=start+dir*i*.32,z1=start+dir*(i+1)*.32,r=check(box(c-1,c+1,Math.min(z0,z1),Math.max(z0,z1)),base+(i+1)*.15-.10);if(r)return r;}
 }
 return why;
}
export function evaluateC(s:State,pose:Pose,mode:Mode){
 const terrain:Terrain=(x,z)=>{const y=constructionGround(s,x,z);return{y,dry:Number.isFinite(y)&&y>=.36};};
 const r=planMezzanineTerrain(pose,terrain,mode);
 if(!r.ok){const why=r.why,stage=why.startsWith('trajet')||why.includes('séquence')||why.includes('transition')?'walk':why.includes('clair')?'clearance':why.includes('marge rails')?'visual':'plan';return{ok:false as const,why,stage,detail:stage==='plan'?detail(pose,terrain,mode,why):why};}
 const p=r.plan,c=p.certificate,visual=measureRailClearanceTerrain(p);
 if(!visual.ok||c.probeCount!==637||c.upCrossings!==24||c.downCrossings!==24||!Number.isFinite(c.minHeadroom)||c.minHeadroom<2.782-1e-8)throw Error('certificate inattendu');
 // Actual C certificate already traversed routes; no bypass/re-implementation.
 for(const b of p.reservations){
  let why='';
  if(!grid(b,(x,z)=>{const q=worldPoint(pose,x,z);if(!terrain(q.x,q.z).dry)why='réserve sèche';else if(protectedArea(s,q.x,q.z))why='réserve protection';return !why;}))return {ok:false as const,why,stage:'reserve',detail:why};
 }
 return {ok:true as const,pose,datum:p.datum,modules:p.stacks.reduce((n,s)=>n+s.parts.length,0),maxSupportLength:Math.max(...p.stacks.map(s=>s.length)),visual,certificate:c};
}
type Eval=ReturnType<typeof evaluateC>;
type RecordRow={index:number;pose:Pose;result:Eval};
type Payload={schema:number;source:string;tree:string;kernel:string;mode:Mode;seed:number;chunk:number;start:number;end:number;wallMs:number;worldUnchanged:true;rows:RecordRow[]};
type Receipt={payload:Payload;sha256:string};
export function receiptFor(payload:Payload):Receipt{return {payload,sha256:sha(JSON.stringify(payload))};}
export function validateReceipt(r:Receipt,mode:Mode,seed:number,chunk:number):boolean{
 try{
 const {start,end}=chunkBounds(chunk),p=r.payload;
 if(r.sha256!==sha(JSON.stringify(p))||p.schema!==SCAN.version||p.source!==SCAN.source||p.tree!==SCAN.tree||p.kernel!==kernel||p.mode!==mode||p.seed!==seed||p.chunk!==chunk||p.start!==start||p.end!==end||p.worldUnchanged!==true||!Number.isFinite(p.wallMs)||p.wallMs<0||p.rows.length!==end-start)return false;
 return p.rows.every((row,i)=>{
  const index=start+i,pose=poseAtIndex(index);if(row.index!==index||JSON.stringify(row.pose)!==JSON.stringify(pose))return false;
  if(row.result.ok){const c=row.result.certificate;return JSON.stringify(row.result.pose)===JSON.stringify(pose)&&c.upCrossings===24&&c.downCrossings===24&&c.probeCount===637&&c.minHeadroom>=2.782-1e-8&&Number.isFinite(c.minHeadroom)&&row.result.visual.ok===true;}
  return row.result.ok===false&&typeof row.result.why==='string'&&row.result.why.length>0&&typeof row.result.stage==='string'&&typeof row.result.detail==='string';
 });
 }catch{return false;}
}
function file(out:string,mode:Mode,seed:number,chunk:number){return join(out,`${mode}-${seed}-${String(chunk).padStart(3,'0')}.json`);}
function runChunk(out:string,mode:Mode,seed:number,chunk:number){
 verifyKernel();assert.equal(availableParallelism(),1,'run with one allowed CPU (taskset)');
 const {start,end}=chunkBounds(chunk),target=file(out,mode,seed,chunk);
 mkdirSync(out,{recursive:true});
 if(existsSync(target)){const r=JSON.parse(readFileSync(target,'utf8'));assert.ok(validateReceipt(r,mode,seed,chunk),'existing receipt invalid; refuse overwrite');return {status:'already-complete',chunk,sha256:r.sha256};}
 const lock=target+'.lock',temp=target+'.partial';writeFileSync(lock,'exclusive single chunk\n',{flag:'wx'});
 try{
  const state=newWorld(seed);assert.equal(state.buildings.length,0);assert.equal(state.j2,undefined);const before=serialize(state),t=performance.now(),rows:RecordRow[]=[];
  for(let index=start;index<end;index++){const pose=poseAtIndex(index),result=evaluateC(state,pose,mode);rows.push({index,pose,result});}
  assert.equal(serialize(state),before);
  const r=receiptFor({schema:SCAN.version,source:SCAN.source,tree:SCAN.tree,kernel,mode,seed,chunk,start,end,wallMs:performance.now()-t,worldUnchanged:true,rows});
  assert.ok(validateReceipt(r,mode,seed,chunk),'chunk receipt invalid');
  writeFileSync(temp,JSON.stringify(r)+'\n',{flag:'wx'});assert.ok(!existsSync(target));renameSync(temp,target);
  return {status:'completed',mode,seed,chunk,start,end,n:rows.length,accepted:rows.filter(x=>x.result.ok).length,wallMs:r.payload.wallMs,sha256:r.sha256};
 }finally{unlinkSync(lock);}
}
export function aggregateReceipts(receipts:readonly Receipt[],mode:Mode,seed:number){
 const seen=new Set<number>(),reasons:Record<string,number>={},details:Record<string,number>={},stages:Record<string,number>={},accepted:RecordRow[]=[],chunkHashes:Record<string,string>={};
 let n=0,wallMs=0;
 for(const r of receipts){
  const c=r.payload.chunk;assert.ok(!seen.has(c)&&validateReceipt(r,mode,seed,c),'duplicate/invalid chunk');seen.add(c);chunkHashes[c]=r.sha256;wallMs+=r.payload.wallMs;
  for(const row of r.payload.rows){n++;const v=row.result;if(v.ok)accepted.push(row);else{reasons[v.why]=(reasons[v.why]??0)+1;details[v.detail]=(details[v.detail]??0)+1;stages[v.stage]=(stages[v.stage]??0)+1;}}
 }
 accepted.sort((a,b)=>a.index-b.index);
 const missing=Array.from({length:SCAN.chunks},(_,i)=>i).filter(i=>!seen.has(i));
 return {source:SCAN.source,tree:SCAN.tree,kernel,mode,seed,n,complete:missing.length===0&&n===SCAN.perSeed,missing,wallMs,chunkHashes,reasons,details,stages,accepted};
}
function compareWithReceipts(aggregate:ReturnType<typeof aggregateReceipts>){
 const {seed,accepted}=aggregate,set=new Set(accepted.map(x=>JSON.stringify(x.pose)));
 const refs=[{name:'baseline',path:'docs/proofs/j6-u-wide-native-24dec/scan.json',raw:'0ee5c98db8fb2c33e173053e46303f524632df27e544706b9622327238bddb26'},{name:'A',path:'docs/proofs/j6-foundation-ab-native-24dec/fixed.json.gz',raw:'14289860c98e32788bc85ef685e993075776f5a2236b0991e8a35687fbb0a3f3'},{name:'B',path:'docs/proofs/j6-foundation-ab-native-24dec/toe.json.gz',raw:'1c71249bb15234b8019e1204306bcfa2644b8d9d9f643426a133ec96e1e191ad'}];
 return refs.map(r=>{const b=readFileSync(r.path),raw=r.path.endsWith('.gz')?gunzipSync(b):b;assert.equal(sha(raw),r.raw,'reference mismatch');const q=JSON.parse(raw.toString()).results.find((x:{seed:number})=>x.seed===seed);assert.equal(q.n,SCAN.perSeed);const common=q.accepted.filter((x:{pose:Pose})=>set.has(JSON.stringify(x.pose))).length;return {name:r.name,reference:q.accepted.length,common,new:accepted.length-common,lost:q.accepted.length-common};});
}
if(import.meta.main){
 const args=process.argv.slice(2),arg=(key:string)=>{const i=args.indexOf(key);return i<0?undefined:args[i+1];};
 const mode=arg('--mode') as Mode,seed=Number(arg('--seed')),out=arg('--out');assert.ok(mode==='fixed'||mode==='toe');assert.ok(seed===42||seed===233);assert.ok(out,'explicit out directory required');
 if(args.includes('--aggregate')){
  verifyKernel();const receipts:Receipt[]=[];
  for(let c=0;c<SCAN.chunks;c++){const p=file(out,mode,seed,c);if(existsSync(p))receipts.push(JSON.parse(readFileSync(p,'utf8')));}
  const result=aggregateReceipts(receipts,mode,seed);console.log(JSON.stringify({...result,comparison:result.complete?compareWithReceipts(result):undefined}));
 }else{
  const chunk=Number(arg('--chunk'));assert.ok(arg('--chunk')!==undefined,'one explicit chunk required');console.log(JSON.stringify(runChunk(out,mode,seed,chunk)));
 }
}

