// node --experimental-strip-types docs/audit-155-1jan/audit-lisiere.mjs
// True first dawn, native movement and optional encounter. No injected state.
import assert from 'node:assert/strict';
import * as W from '../../src/world.ts';
import {lisiereSite} from '../../src/bete-lisiere.ts';
import {matinSansHache} from '../../tests/cap-camp-fixture.ts';
import {marcher,avancer,bouche,sousRoche} from '../../tests/premiere-nuit-fixture.ts';
const seeds=[42,233,317,8,0,1,7,77,118,5,13,34,89,144,377,610],out=[],fail=[];
const read=s=>{const raw=W.serialize(s),fresh=W.restore(raw);assert.ok(fresh);assert.equal(W.serialize(fresh),raw);return fresh;};
const tick=(s,dir={x:0,z:0},sprint=false)=>W.step(s,1/60,dir,sprint);
for(const seed of seeds){let phase='départ';try{
 const original=matinSansHache(seed),site=lisiereSite(original);
 assert.ok(site);assert.ok(W.activeLisiere(original));assert.equal(original.died,0);
 marcher(original,bouche(original,5),.4);
 phase='approche';let s=original;
 // The fibre site is away from common routes; no automatic player teleport.
 for(let attempt=0;attempt<5;attempt++){
  try{marcher(s,site,2.4);break;}catch(e){if(attempt===4)throw e;if(attempt===0){marcher(s,{x:s.shelter.x+10,z:s.shelter.z+12},1);marcher(s,{x:22,z:-9},1);}}
 }
 assert.ok(W.dist(s.player,site)<=2.4);assert.equal(s.player.hp,100);
 assert.ok(s.lisiere?.warning>0);
 const warning={...s.lisiere},start=read(s),bag={...start.bag};
 phase='repli';let retreat=read(start);
 // A true retreat outside the contact area should avert the attack.
 for(let i=0;i<60;i++){const dx=retreat.player.x-site.x,dz=retreat.player.z-site.z,L=Math.hypot(dx,dz);tick(retreat,{x:dx/L,z:dz/L},true);}
 avancer(retreat,2);assert.equal(retreat.player.hp,100);
 phase='contact';let hit=read(start);
 marcher(hit,site,.8);assert.ok(W.dist(hit.player,site)<=1.55);
 const initial=hit.player.hp;avancer(hit,1.5);assert.equal(hit.player.hp,initial-12);assert.ok(hit.lisiere.rest>0&&hit.lisiere.rest<=10);
 avancer(hit,2);assert.equal(hit.player.hp,initial-12);
 phase='défense';const a=Math.atan2(site.x-hit.player.x,site.z-hit.player.z);
 tick(hit,{x:Math.sin(a),z:Math.cos(a)});
 const r=W.attack(hit);assert.ok(r.ok,r.why);assert.equal(hit.lisiere.rest,60);assert.deepEqual(hit.bag,bag);
 const refused=W.attack(hit);assert.equal(refused.ok,false);avancer(hit,2);assert.equal(hit.player.hp,initial-12);
 const reading=read(hit);assert.equal(reading.lisiere,undefined);assert.equal(reading.player.hp,hit.player.hp);
 // Reload restores only persistent state; a fresh warning is necessary.
 avancer(reading,.4);assert.equal(reading.player.hp,hit.player.hp);assert.ok(reading.lisiere?.warning>0);
 assert.equal(reading.died,0);assert.deepEqual(reading.bag,bag);
 out.push({seed,site:{x:site.x,z:site.z},warning:warning.warning,retreatHp:retreat.player.hp,hitHp:hit.player.hp,rest:hit.lisiere.rest,reloadWarning:reading.lisiere.warning});
}catch(e){fail.push({seed,phase,error:e.message});console.log(JSON.stringify(fail.at(-1)));}}
console.log(JSON.stringify({out,fail},null,2));assert.equal(fail.length,0);assert.equal(out.length,seeds.length);
