import {test} from 'node:test';
import assert from 'node:assert/strict';
import {worldPoint,localPoint,type Terrain,type Walker} from '../src/construction-mezzanine.ts';
import {planMezzanineWide} from '../src/construction-mezzanine-u-wide.ts';
import {planMezzanineFoundation,validateMezzanineFoundation,advanceMezzanineFoundation,groundRouteClearanceFoundation,canRemoveMezzanineFoundationPart,type FoundationPlan,type FoundationMode} from '../src/construction-mezzanine-foundation.ts';
import {validateFoundationStack} from '../src/construction-foundation-stack.ts';
const flat:Terrain=()=>({y:2,dry:true}),pose={x:0,z:0,a:0};
const near=(a:number,b:number)=>assert.ok(Math.abs(a-b)<1e-8,`${a} != ${b}`);
function make(mode:FoundationMode='fixed',g=flat):FoundationPlan{const r=planMezzanineFoundation(pose,g,mode);assert.ok(r.ok,r.why);return r.plan;}
test('foundation A fixed datum same actual U shape, 18 independent stacks and exact joints',()=>{
 const p=make(),o=planMezzanineWide(pose,flat);assert.ok(o.ok);
 near(p.datum,o.plan.datum);near(p.top,o.plan.top);
 assert.deepEqual(p.surfaces,o.plan.surfaces);assert.deepEqual(p.portals,o.plan.portals);assert.deepEqual(p.seats,o.plan.seats);assert.deepEqual(p.reservations,o.plan.reservations);
 assert.equal(p.stacks.length,18);assert.equal(p.feet.length,18);
 assert.deepEqual(p.volumes.filter(v=>!p.stacks.some(s=>s.parts.some(q=>q.id===v.id))),o.plan.volumes.filter(v=>!o.plan.feet.some(f=>f.id===v.id)));
 for(const f of p.feet){const s=p.stacks.find(q=>q.request.id===f.id)!;assert.ok(s);assert.equal(s.request.owner,f.owner);near(s.socketY,f.socketY);near(s.tipY,f.tipY);assert.ok(validateFoundationStack(s,s.request,flat));}
 assert.ok(validateMezzanineFoundation(p,flat));
 assert.equal(validateMezzanineFoundation({...p,stacks:p.stacks.slice(1)},flat),false);
 assert.equal(validateMezzanineFoundation({...p,mode:'toe'},flat,'fixed'),false);
 assert.equal(validateMezzanineFoundation({...p,stacks:[{...p.stacks[0],parts:p.stacks[0].parts.slice(1)},...p.stacks.slice(1)]},flat),false);
});
test('foundation A discrete support fixes real low pad, without relaxing blanket terrain or raising datum',()=>{
 const lowPad:Terrain=(x,z)=>({y:x>1.25&&x<1.75&&z>1&&z<1.4?1.88:2,dry:true});
 const old=planMezzanineWide(pose,lowPad);assert.equal(old.ok,false);assert.equal(old.why,'appui dalle');
 const p=make('fixed',lowPad);near(p.datum,2);
 const f=p.feet.find(f=>f.owner==='deck'&&f.x===1.5&&f.z===1.2)!;const s=p.stacks.find(s=>s.request.id===f.id)!;near(s.length,3.15);near(s.embedMin,.06);
 // Datum center is high in this example; choose a bump off center for a real blanket failure.
 const off:Terrain=(x,z)=>({y:Math.abs(x-.7)<.2&&Math.abs(z)<.2?2.06:2,dry:true});
 assert.equal(planMezzanineFoundation(pose,off,'fixed').ok,false);
});
test('foundation B datum actual low portal center, unchanged approach tolerance and no arbitrary fallback',()=>{
 const toe:Terrain=(x,z)=>({y:x>=-2.27-1e-8&&x<=-.47+1e-8&&z>=-2.22-1e-8&&z<=-1.82+1e-8?2.10:2,dry:true});
 const a=planMezzanineFoundation(pose,toe,'fixed');assert.equal(a.ok,false);assert.equal(a.why,'approche basse');
 const b=make('toe',toe);near(b.datum,2.10);near(b.top,5.25);
 assert.ok(validateMezzanineFoundation(b,toe));assert.equal(validateMezzanineFoundation({...b,datum:2},toe),false);
 let w:Walker={x:-3,z:-1.82,surfaceId:'ground'},crossings=0;
 for(const [x,z] of [[-1.37,-1.82],[-1.37,-6.62],[.65,-6.62],[.65,.1],[.65,-6.62],[-1.37,-6.62],[-1.37,-1.82],[-3,-1.82]]){
  const r=advanceMezzanineFoundation(b,w,x-w.x,z-w.z,toe);assert.equal(r.blocked,false,r.why);w=r.walker;crossings+=r.crossings.length;
 }
 assert.equal(crossings,48);assert.equal(w.surfaceId,'ground');
 const bump:Terrain=(x,z)=>({y:Math.abs(x+1.37)<.12&&Math.abs(z+2.22)<.12?2.10:2,dry:true});
 assert.equal(planMezzanineFoundation(pose,bump,'toe').ok,false);
});
test('foundation A/B actual continuous 24+24 paths, underpass margin, no component removal or chain',()=>{
 for(const mode of ['fixed','toe'] as const){
  const p=make(mode),w=(x:number,z:number,surfaceId='ground'):Walker=>({...worldPoint(p.pose,x,z),surfaceId});
  const chain=(start:Walker,targets:number[][])=>{let q=start;const samples=[],crossings=[];for(const [x,z] of targets){const e=worldPoint(p.pose,x,z),r=advanceMezzanineFoundation(p,q,e.x-q.x,e.z-q.z,flat);assert.equal(r.blocked,false,r.why);q=r.walker;samples.push(...r.samples);crossings.push(...r.crossings);}return {w:q,samples,crossings};};
  const start=w(-3,-1.82),up=chain(start,[[-1.37,-1.82],[-1.37,-6.62],[.65,-6.62],[.65,.1]]);assert.equal(up.w.surfaceId,'deck');assert.equal(up.crossings.length,24);
  const down=chain(up.w,[[.65,-6.62],[-1.37,-6.62],[-1.37,-1.82],[-3,-1.82]]);assert.equal(down.w.surfaceId,'ground');assert.equal(down.crossings.length,24);
  const x=w(-2.5,0),z=w(-3,-1.7),l=w(-3,-1.82);
  const xx=chain(x,[[2.5,0]]),zz=chain(z,[[0,-1.7],[0,2.2]]),ll=chain(l,[[-1.37,-1.82]]);
  const c=groundRouteClearanceFoundation(p,[x,...xx.samples,z,...zz.samples,l,...ll.samples],flat);assert.ok(c.ok);near(c.minHeadroom,2.90);
  for(const id of [p.feet[0].id,p.stacks[0].parts[1].id,'deck','landing'])assert.equal(canRemoveMezzanineFoundationPart(p,id,w(-3,0),flat).ok,false);
  assert.equal(canRemoveMezzanineFoundationPart(p,'stair',up.w,flat).ok,false);
  assert.equal(canRemoveMezzanineFoundationPart(p,'stair',w(0,-1.7),flat).ok,false);
  assert.equal(canRemoveMezzanineFoundationPart(p,'stair',w(-3,0),flat).ok,true);
 }
});

