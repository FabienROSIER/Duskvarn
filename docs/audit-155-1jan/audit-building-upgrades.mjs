// Run from candidate root: node --experimental-strip-types docs/audit-155-1jan/audit-building-upgrades.mjs
// Player starts with no awarded resources or state: real first fire, dawn,
// harvest, craft, pay, improve, operate, reload, dismantle.
// The scripted movement is an audit route, not a human playtest.
import * as W from '../../src/world.ts';
import {matinSansHache} from '../../tests/cap-camp-fixture.ts';
import {marcher,avancer} from '../../tests/premiere-nuit-fixture.ts';
import assert from 'node:assert/strict';
const seeds=[42,233,317,8,0,1,7,77,118,5,13,34,89,144,377,610];
function harvestTo(s,kind,count){
 let gestures=0;
 while(s.bag[kind]<count){
  const n=s.nodes.filter(n=>n.kind===kind&&n.left>0).sort((a,b)=>W.dist(s.player,a)-W.dist(s.player,b));
  assert.ok(n.length,'aucun dépôt '+kind);let picked=false;
  for(const node of n.slice(0,8)){
   try{marcher(s,node,2.1);}catch{continue;}
   const r=W.reach(s);if(!r||r.kind!==kind)continue;
   if(s.player.stamina<8)avancer(s,3);
   const before=s.bag[kind],remaining=r.left;
   if(W.gather(s).ok&&s.bag[kind]>before){
    assert.equal(s.bag[kind]-before,remaining-r.left);picked=true;gestures++;break;
   }
  }
  if(!picked||gestures>100)throw Error('récolte '+kind+' '+s.bag[kind]+'/'+count);
 }
 return gestures;
}
function placeNear(s,kind){
 for(const radius of [1.8,2.3,2.7,3.15])for(let i=0;i<16;i++){
  const a=i*Math.PI/8,p={x:s.player.x+radius*Math.cos(a),z:s.player.z+radius*Math.sin(a)};
  if(!W.canPlace(s,kind,p,0).ok)continue;
  const before={...s.bag};assert.ok(W.place(s,kind,p,0).ok);
  for(const k of Object.keys(before))assert.equal(s.bag[k],before[k]-W.costs[kind][k]);
  return s.buildings.at(-1).id;
 }
 throw Error('pas de pose '+kind);
}

const successes=[],failures=[];
for(const seed of seeds){let phase='aube';try{
 let s=matinSansHache(seed);const start=s.t;
 let gestures=harvestTo(s,'bois',2)+harvestTo(s,'pierre',2)+harvestTo(s,'fibre',1);
 assert.ok(W.assemble(s,'axe').ok);
 gestures+=harvestTo(s,'bois',25)+harvestTo(s,'pierre',10)+harvestTo(s,'fibre',10)+harvestTo(s,'baies',1);
 marcher(s,s.spawn,.6);const benchId=placeNear(s,'etabli');
 for(let i=0;i<2;i++)assert.ok(W.assemble(s,'planche').ok);
 assert.ok(W.assemble(s,'corde').ok);
 const budget=W.serialize(s);let reads=0;
 const reload=()=>{const r=W.serialize(s),fresh=W.restore(r);assert.ok(fresh);assert.equal(W.serialize(fresh),r);s=fresh;reads++};
 const counts=()=>({...s.bag,planche:W.stock(s).planche,corde:W.stock(s).corde});
 const unchanged=(id,a,expected)=>{const r=W.serialize(s),x=W.manage(s,id,a,expected);assert.equal(x.ok,false,a+': '+x.why);assert.equal(W.serialize(s),r);};
 const cases=[];
 for(const kind of ['mur','fenetre','jardin','scierie']){
  phase=kind+' pose';s=W.restore(budget);assert.ok(s);assert.equal(W.serialize(s),budget);
  const old=counts(),id=placeNear(s,kind),b=()=>s.buildings.find(o=>o.id===id);
  const pose=()=>({id:b().id,x:b().x,z:b().z,a:b().a});const p=pose(),afterPlacement=counts();
  const action=kind==='mur'?'brace':kind==='fenetre'?'upgrade-window':'improve';
  phase=kind+' amélioration';const job=kind==='jardin'?'lin':kind==='scierie'?'sciage':null;
  const duration=job?W.nextProductionDuration(s,b(),job):null;
  const result=W.manage(s,id,action);assert.ok(result.ok,result.why);
  assert.deepEqual(counts(),{...afterPlacement,planche:afterPlacement.planche-2,corde:afterPlacement.corde-1});
  assert.deepEqual(pose(),p);unchanged(id,action);reload();
  assert.deepEqual(pose(),p);
  if(kind==='mur')assert.equal(b().braced,true);
  if(kind==='fenetre'){
   assert.equal(b().windowShutters,'open');assert.ok(W.manage(s,id,'close-window').ok);unchanged(id,'close-window');reload();
   assert.equal(b().windowShutters,'closed');assert.ok(W.manage(s,id,'open-window').ok);unchanged(id,'open-window');
  }
  let net={};
  if(job){
   phase=kind+' production';assert.ok(b().improved);assert.equal(W.nextProductionDuration(s,b(),job),duration/2);
   const before=counts(),recipe=W.jobs.find(j=>j.job===job);
   assert.ok(W.manage(s,id,job).ok);unchanged(id,'improve');unchanged(id,'remove');unchanged(id,'collect');
   assert.equal(W.production(b(),s.t).remaining,duration/2);
   avancer(s,duration/4);reload();assert.ok(Math.abs(W.production(b(),s.t).remaining-duration/4)<.05);unchanged(id,'collect');
   avancer(s,duration/4+.05);assert.equal(W.production(b(),s.t).remaining,0);
   assert.ok(W.manage(s,id,'collect').ok);unchanged(id,'collect');
   net={[recipe.input]:-recipe.cost};net[recipe.output]=(net[recipe.output]??0)+recipe.amount;
   for(const [k,v] of Object.entries(before))assert.equal(counts()[k],v+(net[k]??0),kind+' '+k);
  }
  phase=kind+' démontage';
  assert.deepEqual(W.salvage(s,b()),{materials:W.costs[kind],planche:2,corde:1});
  reload();assert.ok(W.manage(s,id,'remove').ok);assert.equal(b(),undefined);unchanged(id,'remove');reload();
  for(const [k,v] of Object.entries(old))assert.equal(counts()[k],v+(net[k]??0),kind+' refund '+k);
  assert.equal(s.died,0);cases.push({kind,baseDuration:duration,upgradedDuration:duration?duration/2:null,net});
 }
 successes.push({seed,gestures,reads,seconds:s.t-start,cases,died:s.died});
}catch(e){failures.push({seed,phase,error:e.message});console.log(JSON.stringify(failures.at(-1)));}}
console.log(JSON.stringify({seeds:seeds.length,successes,failures},null,2));assert.equal(failures.length,0);assert.equal(successes.length,seeds.length);
