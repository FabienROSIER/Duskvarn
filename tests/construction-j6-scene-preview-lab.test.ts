import {test} from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {createHash} from 'node:crypto';
import {stripTypeScriptTypes} from 'node:module';
import * as T from 'three';
import * as g from '../src/world.ts';
import {createJ6NativeDLReadOnlyLab} from '../src/construction-j6-native-cas-dl-lab.ts';
import {createJ6ScenePreviewLab} from '../src/construction-j6-scene-preview-lab.ts';
import {campJ6,P42,stand} from './j6-codec-fixture.ts';
import {worldPoint} from '../src/construction-mezzanine.ts';
const raw=readFileSync(new URL('../src/assets/construction-j6-dl.glb',import.meta.url)),bytes=()=>raw.buffer.slice(raw.byteOffset,raw.byteOffset+raw.byteLength) as ArrayBuffer;
const ATLAS='8da1e7fc1e381a16f7974420dce377db40032f6957a214cdbbd0cf47b8003208';
let closed=0;
class CpuBitmap{width:number;height:number;constructor(w:number,h:number){this.width=w;this.height=h;}close(){this.width=this.height=0;closed++;}}
Object.defineProperty(globalThis,'self',{configurable:true,value:globalThis});Object.defineProperty(globalThis,'ImageBitmap',{configurable:true,value:CpuBitmap});
// CPU shim authenticates source PNG byte digest/dimensions, not GPU pixels.
Object.defineProperty(globalThis,'createImageBitmap',{configurable:true,value:async(blob:Blob)=>{const a=Buffer.from(await blob.arrayBuffer());assert.equal(createHash('sha256').update(a).digest('hex'),ATLAS);return new CpuBitmap(a.readUInt32BE(16),a.readUInt32BE(20));}});
const D={action:'new',kind:'D',pose:P42,mode:'toe'} as const,L={action:'new',kind:'L',pose:P42,mode:'toe',perimeter:'left'} as const;
const Alt={...D,pose:{...P42,a:P42.a+.01}} as const;
const capture=(s:g.State)=>[g.serialize(s),JSON.stringify(s)];
function site(){const s=campJ6();stand(s,worldPoint(P42,3.5,0));return s;}
function stage(){const root=new T.Scene(),sentinel=new T.Group();root.add(sentinel);return {root,sentinel};}
function deferred<T>(){let resolve!:(v:T)=>void,reject!:(v?:unknown)=>void;const promise=new Promise<T>((r,j)=>{resolve=r;reject=j;});return {promise,resolve,reject};}

test('native bridge observation rederives real mounted D/L after simulation epoch, never renews stale CAS',async()=>{
 const s=site(),{root:stage}=stageFixture(),lab=createJ6NativeDLReadOnlyLab(stage),before=capture(s);try{lab.bind(s);assert.ok(await lab.load(bytes()));const mounted=lab.present(s,D);assert.ok(mounted);const q=lab.preview(s,D);assert.ok(q.ok);g.step(s,0,{x:0,z:0});assert.deepEqual(capture(s),before);const shown=lab.observe(s,D);assert.ok(shown.ok);assert.equal(shown.root,mounted);assert.deepEqual(shown.quote.cost,q.quote.cost);assert.equal(lab.confirm(s,q.token).ok,false);assert.deepEqual(capture(s),before);assert.equal(lab.observe(s,D).ok,false);
 }finally{lab.dispose();}
});
function stageFixture(){return stage();}
test('scene preview true GLB stage owner and native price; cadence does not rederive every frame or retain stale pose',async()=>{
 const s=site(),before=capture(s),{root,sentinel}=stage(),owner={s};let requests=0;const lab=createJ6ScenePreviewLab({stage:root,owns:(w:g.State)=>w===owner.s},async()=>{requests++;return bytes();});try{
 assert.equal(lab.refresh(s,D,true,0).status,'loading');await lab.settled();let v=lab.refresh(s,D,true,200);assert.equal(v.status,'readonly');assert.equal(v.confirmEnabled,false);assert.equal(requests,1);const actual=v.root!;assert.equal(actual.parent,root);assert.ok(actual.children.some(c=>c.name==='J6_D_Dalle'));assert.deepEqual(v.quote?.lines.map(x=>x.amount),[18,4,2,1]);assert.deepEqual(capture(s),before);
 const count=lab.derivations();for(let i=0;i<20;i++)lab.refresh(s,D,true,201+i);assert.equal(lab.derivations(),count);assert.equal(root.children.length,2);
 v=lab.refresh(s,Alt,true,222);assert.equal(v.status,'updating');assert.equal(actual.parent,null);assert.deepEqual(root.children,[sentinel]);v=lab.refresh(s,Alt,true,400);assert.equal(v.status,'readonly');assert.notEqual(v.root,actual);assert.ok(Math.abs(v.root!.rotation.y+Alt.pose.a)<1e-8);assert.ok(lab.derivations()>count);assert.deepEqual(capture(s),before);
 v=lab.refresh(s,L,true,401);assert.equal(v.status,'updating');v=lab.refresh(s,L,true,600);assert.equal(v.status,'readonly');assert.ok(v.root?.children.some(c=>c.name==='J6_L_Palier'));assert.deepEqual(v.quote?.lines.map(x=>x.amount),[9,4,2,1]);assert.equal(v.confirmEnabled,false);assert.equal('confirm' in lab,false);assert.deepEqual(capture(s),before);
 owner.s=structuredClone(s);v=lab.refresh(s,L,true,601);assert.equal(v.status,'suspended');assert.deepEqual(root.children,[sentinel]);assert.deepEqual(capture(s),before);
 }finally{lab.dispose();assert.deepEqual(root.children,[sentinel]);}
});
test('allowed context/pause and stock changes clear real root immediately or at bounded native cadence, no candidate held',async()=>{
 const s=site(),{root,sentinel}=stage(),lab=createJ6ScenePreviewLab({stage:root,owns:w=>w===s},async()=>bytes());try{lab.refresh(s,D,true,0);await lab.settled();const v=lab.refresh(s,D,true,200);assert.equal(v.status,'readonly');const actual=v.root!;assert.equal(lab.refresh(s,D,false,201).status,'suspended');assert.equal(actual.parent,null);assert.deepEqual(root.children,[sentinel]);assert.equal(lab.refresh(s,D,true,400).status,'readonly');const before=lab.derivations();s.bag.bois=0;const raw=capture(s);lab.refresh(s,D,true,401);assert.equal(lab.derivations(),before);const refused=lab.refresh(s,D,true,600);assert.equal(refused.status,'refused');assert.equal(refused.confirmEnabled,false);assert.deepEqual(root.children,[sentinel]);assert.deepEqual(capture(s),raw);
 lab.leave();assert.deepEqual(root.children,[sentinel]);
 }finally{lab.dispose();}
});
test('late transport after owner leave has no scene root; manual retry after failure uses distinct attempt and strict real GLB',async()=>{
 const s=site(),other=site(),{root,sentinel}=stage(),owner={s};const first=deferred<ArrayBuffer>();const calls:{attempt:number;signal:AbortSignal}[]=[];
 const lab=createJ6ScenePreviewLab({stage:root,owns:w=>w===owner.s},(attempt,signal)=>{calls.push({attempt,signal});if(attempt===1)return first.promise;if(attempt===2)return Promise.resolve(new Uint8Array([0,1,2]).buffer);return Promise.resolve(bytes());});try{
 lab.refresh(s,D,true,0);const stale=lab.settled();lab.leave();assert.equal(calls[0].signal.aborted,true);assert.deepEqual(root.children,[sentinel]);owner.s=other;lab.refresh(other,D,true,100);await lab.settled();assert.equal(lab.refresh(other,D,true,200).status,'unavailable');assert.equal(calls.length,2);lab.refresh(other,D,true,400);assert.equal(calls.length,2);assert.equal(lab.retry(),true);await lab.settled();assert.equal(calls[2].attempt,3);const valid=lab.refresh(other,D,true,600);assert.equal(valid.status,'readonly');const current=valid.root!;first.resolve(bytes());await stale;assert.equal(current.parent,root);assert.equal(root.children.length,2);assert.equal(valid.confirmEnabled,false);lab.leave();assert.deepEqual(root.children,[sentinel]);
 }finally{lab.dispose();}
});

// Actual canonical main.ts command bodies under the LAB switch. Mode port is
// deliberately only selected/not-selected, not a fabricated ready signal;
// the mounted root and leave are the genuine tested core above.
test('canonical active LAB applyBuild never reaches native branches; reset removes the real selected root',async()=>{
 const s=site(),before=capture(s),{root,sentinel}=stage(),core=createJ6ScenePreviewLab({stage:root,owns:w=>w===s},async()=>bytes());
 let selected=true,leaves=0,clears=0,aimed=0,applied=0,actionCheck=true;try{
  core.refresh(s,D,true,0);await core.settled();assert.equal(core.refresh(s,D,true,200).status,'readonly');assert.equal(root.children.length,2);
  const src=readFileSync(new URL('../src/main.ts',import.meta.url),'utf8');
  const line=(start:string)=>{const a=src.indexOf('\n'+start);assert.ok(a>=0,start);return src.slice(a+1,src.indexOf('\n',a+1));};
  const block=(start:string)=>{const a=src.indexOf('\n'+start);assert.ok(a>=0,start);return src.slice(a+1,src.indexOf('\n}',a+1)+2);};
  const pointer=()=>{const a=src.indexOf("\ncanvas.addEventListener('pointerup',e=>{\n  if(!buildActive()");assert.ok(a>=0);return src.slice(a+1,src.indexOf('\n});',a+1)+4);};
  const ports={active:()=>selected,leave:()=>{leaves++;selected=false;core.leave();},clear:()=>{clears++;},blocked:()=>{if(actionCheck)throw Error('LAB reached historical action body');return false;},aim:()=>{aimed++;return true;},applied:()=>{applied++;}};
  const fn=new Function('return '+stripTypeScriptTypes(`(function(ports){const J6_LAB=true,j6Lab=ports;let mode=null,j2Mode=null,j2Target=null,j2CacheKey='',j2Cached;const construction={dataset:{}},scene={setJ2Ghost:ports.clear,setJ3Ghost:ports.clear},blocked=ports.blocked,aimBuild=ports.aim,isFloorMode=()=>false,movingId=null;let pointerup;const canvas={addEventListener:(name,fn)=>{if(name==='pointerup')pointerup=fn;}};${line('const buildActive=')}\n${line('function resetJ2Mode')}\n${block('function applyBuild').replace('function applyBuild','function actualApplyBuild')}\nfunction applyBuild(){ports.applied();actualApplyBuild();}\n${block('function action')}\n${pointer()}\nreturn {buildActive,resetJ2Mode,actualApplyBuild,action,pointerup};})`))()(ports);
  assert.equal(fn.buildActive(),true);fn.actualApplyBuild();fn.action();actionCheck=false;fn.pointerup({pointerType:'mouse',button:0,clientX:1,clientY:1});assert.equal(aimed,1);assert.equal(applied,0);assert.deepEqual(capture(s),before);assert.equal(root.children.length,2);fn.resetJ2Mode();assert.equal(leaves,1);assert.equal(clears,2);assert.equal(fn.buildActive(),false);assert.deepEqual(root.children,[sentinel]);assert.deepEqual(capture(s),before);
 }finally{core.dispose();}
});
