import assert from 'node:assert/strict';
import test from 'node:test';
import {newWorld,objective,restore,serialize,step,voyageStatus,warmth,type State} from '../src/world.ts';

function resumeReady(){
  const s=newWorld(42);s.t=904;s.dawn=true;s.axe=true;s.visits.ruins=true;
  return s;
}
test('le premier objectif envoie au canot pour le basalte plutôt qu’au seul canot',()=>{
  const s=resumeReady();
  assert.match(objective(restore(serialize(s))!),/canot au quai.*basalte du Goulet/i);
  s.cargo='livre';assert.match(objective(s),/caisse au quai/);
  s.cargo='pris';s.shoalVisited=true;
  assert.doesNotMatch(objective(s),/canot au quai|basalte du Goulet/);
});
test('le plateau ralentit bien le refroidissement sans équivaloir à un toit',()=>{
  const camp=(s:State,atPlateau:boolean)=>{
    s.region='shoal';s.nav={dock:'shoal',mode:'moored',version:1};s.shoalVisited=true;s.t=1755;
    Object.assign(s.player,atPlateau?s.shoal.lee:s.shoal.landing,{temp:65});
    return s;
  };
  const b=camp(resumeReady(),true),a=camp(resumeReady(),false);
  assert.equal(voyageStatus(b).atSea,false);
  assert.equal(warmth(b).covered,false);
  for(let i=0;i<60;i++){step(a,1/60,{x:0,z:0});step(b,1/60,{x:0,z:0});}
  assert.ok(a.player.temp+2.5<b.player.temp);
  assert.ok(b.player.temp<65);
});
