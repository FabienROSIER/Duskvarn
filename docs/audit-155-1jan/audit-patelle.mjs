// node --experimental-strip-types docs/audit-155-1jan/audit-patelle.mjs
// Each scenario begins with genuine paid first night, axe and actual crossing.
import assert from 'node:assert/strict';
import * as W from '../../src/world.ts';
import {matinSansHache} from '../../tests/cap-camp-fixture.ts';
import {marcher,avancer} from '../../tests/premiere-nuit-fixture.ts';
import {clochesSession} from '../../src/cloches-session.ts';
import {sailFoursToGoulet} from '../../tests/fours-fixture.ts';
import {shoalLandmarks} from '../../src/shoal.ts';
const seeds=[42,233,317,8,0,1,7,77,118,5,13,34,89,144,377,610],out=[],fail=[];
const offset=(p,a,d)=>({x:p.x+d*Math.sin(a),z:p.z+d*Math.cos(a)});
const tick=(s,dir={x:0,z:0},run=false)=>W.step(s,1/60,dir,run);
function take(s,id,n){const p=s.nodes.find(v=>v.id===id);marcher(s,p,id==='start-6'?.65:2.1);for(let i=0;i<n;i++){assert.equal(W.reach(s)?.id,id);assert.ok(W.gather(s).ok);avancer(s,.1);}}
function read(s){const raw=W.serialize(s),fresh=W.restore(raw);assert.ok(fresh);assert.equal(W.serialize(fresh),raw);return fresh;}
for(const seed of seeds){let phase='départ';try{
 const initial=matinSansHache(seed);
 take(initial,'start-1',4);take(initial,'start-0',1);take(initial,'start-4',2);take(initial,'start-6',2);assert.ok(W.assemble(initial,'axe').ok);assert.ok(initial.bag.bois>=3&&initial.bag.fibre>=1);
 sailFoursToGoulet(clochesSession(initial));assert.equal(initial.region,'shoal');assert.equal(initial.died,0);
 const start=read(initial),site=W.worldPatelleSite(start),origin=site.origin,a=site.guardHeading;
 const bag={...start.bag},reserve=start.shoal.reserve.left;
 phase='approche frontale';let front=read(start);marcher(front,front.shoal.lee,.4);marcher(front,offset(origin,a,2.4),.15);
 assert.ok(W.dist(front.player,origin)<2.6);assert.equal(front.patelle?.phase,'redressement');
 assert.equal(front.player.hp,100);
 // Save always restarts the warning; it must not deliver an unannounced hit.
 phase='impact après reprise';front=read(front);assert.equal(front.patelle?.phase??'calme','calme');
 avancer(front,.4);assert.equal(front.player.hp,100);assert.equal(front.patelle?.phase,'redressement');assert.match(front.condition,/se redresse/);
 const armed=front,impact=read(armed);avancer(impact,1.3);assert.equal(impact.player.hp,86);assert.equal(impact.patelle?.phase,'souffle');avancer(impact,.7);assert.equal(impact.player.hp,86);
 phase='esquive';const evaded=read(armed);tick(evaded);assert.equal(evaded.patelle?.phase,'redressement');
 const heading=evaded.patelle.heading;
 for(let i=0;i<55;i++)tick(evaded,{x:Math.cos(heading),z:-Math.sin(heading)},true);
 avancer(evaded,1);assert.equal(evaded.player.hp,100);assert.equal(evaded.died,0);
 // Back of the ridge route: follow actual terrain along the west/southern slope.
 phase='contournement';let quiet=read(start);const ridge=shoalLandmarks(seed).ridge,center=quiet.chart.centers.shoal,localX=origin.x-center.x;
 const mark=(dx,dz)=>{const x=localX+dx;return {x:x+center.x,z:ridge.z+Math.tan(ridge.bearing)*(x-ridge.x)+dz+center.z};};
 for(const goal of [quiet.shoal.lee,mark(-3.1,0),mark(-2,-1.75),mark(.7,-1.75),mark(2.6,-1.2),site.relic])marcher(quiet,goal,.24);
 assert.equal(quiet.player.hp,100);assert.equal(quiet.died,0);assert.equal(W.footInteraction(quiet).kind,'vestige');
 const r=W.act(quiet);assert.ok(typeof r!=='string'&&r.ok);assert.match(r.why,/Pare-vent/);assert.equal(quiet.shoalWindKnown,true);assert.equal(quiet.patelle?.hp??54,54);quiet=read(quiet);
 assert.equal(quiet.shoalWindKnown,true);assert.deepEqual(quiet.bag,bag);assert.equal(quiet.shoal.reserve.left,reserve);
 const once=W.serialize(quiet);assert.equal(W.act(quiet).ok,false);assert.equal(W.serialize(quiet),once);
 // The clue names an actual windbreak. Bring the required wood and fibre
 // voluntarily from Rivage, build the wall outside the natural lee, compare
 // real thermal ticks from the exact same pre-placement player state.
 phase='pare-vent payé';let sheltered=read(quiet);
 for(const q of [mark(2.6,-1.2),mark(.7,-1.75),mark(-2,-1.75),mark(-3.1,0),sheltered.shoal.lee])marcher(sheltered,q,.24);
 while(!W.isWet(sheltered.t))W.step(sheltered,.25,{x:0,z:0});
 assert.equal(sheltered.player.hp,100);
 let proof;
 for(const dx of [10,8,7,-8,-10])for(const dz of [0,2,-2,4,-4]){
  if(proof)continue;const trial=read(sheltered),p={x:trial.shoal.plateau.x+dx,z:trial.shoal.plateau.z+dz};
  try{marcher(trial,p,.12);}catch{continue;}
  if(W.shoalWindShelter(trial)||W.warmth(trial).covered||W.warmth(trial).fire)continue;
  const wall={x:trial.player.x,z:trial.player.z-1.6};
  if(!W.canPlace(trial,'mur',wall,0).ok)continue;
  const before=read(trial),funds={...trial.bag},r=W.place(trial,'mur',wall,0);assert.ok(r.ok,r.why);
  if(W.shoalWindShelter(trial)!=='mur')continue;
  assert.deepEqual(trial.bag,{...funds,bois:funds.bois-3,fibre:funds.fibre-1});
  assert.equal(trial.t,before.t);assert.deepEqual(trial.player,before.player);assert.deepEqual(W.warmth(trial),{covered:false,fire:false});
  const after=read(trial),t=before.player.temp;avancer(before,1);avancer(after,1);
  assert.ok(Math.abs((t-before.player.temp)-3.6)<1e-8);assert.ok(Math.abs((t-after.player.temp)-.68)<1e-8);
  assert.equal(after.player.hp,100);assert.equal(before.player.hp,100);proof={pose:wall,unprotected:t-before.player.temp,windbreak:t-after.player.temp};
 }
 assert.ok(proof,'aucun vrai emplacement de brise-vent accessible');
 // Three genuine axe hits from sheltered flank. Face by native movement,
 // never by a coordinate or angle assignment.
 phase='combat';let fought=read(start);marcher(fought,fought.shoal.lee,.4);
 for(const q of [mark(-3.1,0),mark(-2,-1.75)])marcher(fought,q,.24);
 let hits=0,misses=0;
 for(let i=0;i<900&&fought.patelle?.phase!=='vaincue';i++){
  const d=W.dist(fought.player,origin),angle=Math.atan2(origin.x-fought.player.x,origin.z-fought.player.z),dir={x:Math.sin(angle),z:Math.cos(angle)};
  if(d>2.5||Math.cos(angle-fought.player.a)<.12){tick(fought,dir);continue;}
  if(fought.fight>0||fought.player.stamina<12){tick(fought);continue;}
  const old=fought.patelle?.hp??54;
  const r=W.attack(fought);if(!r.ok){misses++;tick(fought,dir);continue;}
  hits++;assert.equal(fought.patelle.hp,Math.max(0,old-23));fought=read(fought);
 }
 assert.equal(fought.patelle?.phase,'vaincue');assert.equal(hits,3);assert.deepEqual(fought.bag,bag);assert.equal(fought.shoal.reserve.left,reserve);
 assert.equal(fought.died,0);assert.equal(fought.player.hp,100);const defeated=W.serialize(fought);assert.equal(W.attack(fought).ok,false);assert.equal(W.serialize(fought),defeated);
 out.push({seed,arrival:start.t,hitHp:impact.player.hp,dodgeHp:evaded.player.hp,quietHp:quiet.player.hp,combatHp:fought.player.hp,hits,misses,learned:quiet.shoalWindKnown,windbreak:proof});
}catch(e){fail.push({seed,phase,error:e.message});console.log(JSON.stringify(fail.at(-1)));}}
console.log(JSON.stringify({out,fail},null,2));assert.equal(fail.length,0);assert.equal(out.length,seeds.length);
