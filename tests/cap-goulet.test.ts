import assert from 'node:assert/strict';
import test from 'node:test';
import {newWorld,objective,restore,serialize,step,voyageStatus,warmth,type State} from '../src/world.ts';

function resumeReady(){
  const s=newWorld(42);s.t=904;s.dawn=true;s.axe=true;s.visits.ruins=true;
  return s;
}
test('la traversée est une possibilité au quai, pas un objectif imposé ailleurs',()=>{
  const s=resumeReady();
  assert.equal(objective(restore(serialize(s))!),'Première aube · rivage libre');
  const previous={x:s.player.x,z:s.player.z};
  Object.assign(s.player,s.chart.docks.home.land);assert.equal(objective(s),'Canot au quai · traversée possible');
  Object.assign(s.player,previous);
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

test('le premier retour propose une scierie utile seulement si sa construction est possible',()=>{
  const s=resumeReady();s.shoalVisited=true;s.cargo='pris';
  Object.assign(s.bag,{bois:6,pierre:4,fibre:2});
  const snapshot=serialize(s);
  assert.match(objective(s),/scierie.*planches/i);
  assert.equal(serialize(s),snapshot);
  assert.match(objective(restore(snapshot)!),/scierie.*planches/i);
  s.bag.pierre=3;
  assert.doesNotMatch(objective(s),/scierie/i);
  s.bag.pierre=4;
  s.cargo='livre';
  assert.match(objective(s),/caisse au quai/);
  s.cargo='pris';
  s.buildings.push({id:'sci-test',kind:'scierie',x:s.spawn.x,z:s.spawn.z,a:0});
  assert.doesNotMatch(objective(s),/scierie/i);
});
