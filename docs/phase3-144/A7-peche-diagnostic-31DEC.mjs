import assert from 'node:assert/strict';
import {pathToFileURL} from 'node:url';
import {resolve} from 'node:path';
const repo=resolve(process.argv[2]??process.cwd());
const from=(path)=>import(pathToFileURL(resolve(repo,path)).href);
const w=await from('src/world.ts');
const {matinSansHache}=await from('tests/cap-camp-fixture.ts');
const {avancer,bouche,marcher}=await from('tests/premiere-nuit-fixture.ts');
const still={x:0,z:0};
const ok=r=>{assert(r!=='voile'&&r.ok,JSON.stringify(r));return r.why;};
const snap=s=>({t:s.t,x:s.player.x,z:s.player.z,hp:s.player.hp,stamina:s.player.stamina,temp:s.player.temp,meal:s.meal,bag:{...s.bag},caught:s.carrelet?.caught??false,died:s.died,fire:w.warmth(s).fire,phase:w.worldCarreletStatus(s)?.phase??null});
const clone=s=>{const raw=w.serialize(s),c=w.restore(raw);assert(c);assert.equal(w.serialize(c),raw);return c;};
function gatherNode(s,id,count){
 const n=s.nodes.find(n=>n.id===id);assert(n);marcher(s,n,2.1);
 for(let i=0;i<count;i++){assert.equal(w.reach(s)?.id,id);ok(w.gather(s));avancer(s,.1);}
}
function arrive(s){
 for(let i=0;i<4600;i++){
  const v=w.voyageStatus(s),b=w.boatPose(s);
  if(v.action==='dock'){ok(w.act(s));return;}
  const angle=Math.atan2(v.target.x-b.x,v.target.z-b.z)-b.heading;
  const turn=Math.atan2(Math.sin(angle),Math.cos(angle)),gap=w.dist(b,v.target);
  w.step(s,1/60,still,false,{steer:Math.max(-1,Math.min(1,turn*2.9)),throttle:
      Math.abs(turn)>.58||v.action==='slow'||v.targetKind==='mouillage'&&gap<1.6?0:gap<6?.42:1});
 }
 assert.fail('Cale inaccessible');
}
function prey(s){
 const events=[];ok(w.useCarrelet(s,'lower-net'));
 // Native phase, not arbitrary progress writes: observe actual bank and lift.
 for(let i=0;i<480;i++){
  const phase=w.worldCarreletStatus(s).net.school;
  if(events.at(-1)?.phase!==phase)events.push({phase,t:s.t});
  if(phase==='sur-filet'){
    // A modest human-reaction surrogate: take another 0.30s, still clearly within this phase.
    avancer(s,.3);const event=ok(w.useCarrelet(s,'raise-net'));
    assert(s.carrelet.caught);return {events,elapsed:s.t-events[0].t,event};
  }
  w.step(s,1/60,still);
 }
 throw Error('banc inatteignable');
}
function findFire(s,lever){
 const candidates=[];
 for(let dx=-5;dx<=5;dx+=.5)for(let dz=-5;dz<=5;dz+=.5){
  const pos={x:lever.x+dx,z:lever.z+dz};
  const d=w.dist(pos,lever);
  if(d<2.1||d>4.5||w.dist(pos,s.player)>=5.1)continue;
  if(w.canPlace(s,'feu',pos,0).ok)candidates.push({pos,d});
 }
 return candidates.sort((a,b)=>a.d-b.d||a.pos.x-b.pos.x||a.pos.z-b.pos.z)[0]?.pos;
}
function scenario(seed){
 let s=matinSansHache(seed);
 const tDawn=s.t;
 // Real approach, gather and payment; no initial stock, pose or vital setters.
 marcher(s,bouche(s),.52);marcher(s,{x:s.shelter.x+10,z:s.shelter.z+12},1);
 const preparation=[];for(const [id,count] of [['start-1',4],['start-4',3],['start-5',2],['start-7',3]]){const t=s.t;gatherNode(s,id,count);preparation.push({id,count,elapsed:s.t-t,bag:{...s.bag}});}
 const packed=snap(s);
 marcher(s,{x:22,z:-9},1);marcher(s,s.chart.docks.home.land,1.3);
 assert.equal(w.footInteraction(s).kind,'boat');ok(w.choosePassage(s,'chenal'));ok(w.act(s));arrive(s);assert.equal(s.region,'shoal');
 const landed=snap(s),q=w.worldCarreletStatus(s).site;
 marcher(s,s.shoal.lee,.7);marcher(s,q.block,1.05);assert.equal(w.footInteraction(s).kind,'carrelet');ok(w.act(s));
 const carried=snap(s);
 marcher(s,s.shoal.lee,.72);marcher(s,s.chart.docks.shoal.land,.4);
 ok(w.useCarrelet(s,'set-down'));ok(w.useCarrelet(s,'lift'));
 marcher(s,q.lever,1);ok(w.useCarrelet(s,'install'));assert.equal(w.worldCarreletStatus(s).phase,'mounted');
 const mounted=snap(s),phase1=prey(s),first=snap(s);
 const noFire={preview:w.carreletFishPreview(s),result:w.eatCarreletFish(s)};assert(!noFire.result.ok);assert(s.carrelet.caught);
 assert(!w.useCarrelet(s,'lower-net').ok);
 const unheatedBerry=clone(s),unheatedBefore=snap(unheatedBerry);ok(w.eat(unheatedBerry));const unheatedAfter=snap(unheatedBerry);assert(unheatedAfter.caught&&!unheatedAfter.fire);
 const firePos=findFire(s,q.lever);assert(firePos,'fire spot');
 const bagBefore={...s.bag};ok(w.place(s,'feu',firePos,0));
 const camp=snap(s);assert(camp.fire);assert.equal(camp.bag.bois,bagBefore.bois-3);assert.equal(camp.bag.pierre,bagBefore.pierre-3);
 // Branch equally qualified actual paid camp. Preserve exact serialized snapshot.
 const alternative=clone(s),firstMealPreview=w.carreletFishPreview(s);
 ok(w.eatCarreletFish(s));const firstMeal=snap(s);
 assert.equal(s.meal,55);assert(!s.carrelet.caught);
 const phase2=prey(s),second=snap(s),secondMealPreview=w.carreletFishPreview(s);
 const held=clone(s);assert(held.carrelet.caught);assert(!w.useCarrelet(held,'lower-net').ok);
 // Immediate use vs reserve, no invented missing vital.
 const eatSecond=clone(s),beforeSecond={...eatSecond.bag};
 ok(w.eatCarreletFish(eatSecond));assert.deepEqual(eatSecond.bag,beforeSecond);
 const immediate=snap(eatSecond);
 // Real sprint from camp to lee and back; stand close enough for genuine hearth; first and second alternatives share same state.
 const originalBeforeTrial=clone(s);
 function effort(state){
  // Sprint toward safe shore dock and back under native movement, record actual endurance.
  const sprintTo=(goal,range=1)=>{for(let i=0;i<480;i++){if(w.dist(state.player,goal)<=range)return;const a=Math.atan2(goal.x-state.player.x,goal.z-state.player.z);w.step(state,1/30,{x:Math.sin(a),z:Math.cos(a)},true);}assert.fail('sprint obstacle');};
  sprintTo(state.chart.docks.shoal.land,1.1);sprintTo(q.lever,1.0);assert(w.warmth(state).fire);assert.equal(state.died,0);
 }
 // All effort branches start with second catch retained and equal paid camp, same location and clock.
 const branches={};
 for(let action of ['poisson','baie','foyer','infusion','pansement']){
  const a=clone(originalBeforeTrial);effort(a);const before=snap(a),preview=w.carreletFishPreview(a);
  let result;const t=a.t;
  if(action==='poisson')result=w.eatCarreletFish(a);
  else if(action==='baie')result=w.eat(a);
  else if(action==='foyer'){const target=Math.min(100,before.stamina+22);while(a.player.stamina+1e-8<target)w.step(a,1/60,still);result={ok:true,why:'Attente au foyer jusqu’au même souffle que le poisson'};}
  else result=w.assemble(a,action==='infusion'?'soup':'bandage');
  branches[action]={before,preview,result,after:snap(a),elapsed:a.t-t};
  assert.equal(a.died,0);
 }
 // Alternative first berry: same paid camp before the first fish braised; preserves catch, consumes real berry.
 const berry1=ok(w.eat(alternative));const firstBerry=snap(alternative);assert(firstBerry.caught);
 const reserve=clone(originalBeforeTrial);const clockAtReserve=reserve.t;avancer(reserve,56);assert(reserve.carrelet.caught);assert.equal(reserve.meal,0);
 const reservePreview=w.carreletFishPreview(reserve);ok(w.eatCarreletFish(reserve));
 // Controlled real injury: deliberately stay in the native territorial attack,
 // then retreat along the already negotiated shore track. This is a stress case,
 // NOT a claim players spontaneously seek injury or fight.
 const injured=clone(originalBeforeTrial),guard=w.worldPatelleSite(injured),impactBefore=injured.patelleImpact??0;
 marcher(injured,injured.chart.docks.shoal.land,1.15);marcher(injured,injured.shoal.lee,.7);
 const front={x:guard.origin.x+Math.sin(guard.guardHeading)*2.65,z:guard.origin.z+Math.cos(guard.guardHeading)*2.65};
 marcher(injured,front,.4);
 let steps=0;while((injured.patelleImpact??0)===impactBefore&&steps++<180)w.step(injured,1/60,still);
 assert((injured.patelleImpact??0)>impactBefore,'real territorial injury');
 const hit=snap(injured);
 marcher(injured,injured.shoal.lee,.72);marcher(injured,injured.chart.docks.shoal.land,.4);marcher(injured,q.lever,1);
 assert(w.warmth(injured).fire&&injured.player.hp<100&&injured.died===0);
 const injuryComparisons={};
 for(const action of ['poisson','baie','pansement','foyer','infusion']){
  const a=clone(injured),before=snap(a),preview=w.carreletFishPreview(a);let result;
  if(action==='poisson')result=w.eatCarreletFish(a);
  else if(action==='baie')result=w.eat(a);
  else if(action==='pansement')result=w.assemble(a,'bandage');
  else if(action==='infusion')result=w.assemble(a,'soup');
  else{while(a.player.hp<Math.min(before.hp+22,100))w.step(a,1/60,still);result={ok:true,why:'Attente au foyer jusqu’au même PV que le poisson'};}
  injuryComparisons[action]={before,preview,result,after:snap(a),elapsed:a.t-before.t};
  assert.equal(a.died,0);
 }
 const result={seed,tDawn,preparation,packed,landed,carried,mounted,phase1,first,noFire,unheatedBerry:{before:unheatedBefore,after:unheatedAfter},firePos,camp,firstMealPreview,firstMeal,phase2,second,secondMealPreview,immediate,firstBerry,berry1,reserve:{elapsed:reserve.t-clockAtReserve,preview:reservePreview,after:snap(reserve)},branches,injury:{hit,returned:snap(injured),comparisons:injuryComparisons},shoalBerryNodes:s.shoal.nodes.filter(n=>n.kind==='baies').length,untouchedBasalt:s.shoal.reserve.left,axe:s.axe,stele:s.visits.ruins};
 assert.equal(s.died,0);assert(!s.axe&&!s.visits.ruins);assert.equal(result.untouchedBasalt,4);
 return result;
}
const results=[42,233].map(scenario);
console.log(JSON.stringify({version:'0.1.151',method:'matinSansHache -> true gathered stock -> real chenal Goulet -> carry block -> place fire and two net/meal cycles -> cloned equal effort comparisons',results},null,2));
