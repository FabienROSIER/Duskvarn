import {test} from 'node:test';
import assert from 'node:assert/strict';
import * as g from '../src/world.ts';
import {arriverAuGoulet} from './cale-contrepoids-fixture.ts';

// Prospective independent controls on the .129 native API. No model/UI claim.
// Candidate geometry is accepted only if a real, paid old wall exhibits the
// expected contrast; the search never inserts a fictitious window or obstacle.
const WINDOW='fenetre' as g.Build;
const idle={x:0,z:0};
const offset=(p:g.P,a:number,d:number)=>({x:p.x+Math.sin(a)*d,z:p.z+Math.cos(a)*d});
const stand=(s:g.State,p:g.P,a=0)=>{Object.assign(s.player,p,{a});g.discover(s);};
const materials=(s:g.State)=>{s.bag={bois:100,pierre:100,fibre:100,baies:0};};
const tick=(s:g.State,seconds:number)=>{for(let i=0;i<Math.round(seconds*60);i++)g.step(s,1/60,idle);};
function buildBench(s:g.State,avoid:g.P){
 if(g.workshopNear(s))return true;
 for(const d of [2.8,3.2])for(let i=0;i<8;i++){
  const p=offset(s.player,i*Math.PI/4,d);
  if(g.dist(p,avoid)<2.2)continue;
  if(g.canPlace(s,'etabli',p,0).ok){assert.ok(g.place(s,'etabli',p,0).ok);return true;}
 }
 return false;
}
function compareAttack(base:g.State,p:g.P,a:number,stance?:{p:g.P,a:number}){
 const open=structuredClone(base),wall=structuredClone(base),window=structuredClone(base);
 assert.ok(g.place(wall,'mur',p,a).ok,'paid old-wall control');
 assert.ok(g.canPlace(window,'porte',p,a).ok,'current door placement oracle');
 const placed=g.place(window,WINDOW,p,a);assert.ok(placed.ok,placed.why);
 if(stance)for(const s of [open,wall,window])stand(s,stance.p,stance.a);
 const beforeOpen={...open.bag},beforeWindow={...window.bag};
 const plain=g.attack(open),blocked=g.attack(wall),through=g.attack(window);
 assert.ok(plain.ok,plain.why);assert.equal(blocked.ok,false);assert.match(blocked.why,/intercepte/);
 assert.deepEqual(through,plain,'window does not inherit a full wall attack shield');
 assert.deepEqual(window.bag,beforeWindow);assert.deepEqual(open.bag,beforeOpen);
 return {open,wall,window};
}

test('fenêtre I : attaque native sur Fend-Sel, fenêtre et terrain libre équivalents, mur plein protecteur',()=>{
 // Same dry native camp/bench coordinate and enemy setup style as
 // construction-window-wall-native.test.ts and combat-audio.test.ts.
 const s=g.newWorld(42);materials(s);s.t=736;s.axe=true;s.enemySeen=true;
 const p={x:s.spawn.x,z:s.spawn.z+2.2};
 assert.ok(g.place(s,'etabli',{x:s.spawn.x,z:s.spawn.z-3},0).ok);
 // Find native bench in reach of the final attacking stance if required.
 stand(s,{x:p.x,z:p.z-1.2},0);assert.ok(buildBench(s,p),'native bench in reach');
 s.enemy={x:p.x,z:p.z+1.55,a:Math.PI,hp:42,phase:'charge',timer:.67,spent:false};
 const {open,wall,window}=compareAttack(s,p,0,{p:{x:p.x,z:p.z-.7},a:0});
 assert.equal(open.enemy?.hp,19);assert.equal(window.enemy?.hp,19);assert.equal(wall.enemy?.hp,42);
 assert.equal(open.enemy?.phase,'fuite');assert.equal(window.enemy?.phase,'fuite');
});

function realAttackLine(base:g.State,target:g.P,headings:number[],radii:number[],centres:number[]){
 // All angles/distances derive from actual target and attack reach. This is a
 // bounded search, not a claim these sites already work. Existing native
 // placement and attack on both controls must pass before choosing the fixture.
 for(const heading of headings)for(const radius of radii)for(const centre of centres){
  if(radius-centre<.6||radius-centre>2.4)continue;
  const trial=structuredClone(base),p=offset(target,heading,centre),a=-heading;
  const stance={p:offset(target,heading,radius),a:heading+Math.PI};
  // Build from a legal distance first, then set the separate attacking stance.
  stand(trial,offset(target,heading,Math.max(radius,centre+1.15)),heading+Math.PI);
  if(!buildBench(trial,p)||!g.canPlace(trial,'porte',p,a).ok)continue;
  const open=structuredClone(trial),wall=structuredClone(trial);
  if(!g.place(wall,'mur',p,a).ok)continue;
  for(const s of [open,wall])stand(s,stance.p,stance.a);
  if(!g.attack(open).ok)continue;
  const blocked=g.attack(wall);
  if(!blocked.ok&&/intercepte/.test(blocked.why))return {trial,p,a,stance};
 }
 return null;
}

test('fenêtre I : attaque de la bête de lisière diurne, terrain libre et fenêtre donnent le même répit',()=>{
 const s=g.newWorld(42);materials(s);s.t=930;s.dawn=true;
 const target=g.activeLisiere(s);assert.ok(target,'native contextual enemy exists');
 const site=realAttackLine(s,target,Array.from({length:16},(_,i)=>i*Math.PI/8),[2.2,2.5,2.7],[1.1,1.3,1.5]);
 assert.ok(site,'fixture à mesurer : native paid old wall intercepts a valid attack, otherwise refine fixture');
 const {open,wall,window}=compareAttack(site.trial,site.p,site.a,site.stance);
 assert.equal(open.lisiere?.rest,60);assert.equal(window.lisiere?.rest,60);assert.equal(wall.lisiere?.rest??0,0);
});

test('fenêtre I : la crête de la Patelle reste réservée et son combat natif reste disponible',()=>{
 const s=arriverAuGoulet();materials(s);s.player.stamina=100;s.fight=0;
 const site=g.worldPatelleSite(s),target=site.origin;
 // Measured unsuccessful legal-edge search: native paid old wall + attack
 // control did not exist in this generated case, even with separate legal
 // building and attack stances. The protected crest is not a place to insert
 // a fake window. Verify instead its actual guard and unchanged native attack.
 const headings=Array.from({length:16},(_,i)=>site.guardHeading+i*Math.PI/8);
 const why='Laisse la crête et son vestige dégagés.';
 let found:{trial:g.State,p:g.P,a:number,stance:{p:g.P,a:number}}|undefined;
 // Reuse measured fixture of construction-window-wall-carnet.test.ts, with
 // existing workshop fixture only (no fake wall inside the protected zone).
 // This models a workshop already nearby; its own placement is not under test.
 stand(s,{x:target.x,z:target.z+3});
 s.buildings.push({id:'pose-'+ ++s.serial,kind:'etabli',x:s.player.x-2.8,z:s.player.z,a:0});
 outer:for(let dx=-3;dx<=3;dx+=.5)for(let dz=-3;dz<=3;dz+=.5)for(const a of [0,Math.PI/4,Math.PI/2]){
  const trial=structuredClone(s),p={x:target.x+dx,z:target.z+dz};
  if(g.canPlace(trial,'porte',p,a).why!==why||g.canPlace(trial,'mur',p,a).why!==why)continue;
  for(const attackHeading of headings){
   const stance={p:offset(target,attackHeading,2.5),a:attackHeading+Math.PI},probe=structuredClone(trial);
   stand(probe,stance.p,stance.a);
   if(g.attack(probe).ok){found={trial,p,a,stance};break outer;}
  }
 }
 assert.ok(found,'native crest rejection and native attack control on generated terrain');
 const {trial,p,a,stance}=found,reference=structuredClone(trial),bytes=g.serialize(trial);
 assert.deepEqual(g.canPlace(trial,WINDOW,p,a),{ok:false,why});
 assert.deepEqual(g.place(trial,WINDOW,p,a),{ok:false,why});assert.equal(g.serialize(trial),bytes);
 for(const item of [trial,reference])stand(item,stance.p,stance.a);
 const before=trial.patelle?.hp??54,referenceHit=g.attack(reference),actualHit=g.attack(trial);
 assert.ok(referenceHit.ok,referenceHit.why);assert.deepEqual(actualHit,referenceHit);
 assert.equal(trial.patelle?.hp,reference.patelle?.hp);assert.ok((trial.patelle?.hp??54)<before);
});

for(const phase of [650,880])test('fenêtre I : bilan thermique réel au Goulet '+(phase===650?'pluie':'nuit sèche')+', sans faux pare-vent',()=>{
 const base=arriverAuGoulet();materials(base);
 base.t=Math.floor(base.t/900)*900+phase;
 assert.equal(g.isWet(base.t),phase===650);assert.equal(g.isNight(base.t),phase===880);
 // Existing native old-wall wind oracle, same bounded region as the
 // prospective carnet test. Exclude active Patelle zone to isolate thermals.
 const centre=base.shoal.lee,origin=g.worldPatelleSite(base).origin;
 let found:{open:g.State,wall:g.State,p:g.P}|undefined;
 outer:for(let x=-5;x<=5;x++)for(let z=-5;z<=5;z++){
  const open=structuredClone(base),p={x:centre.x+x,z:centre.z+z};
  stand(open,{x:p.x,z:p.z+1.9});
  if(g.dist(open.player,origin)<=8||!buildBench(open,p))continue;
  if(g.warmth(open).covered||g.warmth(open).fire||g.shoalWindShelter(open)!==null||!g.canPlace(open,'porte',p,0).ok)continue;
  const wall=structuredClone(open);
  if(g.place(wall,'mur',p,0).ok&&g.shoalWindShelter(wall)==='mur'){found={open,wall,p};break outer;}
 }
 assert.ok(found,'fixture à mesurer : dry legal wall blocks north wind on generated Goulet');
 const {open,wall,p}=found,window=structuredClone(open);
 const paid=g.place(window,WINDOW,p,0);assert.ok(paid.ok,paid.why);
 for(const s of [open,wall,window])Object.assign(s.player,{temp:15,hp:80});
 const objective=g.objective(open),guidance=g.worldCableGuidance(open);
 assert.deepEqual(g.warmth(window),g.warmth(open));assert.equal(g.shoalWindShelter(window),null);
 assert.equal(g.thermalCare(window,.25),g.thermalCare(open,.25));
 for(const s of [open,wall,window])tick(s,5);
 assert.equal(window.player.temp,open.player.temp);assert.equal(window.player.hp,open.player.hp);
 assert.ok(wall.player.temp>open.player.temp,'positive old-wall thermal control');
 assert.ok(wall.player.hp>open.player.hp,'positive old-wall actual health control');
 assert.equal(g.objective(window),objective);assert.deepEqual(g.worldCableGuidance(window),guidance);
});
