import assert from 'node:assert/strict';
import test from 'node:test';
import * as nav from '../src/navigation.ts';
import {newWorld} from '../src/world.ts';

const openWater:nav.NavigationPorts={
  heightAt:()=>0,radiusAt:()=>0,isLand:()=>false,canDock:()=>true
};
const dot=(a:nav.NavPoint,b:nav.NavPoint)=>a.x*b.x+a.z*b.z;
const at=(m:nav.NavigationMap,x:number,z:number)=>({
  x:m.reef.center.x+m.forward.x*x+m.side.x*z,
  z:m.reef.center.z+m.forward.z*x+m.side.z*z
});

test('le cap direct utilise le bord solide de la coque, sans alerter juste à côté',()=>{
  for(const seed of [42,233,317]){
    const {chart:m}=newWorld(seed),since=-m.reef.alongRadius-4,beyond=-since;
    for(const [extra,blocked] of [[.2,true],[.49,false]] as const){
      const cross=m.reef.acrossRadius+extra,from=at(m,since,cross),target=at(m,beyond,cross);
      assert.equal(nav.reefBlocksDirectRoute(m,from,target),blocked,seed+' : coque +'+extra);
      assert.equal(nav.reefBlocksDirectRoute(m,target,from),blocked);
      let b:nav.Sailing={version:1,mode:'sailing',lastDock:'home',x:from.x,z:from.z,
        heading:Math.atan2(m.forward.x,m.forward.z),speed:0};
      for(let i=0;i<900&&dot(b,m.forward)<dot(target,m.forward);i++){
        const n=nav.stepNavigation(m,openWater,b,1/60,{throttle:1,steer:0},{wind:0,storm:0});
        assert.equal(n.mode,'sailing');if(n.mode!=='sailing')throw Error('Canot attendu');
        b=n;
      }
      assert.equal(dot(b,m.forward)>=dot(target,m.forward),!blocked);
    }
  }
});

test('une tangente exacte et un récif au-delà de la cible ne coupent pas le trajet',()=>{
  const m={...newWorld(42).chart,forward:{x:1,z:0},side:{x:0,z:1},
    reef:{center:{x:0,z:0},alongRadius:8.54,acrossRadius:3.54}};
  assert.equal(nav.reefBlocksDirectRoute(m,{x:-10,z:4},{x:10,z:4}),false);
  assert.equal(nav.reefBlocksDirectRoute(m,{x:-10,z:3.999},{x:10,z:3.999}),true);
  assert.equal(nav.reefBlocksDirectRoute(m,{x:-15,z:0},{x:-10,z:0}),false);
  assert.equal(nav.reefBlocksDirectRoute(m,{x:-10,z:0},{x:-15,z:0}),false);
  assert.equal(nav.reefBlocksDirectRoute(m,{x:-10,z:0},{x:-10,z:0}),false);
});

test('les segments prévus du large et du chenal restent dégagés dans les deux sens',()=>{
  for(const seed of [42,233,317])for(const shore of ['home','shoal'] as const)
    for(const passage of ['large','chenal'] as const){
      const {chart:m}=newWorld(seed);
      const line=nav.rivageGouletLine(m,nav.rivageGouletLeg(shore),passage);
      for(let i=1;i<line.length;i++)assert.equal(nav.reefBlocksDirectRoute(m,line[i-1],line[i]),false,
        seed+'/'+shore+'/'+passage+'/'+i);
    }
});
