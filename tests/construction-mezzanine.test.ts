import {test} from 'node:test';
import assert from 'node:assert/strict';
import {J6,planMezzanine,validateMezzanine,surfaceHeight,worldPoint,type Terrain,type Plan} from '../src/construction-mezzanine.ts';
const flat:Terrain=()=>({y:2,dry:true});
const approx=(a:number,b:number)=>assert.ok(Math.abs(a-b)<1e-8,`${a} != ${b}`);
function make(a=0,terrain=flat):Plan {
 const r=planMezzanine({x:4,z:-3,a},terrain);
 assert.ok(r.ok,r.why);return r.plan;
}
test('J6 straight exact 3m deck, independent sockets, 20 horizontal treads and oriented portal chain',()=>{
 for(const a of [0,Math.PI/4,-Math.PI/4,Math.PI/2,Math.PI]){
  const p=make(a);
  approx(p.top,5);approx(p.datum,2);
  assert.equal(p.feet.filter(f=>f.owner==='deck').length,4);
  for(const f of p.feet.filter(f=>f.owner==='deck')){
   approx(Math.abs(f.x),1.2);approx(Math.abs(f.z),1.2);
   approx(f.socketY,4.82);approx(f.tipY,1.94);approx(f.embedMin,.06);approx(f.embedMax,.06);
  }
  const steps=p.surfaces.filter(s=>s.id.startsWith('tread:'));
  assert.equal(steps.length,20);
  for(let i=0;i<20;i++){
   const s=steps[i];assert.equal(s.id,'tread:'+(i+1));approx(s.y,2+.15*(i+1));
   approx(s.bounds.zMax-s.bounds.zMin,.32);approx(s.bounds.xMax-s.bounds.xMin,1.4);
   assert.equal(p.portals[i].from,i===0?'ground':'tread:'+i);
   assert.equal(p.portals[i].to,s.id);
   approx(p.portals[i].z,s.bounds.zMin);assert.equal(p.portals[i].direction,1);
  }
  const end=p.portals[20]; assert.equal(end.from,'tread:20');assert.equal(end.to,'deck');approx(end.z,-1.5);
  const deck=p.surfaces.find(s=>s.id==='deck')!;
  approx(deck.bounds.xMax-deck.bounds.xMin,3);approx(deck.bounds.zMax-deck.bounds.zMin,3);
  approx(p.top-J6.deckThickness-p.datum,2.82);
  assert.ok(p.volumes.some(v=>v.id==='deck-slab'&&v.yMin===p.top-J6.deckThickness));
  assert.ok(p.volumes.filter(v=>v.id.startsWith('stair-rail:')).length>=40);
  assert.ok(validateMezzanine(p,flat));
 }
});
test('J6 explicit two surface identities at same XZ, tread horizontal, no false aliases',()=>{
 const p=make(.71);
 const c=worldPoint(p.pose,0,0);
 assert.equal(surfaceHeight(p,{...c,surfaceId:'ground'},flat),2);
 assert.equal(surfaceHeight(p,{...c,surfaceId:'deck'},flat),5);
 assert.equal(surfaceHeight(p,{...c,surfaceId:'tread:20'},flat),undefined);
 for(const z of [-7.86,-7.65])assert.equal(surfaceHeight(p,{...worldPoint(p.pose,0,z),surfaceId:'tread:1'},flat),2.15);
 assert.equal(surfaceHeight(p,{...worldPoint(p.pose,0,-8),surfaceId:'deck'},flat),undefined);
});
test('J6 dry terrain, four genuine pad contacts, no raised terrain or protection in approach',()=>{
 const pose={x:0,z:0,a:0};
 const bad=(fn:Terrain)=>assert.equal(planMezzanine(pose,fn).ok,false);
 bad(()=>({y:2,dry:false}));bad(()=>({y:NaN,dry:true}));
 bad((x,z)=>({y:x>1.1&&z>1.1?2.1:2,dry:true}));
 bad((x,z)=>({y:Math.abs(x)<.2&&Math.abs(z)<.2?2.06:2,dry:true}));
 bad((x,z)=>({y:z<-7.95&&z>-8.2?2.3:2,dry:true}));
 bad((x,z)=>({y:z<-7.2&&z>-7.5?2.5:2,dry:true}));
 assert.equal(planMezzanine(pose,flat,[{id:'obstacle',bounds:{xMin:1.1,xMax:1.3,zMin:1.1,zMax:1.3},yMin:2,yMax:3}]).ok,false);
 for(const a of [NaN,Infinity])assert.equal(planMezzanine({...pose,a},flat).ok,false);
});
test('J6 recompute rejects forged missing/moved feet, surface height/portals/volumes/pose; deterministic',()=>{
 const p=make();assert.deepEqual(make(),p);
 assert.equal(validateMezzanine({...p,top:p.top+.01},flat),false);
 assert.equal(validateMezzanine({...p,feet:p.feet.slice(1)},flat),false);
 assert.equal(validateMezzanine({...p,feet:[{...p.feet[0],x:1.1},...p.feet.slice(1)]},flat),false);
 assert.equal(validateMezzanine({...p,surfaces:p.surfaces.slice(1)},flat),false);
 assert.equal(validateMezzanine({...p,portals:p.portals.slice(1)},flat),false);
 assert.equal(validateMezzanine({...p,volumes:p.volumes.slice(1)},flat),false);
 assert.equal(validateMezzanine({...p,pose:{...p.pose,a:NaN}},flat),false);
 assert.ok(Object.isFrozen(p));assert.ok(Object.isFrozen(p.feet[0]));
});

