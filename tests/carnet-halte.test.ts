import assert from 'node:assert/strict';
import test from 'node:test';
import { shoalSheet } from '../src/carnet.ts';
import { NAVIGATION_VERSION } from '../src/navigation.ts';
import { newWorld,restore,serialize,warmth } from '../src/world.ts';

function camp(){
  const s=newWorld(42);
  s.dawn=true;s.axe=true;s.visits.ruins=true;s.shoalVisited=true;s.region='shoal';
  s.nav={version:NAVIGATION_VERSION,mode:'moored',dock:'shoal'};s.t=650;
  Object.assign(s.player,s.shoal.landing);
  const a={id:'pose-1',kind:'feu',a:0,x:s.shoal.landing.x,z:s.shoal.landing.z} as const;
  const b={id:'pose-2',kind:'feu',a:0,x:s.chart.centers.shoal.x,z:s.chart.centers.shoal.z} as const;
  const roof={...b,id:'pose-3',kind:'toit'} as const;
  s.buildings.push(a,b);
  s.serial=3;
  return {s,roof};
}
test('au Goulet, une halte équipée prévaut sur le premier feu exposé et disparaît si son toit est démonté',()=>{
  const {s,roof}=camp();
  const mark=()=>shoalSheet(s)?.marks.find(m=>m.id==='camp');
  assert.equal(mark()?.label,'Camp');
  s.buildings.push(roof);
  assert.deepEqual(mark(),{id:'camp',label:'Halte sous toit',x:100,y:64});
  const resumed=restore(serialize(s)); assert.ok(resumed);
  assert.deepEqual(shoalSheet(resumed)?.marks.find(m=>m.id==='camp'),mark());
  Object.assign(resumed.player,roof);
  assert.deepEqual(warmth(resumed),{covered:true,fire:true});
  s.buildings.pop();
  assert.equal(mark()?.label,'Camp');
  s.shoalVisited=false;
  assert.equal(shoalSheet(s),null);
});
test('un toit trop éloigné du foyer n’annonce jamais de halte sous toit',()=>{
  const {s,roof}=camp();
  const distant={...roof,x:roof.x+3.1}; s.buildings.push(distant);
  assert.equal(shoalSheet(s)?.marks.find(m=>m.id==='camp')?.label,'Camp');
});
