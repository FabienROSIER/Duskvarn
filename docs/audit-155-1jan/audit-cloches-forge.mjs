// Audit reproductible : les deux décisions de la première visite, puis vraie
// traversée de ravitaillement et reprise de toute la réserve de fer.
// node --experimental-strip-types docs/audit-155-1jan/audit-cloches-forge.mjs
import assert from 'node:assert/strict';
import {fixtureEtapesFours,approachFoursPost,resumeFours,retourFoursRivage,harvestFoursAtHome,sailFoursToGoulet,sailFoursBackCloches} from '../../tests/fours-fixture.ts';
import {forgeAction,forgeWarmth,ferrureStock} from '../../src/fours.ts';
import {interactClochesSession,saveClochesSession,whereClochesSession} from '../../src/cloches-session.ts';

const seeds=[42,233,317,8,0,1,7,77,118,5,13,34,89,144,377,610],out=[];
for(const seed of seeds)for(const choice of ['shelter','portable']){
 const r=fixtureEtapesFours(seed,choice==='shelter');let s=r.session;
 const check=()=>{
  const f=s.ferrage;
  assert.equal(f.rawLeft+Number(f.work!==null)+f.kits+Number(f.shelterInstalled)+f.walls.length,3);
  assert.equal(s.world.died,0);assert.equal(s.world.player.hp,100);
 };
 const use=kind=>{
  approachFoursPost(s,kind);
  const a=forgeAction(s);assert.equal(a?.kind,kind);assert.ok(a?.ready,a?.hint);
  const before=s.world.bag.bois;assert.ok(interactClochesSession(s).ok);
  assert.equal(s.world.bag.bois,before-Number(kind==='heat'||kind==='light'));
  s=resumeFours(s);check();
 };
 const make=()=>{for(const kind of ['prepare','heat','form'])use(kind)};
 assert.equal(s.world.bag.bois,1);assert.equal(ferrureStock(s),1);check();
 if(choice==='shelter'){
  use('shelter');assert.deepEqual(forgeWarmth(s),{covered:true,fire:false});
  use('light');assert.deepEqual(forgeWarmth(s),{covered:true,fire:true});
 }else make();
 assert.equal(s.world.bag.bois,0);
 s=retourFoursRivage({...r,session:s});s=resumeFours(s);check();
 assert.equal(s.world.region,'home');assert.equal(s.world.bag.bois,0);
 const firstReturn=s.world.t;
 const need=s.ferrage.rawLeft;
 harvestFoursAtHome(s.world,'bois',need);assert.equal(s.world.bag.bois,need);
 sailFoursToGoulet(s);sailFoursBackCloches(s,r);s=resumeFours(s);check();
 assert.equal(whereClochesSession(s).region,'cloches');
 for(let i=0;i<need;i++)make();
 assert.equal(s.world.bag.bois,0);assert.equal(s.ferrage.rawLeft,0);
 assert.equal(ferrureStock(s),choice==='shelter'?2:3);
 approachFoursPost(s,'prepare');const exhausted=saveClochesSession(s);
 assert.equal(forgeAction(s)?.ready,false);assert.equal(interactClochesSession(s).ok,false);
 assert.equal(saveClochesSession(s),exhausted);
 s=retourFoursRivage({...r,session:s});s=resumeFours(s);check();
 assert.equal(s.world.region,'home');assert.equal(s.world.bag.bois,0);
 assert.equal(ferrureStock(s),choice==='shelter'?2:3);
 assert.equal(s.ferrage.hearthLit,choice==='shelter');
 out.push({seed,choice,firstReturn,finalReturn:s.world.t,kits:ferrureStock(s),hp:s.world.player.hp,died:s.world.died});
}
console.log(JSON.stringify({paths:out.length,firstReturns:out.length,finalReturns:out.length,death:out.reduce((n,r)=>n+r.died,0),minHp:Math.min(...out.map(r=>r.hp)),finalTime:[Math.min(...out.map(r=>r.finalReturn)),Math.max(...out.map(r=>r.finalReturn))],out},null,2));
