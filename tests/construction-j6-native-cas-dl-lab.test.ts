import {test} from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {createHash} from 'node:crypto';
import * as T from 'three';
import * as g from '../src/world.ts';
import {createJ6NativeDLReadOnlyLab} from '../src/construction-j6-native-cas-dl-lab.ts';
import {campJ6,P42,stand} from './j6-codec-fixture.ts';
import {worldPoint} from '../src/construction-mezzanine.ts';
const raw=readFileSync(new URL('../src/assets/construction-j6-dl.glb',import.meta.url)),bytes=()=>raw.buffer.slice(raw.byteOffset,raw.byteOffset+raw.byteLength) as ArrayBuffer;
const hex=(v:Uint8Array)=>createHash('sha256').update(v).digest('hex');
const ATLAS='8da1e7fc1e381a16f7974420dce377db40032f6957a214cdbbd0cf47b8003208';
let decoded=0,closed=0,pause:{started:()=>void;wait:Promise<void>}|undefined;
class CpuBitmap{width:number;height:number;private done=false;constructor(w:number,h:number){this.width=w;this.height=h;}close(){assert.equal(this.done,false);this.done=true;closed++;}}
Object.defineProperty(globalThis,'self',{configurable:true,value:globalThis});
Object.defineProperty(globalThis,'ImageBitmap',{configurable:true,value:CpuBitmap});
// CPU shim authenticates embedded PNG bytes and dimensions, not GPU pixels.
Object.defineProperty(globalThis,'createImageBitmap',{configurable:true,value:async(blob:Blob)=>{const a=Buffer.from(await blob.arrayBuffer());assert.equal(hex(a),ATLAS);assert.equal(a.toString('hex',0,8),'89504e470d0a1a0a');decoded++;const gate=pause;pause=undefined;if(gate){gate.started();await gate.wait;}return new CpuBitmap(a.readUInt32BE(16),a.readUInt32BE(20));}});
function holdNext(){let arrived!:()=>void,release!:()=>void;const started=new Promise<void>(r=>arrived=r),wait=new Promise<void>(r=>release=r);assert.equal(pause,undefined);pause={started:arrived,wait};return {started,release};}
const D={action:'new',kind:'D',pose:P42,mode:'toe'} as const,L={action:'new',kind:'L',pose:P42,mode:'toe',perimeter:'left'} as const;
const Alt={...D,pose:{...P42,a:P42.a+.01}} as const;
function site(i:typeof D|typeof L=D){const s=campJ6();stand(s,i.kind==='D'?worldPoint(P42,3.5,0):worldPoint(P42,-3.3,-6.42));return s;}
const capture=(s:g.State)=>[g.serialize(s),JSON.stringify(s)];
function stage(){const root=new T.Group(),sentinel=new T.Group();sentinel.name='unrelated';root.add(sentinel);return {root,sentinel};}
function nativeQuote(s:g.State,i:typeof D|typeof L|typeof Alt){const {action,...rest}=i;const q=g.previewJ6NativeReadOnly(s,rest);assert.ok(q.ok,q.why);return q.quote!;}

test('actual authored D/L GLTF accepted but no CAS before exact native presentation; pure candidate only',async()=>{
 const {root:group,sentinel}=stage(),lab=createJ6NativeDLReadOnlyLab(group);try{const baseDecodes=decoded;assert.equal(hex(raw),'e4f4502805839baab382da93b676301792ff527c6ed5ef14f2c4112e72d31d67');const s=site();assert.ok(lab.bind(s));assert.equal(lab.preview(s,D).ok,false);assert.equal(lab.present(s,D),null);assert.ok(await lab.load(bytes()));assert.equal(decoded,baseDecodes+1);assert.equal(lab.preview(s,D).ok,false);
 for(const i of [D,L] as const){const w=i.kind==='D'?s:site(i);if(w!==s)assert.ok(lab.bind(w));const before=capture(w),expected=nativeQuote(w,i),visual=lab.present(w,i);assert.ok(visual);assert.equal(visual.parent,group);assert.equal(visual.userData.j6DLComplete,true);const body=visual.children.find(c=>c.name===(i.kind==='D'?'J6_D_Dalle':'J6_L_Palier'));assert.ok(body instanceof T.Mesh);assert.ok(body.geometry.getAttribute('uv'));assert.ok(body.material instanceof T.MeshStandardMaterial);assert.equal(body.material.map?.image.width,512);assert.equal(body.material.map?.image.height,192);assert.ok(visual.children.some(c=>c.name==='P28_Base_006'));assert.equal(visual.position.y,expected.datum);assert.deepEqual(capture(w),before);
 const q=lab.preview(w,i);assert.ok(q.ok,JSON.stringify(q));assert.deepEqual(q.quote.cost,expected.cost);assert.equal(q.quote.memberId,expected.memberId);const r=lab.confirm(w,q.token);assert.ok(r.ok,JSON.stringify(r));assert.equal(r.candidate.references[0].members[0].kind,i.kind);assert.equal(w.j6,undefined);assert.deepEqual(capture(w),before);assert.deepEqual(group.children,[sentinel]);assert.equal(lab.confirm(w,q.token).ok,false);}
 }finally{lab.dispose();assert.deepEqual(group.children,[sentinel]);}
});
test('mounted D cannot certify another independently valid native pose/L or byte-identical owner clone',async()=>{
 const {root:group,sentinel}=stage(),lab=createJ6NativeDLReadOnlyLab(group),s=site(),clone=structuredClone(s),before=capture(s);try{assert.ok(await lab.load(bytes()));lab.bind(s);assert.ok(lab.present(s,D));assert.ok(nativeQuote(s,Alt));assert.ok(nativeQuote(s,L));assert.equal(lab.preview(s,Alt).ok,false);assert.equal(lab.preview(s,L).ok,false);assert.equal(lab.preview(clone,D).ok,false);let q=lab.preview(s,D);assert.ok(q.ok);assert.equal(lab.confirm(clone,q.token).ok,false);assert.ok(lab.bind(clone));assert.deepEqual(group.children,[sentinel]);assert.equal(lab.confirm(s,q.token).ok,false);assert.equal(lab.present(s,D),null);assert.ok(lab.present(clone,D));q=lab.preview(clone,D);assert.ok(q.ok);assert.ok(lab.confirm(clone,q.token).ok);assert.deepEqual(capture(s),before);assert.deepEqual(capture(clone),before);
 assert.equal(lab.present(clone,{action:'new',kind:'B',pose:P42,mode:'toe'}),null);
 }finally{lab.dispose();}
});
test('actual mounted owner/pose/plan/stage/mesh/material and scene generation refuse tamper/re-attach',async()=>{
 const {root:group,sentinel}=stage(),lab=createJ6NativeDLReadOnlyLab(group),s=site(),before=capture(s);try{assert.ok(await lab.load(bytes()));lab.bind(s);
 function fails(mutate:(visual:T.Group)=>void|(()=>void)){const visual=lab.present(s,D);assert.ok(visual);const q=lab.preview(s,D);assert.ok(q.ok);const reset=mutate(visual);assert.equal(lab.confirm(s,q.token).ok,false);if(reset)reset();assert.equal(lab.confirm(s,q.token).ok,false);assert.deepEqual(capture(s),before);assert.deepEqual(group.children,[sentinel]);}
 fails(v=>{v.position.x+=.01;});fails(v=>{v.userData.j6DLKey='forged';});fails(v=>{v.visible=false;});fails(()=>{group.scale.x=2;return ()=>{group.scale.x=1;};});
 fails(v=>{const mesh=v.children[0] as T.Mesh,old=mesh.geometry,other=old.clone();mesh.geometry=other;return ()=>{mesh.geometry=old;other.dispose();};});
 fails(v=>{const mesh=v.children[0] as T.Mesh,old=mesh.material as T.Material,other=old.clone();mesh.material=other;return ()=>{mesh.material=old;other.dispose();};});
 // Actual same root/last child return to same parent/order, explicit scene events revoke generation.
 fails(v=>{group.remove(v);group.add(v);});fails(v=>{const child=v.children.at(-1)!;v.remove(child);v.add(child);});
 assert.ok(lab.present(s,D));const valid=lab.preview(s,D);assert.ok(valid.ok);assert.ok(lab.confirm(s,valid.token).ok);assert.deepEqual(capture(s),before);
 }finally{lab.dispose();}
});
test('native stock ABA invalidates previously presented real model and confirmation; re-present required',async()=>{
 const {root:group}=stage(),lab=createJ6NativeDLReadOnlyLab(group),s=site();assert.ok(g.place(s,'casier',{x:s.player.x-3,z:s.player.z-1},0).ok);const id=s.buildings.at(-1)!.id,before=capture(s);try{assert.ok(await lab.load(bytes()));lab.bind(s);assert.ok(lab.present(s,D));const q=lab.preview(s,D);assert.ok(q.ok);assert.ok(g.transferCrate(s,id,'bois','deposit').ok);assert.ok(g.transferCrate(s,id,'bois','withdraw').ok);assert.deepEqual(capture(s),before);assert.equal(lab.confirm(s,q.token).ok,false);assert.equal(lab.preview(s,D).ok,false);assert.ok(lab.present(s,D));g.step(s,0,{x:0,z:0});assert.deepEqual(capture(s),before);assert.equal(lab.preview(s,D).ok,false);assert.ok(lab.present(s,D));const fresh=lab.preview(s,D);assert.ok(fresh.ok);assert.ok(lab.confirm(s,fresh.token).ok);assert.deepEqual(capture(s),before);}finally{lab.dispose();}
});
test('copied real bytes survive caller mutation; bad reload revokes old model without substitute',async()=>{
 const {root:group,sentinel}=stage(),lab=createJ6NativeDLReadOnlyLab(group),s=site(),before=capture(s);try{lab.bind(s);const sent=bytes(),pending=lab.load(sent);new Uint8Array(sent)[sent.byteLength-1]^=1;assert.ok(await pending);assert.ok(lab.present(s,D));const q=lab.preview(s,D);assert.ok(q.ok);const invalid=bytes();new Uint8Array(invalid)[invalid.byteLength-1]^=1;assert.equal(await lab.load(invalid),false);assert.deepEqual(group.children,[sentinel]);assert.equal(lab.confirm(s,q.token).ok,false);assert.equal(lab.present(s,D),null);assert.equal(lab.preview(s,D).ok,false);assert.ok(await lab.load(bytes()));assert.ok(lab.present(s,D));const next=lab.preview(s,D);assert.ok(next.ok);assert.ok(lab.confirm(s,next.token).ok);assert.deepEqual(capture(s),before);}finally{lab.dispose();}
});
test('real delayed GLTF completion cannot replace newer pack; stale CPU bitmap disposed once and dispose revokes pending',async()=>{
 const {root:group,sentinel}=stage(),lab=createJ6NativeDLReadOnlyLab(group),s=site(),before=capture(s),initial=closed;lab.bind(s);const gate=holdNext(),old=lab.load(bytes());await gate.started;assert.ok(await lab.load(bytes()));assert.ok(lab.present(s,D));const q=lab.preview(s,D);assert.ok(q.ok);gate.release();assert.equal(await old,false);assert.equal(closed,initial+1);assert.ok(lab.confirm(s,q.token).ok);assert.deepEqual(capture(s),before);lab.dispose();assert.equal(closed,initial+2);lab.dispose();assert.equal(closed,initial+2);assert.deepEqual(group.children,[sentinel]);
 const l2=createJ6NativeDLReadOnlyLab(group),gate2=holdNext(),p=l2.load(bytes());await gate2.started;l2.dispose();gate2.release();assert.equal(await p,false);assert.equal(closed,initial+3);assert.equal(await l2.load(bytes()),false);assert.deepEqual(group.children,[sentinel]);
});

test('reentrant stage mounting selects newer authored plan only; stale outer root cannot be certified or left mounted',async()=>{
 const {root:group,sentinel}=stage(),lab=createJ6NativeDLReadOnlyLab(group),s=site(),before=capture(s);try{assert.ok(await lab.load(bytes()));lab.bind(s);let newer:T.Group|null=null;
 const reenter=()=>{group.removeEventListener('childadded',reenter);newer=lab.present(s,Alt);assert.ok(newer);};group.addEventListener('childadded',reenter);
 const outer=lab.present(s,D);assert.equal(outer===null,true);assert.ok(newer);assert.equal(group.children.length,2);assert.equal(group.children[0],sentinel);assert.equal(group.children[1]===newer,true);assert.equal(lab.preview(s,D).ok,false);const actual=lab.preview(s,Alt);assert.ok(actual.ok);assert.ok(lab.confirm(s,actual.token).ok);assert.deepEqual(capture(s),before);assert.deepEqual(group.children,[sentinel]);
 }finally{lab.dispose();}
});

test('reentrant stage removal cannot overwrite newer owner or leave readiness bound to stale owner',async()=>{
 const {root:group,sentinel}=stage(),lab=createJ6NativeDLReadOnlyLab(group),s=site(),clone=structuredClone(s),before=capture(s);try{assert.ok(await lab.load(bytes()));lab.bind(s);assert.ok(lab.present(s,D));let newer:T.Group|null=null;
 const reenter=()=>{group.removeEventListener('childremoved',reenter);assert.ok(lab.bind(clone));newer=lab.present(clone,Alt);assert.ok(newer);};group.addEventListener('childremoved',reenter);
 assert.equal(lab.bind(s),false);assert.ok(newer);assert.equal(group.children.length,2);assert.equal(group.children[0],sentinel);assert.equal(group.children[1]===newer,true);assert.equal(lab.preview(s,D).ok,false);const actual=lab.preview(clone,Alt);assert.ok(actual.ok);assert.ok(lab.confirm(clone,actual.token).ok);assert.deepEqual(capture(s),before);assert.deepEqual(capture(clone),before);assert.deepEqual(group.children,[sentinel]);
 }finally{lab.dispose();}
});
