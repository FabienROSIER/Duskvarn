// Run from candidate root: node --experimental-strip-types docs/audit-155-1jan/audit-fend-sel.mjs
// Real first fire, harvest and axe from a newborn world; genuine encounters,
// dodge, melee, defeat, respawn, quiet night and recurrence. No injected state.
// The scripted movement is an audit route, not a human playtest.
import * as W from '../../src/world.ts';
import {campSansHache} from '../../tests/cap-camp-fixture.ts';
import {marcher,avancer,bouche,sousRoche,jusqua} from '../../tests/premiere-nuit-fixture.ts';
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

const ST={x:0,z:0},DT=1/60;
function tick(s,d=ST,run=false){W.step(s,DT,d,run);}
function reload(s){const r=W.serialize(s),fresh=W.restore(r);assert.ok(fresh);assert.equal(W.serialize(fresh),r);return fresh;}
const results=[],failures=[];
for(const seed of seeds){let phase='camp';try{
 let s=campSansHache(seed);harvestTo(s,'bois',2);harvestTo(s,'pierre',2);harvestTo(s,'fibre',1);
 assert.ok(W.assemble(s,'axe').ok);harvestTo(s,'bois',6);harvestTo(s,'pierre',3);harvestTo(s,'fibre',3);
 sousRoche(s);jusqua(s,701);marcher(s,bouche(s,8),.42);
 assert.equal(W.warmth(s).fire,false);assert.equal(W.warmth(s).covered,false);
 phase='attente du Fend-Sel';while(!s.enemy&&s.t<713)tick(s);
 assert.ok(s.enemy);assert.equal(s.enemySeen,true);assert.equal(s.enemy.hp,42);
 const spawn={x:s.enemy.x,z:s.enemy.z,t:s.t};
 phase='approche';let moved=0;
 for(let i=0;i<1200&&s.enemy.phase==='traque';i++){
  if(i<300){tick(s);continue;}
  const dx=s.enemy.x-s.player.x,dz=s.enemy.z-s.player.z;const a=Math.atan2(dx,dz);
  const angle=a+(Math.floor((i-300)/150)%3===1?.9:Math.floor((i-300)/150)%3===2?-.9:0);
  tick(s,{x:Math.sin(angle),z:Math.cos(angle)});moved++;
 }
 assert.equal(s.enemy.phase,'alerte',JSON.stringify({enemy:s.enemy,player:s.player,warm:W.warmth(s)}));
 const alerted=reload(s),raw=W.serialize(alerted),hp=alerted.player.hp,heading=alerted.enemy.a,alertTime=alerted.t;
 phase='impact';const hit=reload(alerted);for(let i=0;i<200&&hit.enemy.phase!=='fuite';i++)tick(hit);
 assert.equal(hit.enemy.phase,'fuite');assert.equal(hit.died,0);const damage=hp-hit.player.hp;assert.equal(damage,20);
 phase='esquive';const dodged=reload(alerted);
 for(let i=0;i<220&&dodged.enemy.phase!=='fuite';i++)tick(dodged,i<50?{x:Math.cos(heading),z:-Math.sin(heading)}:ST,i<50);
 assert.equal(dodged.enemy.phase,'fuite');assert.equal(dodged.died,0);
 const evadeDamage=hp-dodged.player.hp;assert.equal(evadeDamage,0);
 assert.equal(W.serialize(alerted),raw);
 // Follow the surviving, real creature using movement only; aim by a real
 // input frame, strike once within native range, and pursue after the cooldown.
 phase='combat';let fought=reload(dodged),hits=0,misses=0;
 for(let i=0;i<1500&&fought.enemy;i++){
  const e=fought.enemy,d=W.dist(e,fought.player),a=Math.atan2(e.x-fought.player.x,e.z-fought.player.z);
  const dir={x:Math.sin(a),z:Math.cos(a)};
  if(d>2.4||Math.cos(a-fought.player.a)<.12){tick(fought,dir);continue;}
  if(fought.fight>0||fought.player.stamina<12){tick(fought);continue;}
  const before=e.hp,fibre=fought.bag.fibre,r=W.attack(fought);
  if(r.ok){hits++;if(!fought.enemy){assert.equal(before,19);assert.equal(fought.bag.fibre,fibre+2);break;}assert.equal(fought.enemy.hp,before-23);fought=reload(fought);}
  else{misses++;tick(fought,dir);}
 }
 assert.equal(fought.enemy,null);assert.equal(fought.died,0);assert.equal(hits,2);
 
 const first={hp:fought.player.hp,t:fought.t};
 phase='mort réelle';let fallen=reload(alerted),bag={...fallen.bag},buildings=JSON.stringify(fallen.buildings),serial=fallen.serial;
 for(let i=0;i<7200&&!fallen.died;i++)tick(fallen);
 assert.equal(fallen.died,1);assert.equal(fallen.player.hp,85);assert.equal(fallen.player.temp,62);assert.equal(fallen.player.stamina,90);
 assert.equal(fallen.axe,true);assert.equal(fallen.enemy,null);assert.equal(fallen.serial,serial);assert.equal(JSON.stringify(fallen.buildings),buildings);
 for(const k of Object.keys(bag))assert.equal(fallen.bag[k],bag[k]-Math.floor(bag[k]*.33));
 const death={t:fallen.t,bagBefore:bag,bagAfter:fallen.bag,position:{x:fallen.player.x,z:fallen.player.z}};fallen=reload(fallen);
 tick(fallen);assert.equal(fallen.enemy,null);
 phase='répit et retour';sousRoche(fought);jusqua(fought,1632);marcher(fought,bouche(fought,8),.42);
 assert.equal(W.warmth(fought).fire,false);jusqua(fought,1640);
 assert.equal(fought.enemy,null);assert.equal(fought.died,0);sousRoche(fought);
 jusqua(fought,2534.5);assert.equal(fought.enemy,null);
 marcher(fought,bouche(fought,8),.42);
 while(!fought.enemy&&fought.t<2547)tick(fought);
 assert.ok(fought.enemy);assert.equal(fought.enemyNight,2);assert.equal(fought.enemy.hp,42);assert.equal(fought.died,0);
 const recurrence={t:fought.t,night:fought.enemyNight};fought=reload(fought);
 sousRoche(fought);assert.ok(W.warmth(fought).fire);jusqua(fought,2700.02);
 assert.equal(fought.enemy,null);assert.equal(fought.enemyNight,2);assert.equal(fought.died,0);fought=reload(fought);
 results.push({seed,spawn,moved,alertTime,damage,evadeDamage,hits,misses,...first,death,recurrence,dawnHp:fought.player.hp});
 
}catch(e){failures.push({seed,phase,error:e.message});console.log(JSON.stringify(failures.at(-1)));}}
console.log(JSON.stringify({results,failures},null,2));

assert.equal(failures.length,0);assert.equal(results.length,seeds.length);
