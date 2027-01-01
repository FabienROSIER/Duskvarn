// Run: node --experimental-strip-types docs/audit-155-1jan/audit-equipment-progression.mjs
// Player starts with no awarded resources or state: real first fire, dawn,
// harvest, craft, place, production, storage, reloading and upgrade.
// The scripted movement is an audit route, not a human playtest.
import * as W from '../../src/world.ts';
import {matinSansHache} from '../../tests/cap-camp-fixture.ts';
import {marcher,avancer,bouche,sousRoche} from '../../tests/premiere-nuit-fixture.ts';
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
import {regrowDelay} from '../../src/resource-gather.ts';
function sample(s,kind,amount,breath){
 const candidates=s.nodes.filter(n=>n.kind===kind&&n.left>=amount&&regrowDelay(n)>0).sort((a,b)=>W.dist(s.player,a)-W.dist(s.player,b));
 for(const n of candidates.slice(0,20)){
  try{marcher(s,n,2.1);}catch{continue;}
  if(W.reach(s)?.id!==n.id)continue;
  if(s.player.stamina<10)avancer(s,3);
  const old=s.player.stamina,before=s.bag[kind],left=n.left;
  assert.ok(W.gather(s).ok);assert.equal(s.bag[kind]-before,amount);assert.equal(left-n.left,amount);assert.equal(old-s.player.stamina,breath);
  return {id:n.id,amount,breath};
 }
 throw Error('Aucun témoin accessible '+kind);
}
const successes=[],failures=[];
function returnCamp(s){for(let i=0;i<4;i++){try{marcher(s,s.spawn,.6);return;}catch(e){if(i===3)throw e;}}}
for(const seed of seeds){let phase='aube';try{
 let s=matinSansHache(seed),reads=0,gestures=0;const start=s.t;
 const reload=()=>{const raw=W.serialize(s),fresh=W.restore(raw);assert.ok(fresh);assert.equal(W.serialize(fresh),raw);assert.equal(fresh.died,0);s=fresh;reads++};
 const pay=id=>{
  const rec=W.recipes.find(r=>r.id===id);assert.ok(rec);
  const quote=W.recipeState(s,rec);assert.equal(quote.why,'',id);
  const before={...s.bag,...W.stock(s)};assert.ok(W.assemble(s,id).ok,id);
  const after={...s.bag,...W.stock(s)};
  for(const [k,v] of Object.entries(rec.cost))assert.equal(after[k],before[k]-v,id+' '+k);
  if(id!=='corde'&&id!=='planche'){
   const raw=W.serialize(s);assert.equal(W.assemble(s,id).ok,false);assert.equal(W.serialize(s),raw);reload();
  }
 };
 phase='hache';gestures+=harvestTo(s,'bois',2)+harvestTo(s,'pierre',2)+harvestTo(s,'fibre',1);pay('axe');
 const axe0=sample(s,'bois',3,7);
 // Entire budget gathered normally, including all six pieces of crafted gear.
 phase='stock';gestures+=harvestTo(s,'bois',28)+harvestTo(s,'pierre',21)+harvestTo(s,'fibre',28);
 phase='construction';returnCamp(s);const bench=placeNear(s,'etabli');
 // Need 4+1+2+1+2+1=11 planks; 10 cords total (bench, edge, axe2, pic, pick2, cape, jacket).
 phase='fabrication';for(let i=0;i<11;i++)pay('planche');for(let i=0;i<10;i++)pay('corde');
 pay('bench2');assert.ok(W.benchPhysicalII(s,s.buildings.find(o=>o.id===bench)));
 pay('lame');phase='tranchant';const axe1=sample(s,'bois',3,6);returnCamp(s);
 phase='axe II';pay('axe2');const axe2=sample(s,'bois',4,5);returnCamp(s);
 phase='pic';pay('pic');const pic1=sample(s,'pierre',3,4);returnCamp(s);
 phase='pic II';pay('pick2');const pic2=sample(s,'pierre',4,3);returnCamp(s);
 phase='cape et veste';pay('cape');const capeRaw=W.serialize(s);pay('jacket2');assert.ok(W.stock(s).cape&&W.stock(s).jacket2);
 assert.ok(W.stock(s).lame&&W.stock(s).axe2&&W.stock(s).pic&&W.stock(s).pick2&&W.stock(s).bench2);
 const upgradeElapsed=s.t-start,gearRaw=W.serialize(s);
 phase='pluie';const wetLoss=raw=>{
  const q=W.restore(raw);assert.ok(q);assert.equal(W.serialize(q),raw);
  sousRoche(q);assert.ok(W.warmth(q).fire);while(!W.isWet(q.t))avancer(q,.25);
  marcher(q,bouche(q,8),.42);assert.equal(W.isWet(q.t),true);assert.deepEqual(W.warmth(q),{covered:false,fire:false});
  assert.ok(q.player.temp>35);const t=q.player.temp,before=W.serialize(q),forecast=W.thermalForecast(q,1/60);
  assert.equal(W.serialize(q),before);W.step(q,1/60,{x:0,z:0});assert.equal(q.player.temp-t,forecast.temperature);
  assert.equal(q.died,0);avancer(q,59/60);assert.equal(q.died,0);
  return {loss:t-q.player.temp,time:q.t,pose:{x:q.player.x,z:q.player.z},hp:q.player.hp};
 };
 const cape=wetLoss(capeRaw),jacket=wetLoss(gearRaw);assert.deepEqual(cape.pose,jacket.pose);assert.equal(cape.time,jacket.time);
 assert.ok(Math.abs(cape.loss-1.55)<1e-8,JSON.stringify(cape));assert.ok(Math.abs(jacket.loss-.93)<1e-8,JSON.stringify(jacket));
 successes.push({seed,gestures,reads,t:upgradeElapsed,hp:s.player.hp,died:s.died,stock:W.stock(s),axe0,axe1,axe2,pic1,pic2,cape,jacket});
}catch(e){failures.push({seed,phase,error:e.message});console.log(JSON.stringify(failures.at(-1)));}}
console.log(JSON.stringify({seeds:seeds.length,successes,failures},null,2));assert.equal(failures.length,0);assert.equal(successes.length,seeds.length);
