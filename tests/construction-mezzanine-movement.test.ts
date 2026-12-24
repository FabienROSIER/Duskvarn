import {test} from 'node:test';
import assert from 'node:assert/strict';
import {J6,planMezzanine,advanceMezzanine,sweepLevelVolumes,surfaceHeight,worldPoint,localPoint,type Plan,type Walker,type Volume,type Terrain} from '../src/construction-mezzanine.ts';
const flat:Terrain=()=>({y:2,dry:true});
const near=(a:number,b:number)=>assert.ok(Math.abs(a-b)<1e-7,`${a} != ${b}`);
function make(a=0):Plan{const r=planMezzanine({x:4,z:3,a},flat);assert.ok(r.ok,r.why);return r.plan;}
function walker(p:Plan,x:number,z:number,surfaceId='ground'):Walker{return {...worldPoint(p.pose,x,z),surfaceId};}
function move(p:Plan,w:Walker,x:number,z:number,obs:Volume[]=[]){const end=worldPoint(p.pose,x,z);return advanceMezzanine(p,w,end.x-w.x,end.z-w.z,flat,obs);}
function successful(p:Plan,w:Walker,x:number,z:number,obs:Volume[]=[]){const r=move(p,w,x,z,obs);assert.equal(r.blocked,false,r.why);near(r.walker.x,worldPoint(p.pose,x,z).x);near(r.walker.z,worldPoint(p.pose,x,z).z);return r;}
const box=(id:string,xMin:number,xMax:number,zMin:number,zMax:number,yMin:number,yMax:number):Volume=>({id,bounds:{xMin,xMax,zMin,zMax},yMin,yMax});
test('J6 real connected under-deck traversals two axes; ground and deck at same XZ remain separate',()=>{
 for(const a of [0,.713,Math.PI/2]){
  const p=make(a),start=walker(p,-2.2,0);
  const x=successful(p,start,2.2,0);assert.equal(x.walker.surfaceId,'ground');assert.ok(x.samples.every(s=>s.y===2));
  // A separate approach from the outside, under the high flight and then along the Z axis.
  const fromSide=successful(p,walker(p,-2.2,-1.7),0,-1.7);
  const z=successful(p,fromSide.walker,0,2.2);assert.equal(z.walker.surfaceId,'ground');assert.ok(z.samples.every(s=>s.y===2));
  const ground=successful(p,start,0,0).walker,upper=walker(p,0,0,'deck');
  assert.equal(surfaceHeight(p,ground,flat),2);assert.equal(surfaceHeight(p,upper,flat),5);
 }
});
test('J6 actual portal sequence twenty discrete treads up and down, diagonal and subdivided sprint',()=>{
 for(const a of [0,Math.PI/4,-Math.PI/2]){
  const p=make(a),w=walker(p,-.15,-8.5);
  const up=successful(p,w,.15,0);
  assert.deepEqual(up.crossings.map(c=>c.to),[...Array.from({length:20},(_,i)=>'tread:'+(i+1)),'deck']);
  assert.equal(up.walker.surfaceId,'deck');const down=successful(p,up.walker,-.15,-8.5);
  assert.deepEqual(down.crossings.map(c=>c.to),[...Array.from({length:20},(_,i)=>'tread:'+(20-i)),'ground']);
  assert.equal(down.walker.surfaceId,'ground');
  for(const [r,initial] of [[up,w],[down,up.walker]] as const){
   let prev={...initial,y:surfaceHeight(p,initial,flat)!};
   for(const s of r.samples){assert.ok(Math.hypot(s.x-prev.x,s.z-prev.z)<=.28+1e-7);assert.ok(Math.abs(s.y-prev.y)<=.177+1e-7);prev=s;}
  }
  assert.deepEqual(move(p,w,.15,0),up);
  const slow=successful(p,w,-.14,-8.05),first=successful(p,slow.walker,-.13,-7.9);
  assert.equal(first.walker.surfaceId,'tread:1');near(surfaceHeight(p,first.walker,flat)!,2.15);
  assert.equal(successful(p,first.walker,-.13,-8.05).walker.surfaceId,'ground');
 }
});
test('J6 no side jump, rail escape, fake surface/height, or low stair underpass',()=>{
 const p=make(),g=walker(p,-1.4,-7.7);
 const r=move(p,g,0,-7.7);assert.ok(r.blocked);assert.equal(r.walker.surfaceId,'ground');
 const t=walker(p,0,-7.7,'tread:1'),escape=move(p,t,1.2,-7.7);assert.ok(escape.blocked);assert.equal(escape.walker.surfaceId,'tread:1');
 const edge=move(p,walker(p,0,0,'deck'),0,2);assert.ok(edge.blocked);assert.equal(edge.walker.surfaceId,'deck');
 const invalid=advanceMezzanine(p,{...walker(p,0,0),y:5} as Walker,0,0,flat);assert.ok(invalid.blocked);assert.equal(invalid.samples.length,0);
 assert.equal(move(p,walker(p,0,0,'tread:1'),0,.1).samples.length,0);
 assert.equal(move(p,walker(p,0,-7.7,'ground'),0,-7.8).samples.length,0);
 assert.equal(move(p,walker(p,0,-8.5),0,-8.5).blocked,false);
});
test('J6 separated Y volumes, real swept intermediate obstruction even if endpoints clear',()=>{
 const p=make(.41),g=walker(p,-1,0),d=walker(p,-1,0,'deck');
 const low=box('low',-.03,.03,-.08,.08,2.1,3),high=box('high',-.03,.03,-.08,.08,5.1,6);
 assert.equal(move(p,g,1,0,[low]).blocked,true);
 assert.equal(move(p,d,1,0,[low]).blocked,false);
 assert.equal(move(p,g,1,0,[high]).blocked,false);
 assert.equal(move(p,d,1,0,[high]).blocked,true);
 // A diagonal misses both endpoints; thin obstacle is swept rather than sampled only.
 const thin=box('thin',-.001,.001,-.001,.001,2.6,2.61);
 assert.equal(sweepLevelVolumes({x:-1,z:-1},{x:1,z:1},2,2,[thin])?.id,'thin');
 assert.equal(sweepLevelVolumes({x:-1,z:-1},{x:1,z:1},5,5,[thin]),undefined);
 const across=box('both',-.03,.03,-.08,.08,2.1,6);
 assert.ok(move(p,g,1,0,[across]).blocked);assert.ok(move(p,d,1,0,[across]).blocked);
 const touching=box('floor',-2,2,-1,1,1.8,2),ceiling=box('head',-2,2,-1,1,2+J6.bodyHeight,5);
 assert.equal(move(p,g,1,0,[touching,ceiling]).blocked,false);
 const roof=box('head low',-.1,.1,-.1,.1,2+J6.bodyHeight-.01,5);
 assert.ok(move(p,g,1,0,[roof]).blocked);
 const top=box('top portal',-.1,.1,-1.6,-1.4,5.1,5.2);
 const raised=move(p,walker(p,0,-8.5),0,0,[top]);
 assert.ok(raised.blocked);assert.notEqual(raised.walker.surfaceId,'deck');
});


test('J6 true upper seat replaces only two supports, no floating final tread or forged seat',()=>{
 const p=make(),s=p.seat;
 assert.equal(p.feet.filter(f=>f.owner!=='deck').length,8);
 assert.equal(s.dependent,'tread:20');assert.equal(s.support,'deck-slab');
 const tread=p.volumes.find(v=>v.id===s.dependent)!,deck=p.volumes.find(v=>v.id===s.support)!;
 near(tread.bounds.zMax,s.z);near(deck.bounds.zMin,s.z);near(s.xMax-s.xMin,1.6);near(s.yMax-s.yMin,.10);
 assert.ok(s.yMin>=deck.yMin&&s.yMax<=deck.yMax);
 assert.ok(move({...p,seat:{...s,yMin:s.yMin+.01}},walker(p,0,0),0,.1).blocked);
 // Below the third-last tread, headroom is insufficient; removing the high feet must not remove this collision.
 assert.ok(move(p,walker(p,-2.2,-2.3),0,-2.3).blocked);
});

test('J6 upper seat dependency and last access fail closed on hypothetical removal',async()=>{
 const {canRemoveMezzaninePart}=await import('../src/construction-mezzanine.ts');
 const p=make(),outside=walker(p,2.3,0);
 assert.equal(canRemoveMezzaninePart(p,'deck',outside,flat).ok,false);
 assert.equal(canRemoveMezzaninePart(p,p.feet[0].id,outside,flat).ok,false);
 assert.equal(canRemoveMezzaninePart(p,'stair',walker(p,0,0,'deck'),flat).ok,false);
 assert.equal(canRemoveMezzaninePart(p,'stair',walker(p,0,-1.7),flat).ok,false);
 assert.equal(canRemoveMezzaninePart(p,'stair',walker(p,0,-7.7,'tread:1'),flat).ok,false);
 assert.equal(canRemoveMezzaninePart(p,'stair',outside,flat).ok,true);
 assert.equal(canRemoveMezzaninePart(p,'unknown',outside,flat).ok,false);
});

test('J6 first contact order is geometric, true rounded corner, Y and XZ must coincide',()=>{
 const a={x:-1,z:0},b={x:1,z:0},early=box('early',-.1,.1,-.1,.1,2.1,3),late=box('late',.6,.7,-.1,.1,2.1,3);
 const hit=sweepLevelVolumes(a,b,2,2,[late,early])!;
 assert.equal(hit.id,'early');near(hit.t,(1-.1-J6.radius)/2);
 const corner=box('corner',0,.1,0,.1,2.1,3);
 assert.equal(sweepLevelVolumes({x:-.25,z:-.25},{x:-.25,z:-.25},2,2,[corner]),undefined);
 assert.equal(sweepLevelVolumes({x:-.2,z:-.2},{x:-.2,z:-.2},2,2,[corner])?.id,'corner');
 // At the beginning the Y overlaps, but XZ meets late, after vertical separation.
 const distal=box('distal',.7,.9,-.1,.1,1.9,2.05);
 assert.equal(sweepLevelVolumes(a,b,2,5,[distal]),undefined);
});
