import {test} from 'node:test';
import assert from 'node:assert/strict';
import {planFoundationStack,validateFoundationStack,foundationLengths,FND,type FoundationRequest,type FoundationStack} from '../src/construction-foundation-stack.ts';
import {worldPoint,type Terrain,type Volume} from '../src/construction-mezzanine.ts';
const flat:Terrain=()=>({y:2,dry:true});
const near=(a:number,b:number)=>assert.ok(Math.abs(a-b)<1e-8,`${a} != ${b}`);
const req:FoundationRequest={id:'foot:1',owner:'deck',pose:{x:4,z:3,a:.71},x:1.5,z:1.2,socketY:4.97,family:'P28'};
function make(r=req,g=flat):FoundationStack{const p=planFoundationStack(r,g);assert.ok(p.ok,p.why);return p.stack;}
test('foundation B 64 exact discrete lengths 0.10…3.25, unique binary components, true sockets/contacts',()=>{
 const list=foundationLengths();assert.equal(list.length,64);
 for(let i=0;i<64;i++){near(list[i].length,.10+i*.05);assert.ok(list[i].segments.length<=6);assert.equal(new Set(list[i].segments).size,list[i].segments.length);near(.10+list[i].segments.reduce((a,b)=>a+b,0),list[i].length);}
 for(const family of ['P18','P28'] as const){
  const r={...req,family},s=make(r);
  assert.ok(validateFoundationStack(s,r,flat));near(s.length,3.05);near(s.embedMin,.08);near(s.embedMax,.08);
  assert.equal(s.parts[0].kind,'base');assert.equal(s.parts.at(-1)!.kind,'head');assert.equal(s.parts[0].bottomSocket,'terrain-anchor');assert.equal(s.parts.at(-1)!.topSocket,'bearing:'+family);
  near(s.parts[0].yMin,s.tipY);near(s.parts.at(-1)!.yMax,r.socketY);
  for(let i=0;i<s.parts.length;i++){
   const v=s.parts[i];assert.equal(v.family,family);assert.deepEqual(v.bounds,s.bounds);near(v.yMax-v.yMin,v.length);
   if(i){near(s.parts[i-1].yMax,v.yMin);assert.equal(s.parts[i-1].topSocket,v.bottomSocket);}
  }
  near(s.bounds.xMax-s.bounds.xMin,family==='P18'?.18:.28);
  assert.equal(new Set(s.parts.map(v=>v.id)).size,s.parts.length);
  assert.ok(Object.isFrozen(s));assert.ok(Object.isFrozen(s.parts[0]));
 }
});
test('foundation B actual pad samples on rotated terrain, admissible length interval exact and chosen deterministically',()=>{
 const r={...req,pose:{x:0,z:0,a:Math.PI/2},x:0,z:0,socketY:3.20,family:'P18'} as const;
 const g:Terrain=(x,z)=>({y:2+.10*x,dry:true});const s=make(r,g);
 near(s.groundMin,1.991);near(s.groundMax,2.009);
 near(s.minLength,r.socketY-s.groundMin+.02);near(s.maxLength,r.socketY-s.groundMax+.09);near(s.length,1.25);
 near(s.embedMin,s.groundMin-s.tipY);near(s.embedMax,s.groundMax-s.tipY);
 assert.ok(s.embedMin>=.02-1e-8&&s.embedMax<=.09+1e-8);
 assert.deepEqual(make(r,g),s);
 const shallow=make({...req,socketY:2.05,family:'P18'});near(shallow.length,.10);assert.equal(shallow.parts.length,2);
 const tall=make({...req,socketY:5.20});near(tall.length,3.25);assert.equal(tall.parts.length,8);
});
test('foundation B refuses dry/pad relief/length lattice bounds/terrain penetration and true solid overlap',()=>{
 const r={...req,pose:{x:0,z:0,a:0},x:0,z:0,socketY:3.2,family:'P28'} as const;
 const reject=(g:Terrain,why:string)=>{const p=planFoundationStack(r,g);assert.equal(p.ok,false);assert.equal(p.why,why);};
 reject(()=>({y:2,dry:false}),'pad sec');
 reject(()=>({y:NaN,dry:true}),'pad sec');
 reject((x,z)=>({y:2+x*.4,dry:true}),'intervalle vide');
 reject((x,z)=>({y:2+x*.22,dry:true}),'longueur indisponible');
 reject(()=>({y:3.2,dry:true}),'terrain/socket');
 assert.equal(planFoundationStack({...r,socketY:2.005},flat).ok,false);
 assert.equal(planFoundationStack({...r,socketY:5.30},flat).ok,false);
 assert.equal(planFoundationStack({...r,family:'P99'} as FoundationRequest,flat).ok,false);
 const o:Volume={id:'cross',bounds:{xMin:-.05,xMax:.05,zMin:-.05,zMax:.05},yMin:2.1,yMax:2.2};
 assert.equal(planFoundationStack(r,flat,[o]).ok,false);
 const touching={...o,yMin:r.socketY,yMax:r.socketY+.1};assert.equal(planFoundationStack(r,flat,[touching]).ok,true);
 assert.equal(planFoundationStack({...r,socketY:NaN},flat).ok,false);
});
test('foundation B forged length, missing/duplicate/reversed modules, incompatible socket, displaced requests refuse',()=>{
 const s=make();assert.equal(validateFoundationStack({...s,length:s.length+.05},req,flat),false);
 assert.equal(validateFoundationStack({...s,parts:s.parts.slice(1)},req,flat),false);
 assert.equal(validateFoundationStack({...s,parts:[s.parts[0],...s.parts]},req,flat),false);
 assert.equal(validateFoundationStack({...s,parts:[...s.parts].reverse()},req,flat),false);
 assert.equal(validateFoundationStack({...s,parts:[{...s.parts[0],topSocket:'P18'},...s.parts.slice(1)]},req,flat),false);
 assert.equal(validateFoundationStack(s,{...req,x:req.x+.01},flat),false);
 assert.equal(validateFoundationStack(s,req,()=>({y:2.04,dry:true})),false);
 assert.ok(validateFoundationStack(s,req,flat));
});


test('foundation B forged scale or parent support cannot be admitted as a request',()=>{
 for(const bad of [{...req,scale:1.2},{...req,parent:'another-foot'},{...req,pose:{...req.pose,scale:1.2}}]){
  assert.equal(planFoundationStack(bad as FoundationRequest,flat).ok,false);
 }
});
