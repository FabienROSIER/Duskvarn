import assert from 'node:assert/strict';
import test from 'node:test';
import {rivageGouletLeg} from '../src/navigation.ts';
import {archipelagoSheet} from '../src/carnet.ts';
import {act,atSea,boatPose,choosePassage,dist,newWorld,passagePreview,step,voyageStatus,type IslandId,type P,type State} from '../src/world.ts';

test('la liaison historique désigne explicitement les deux orientations du même trajet',()=>{
  assert.deepEqual(rivageGouletLeg('home'),{origin:'home',destination:'shoal',sign:1});
  assert.deepEqual(rivageGouletLeg('shoal'),{origin:'shoal',destination:'home',sign:-1});
});

function approachFirstBuoy(s:State,goal:P){
  for(let i=0;i<800;i++){
    const boat=boatPose(s);
    if(dist(boat,goal)<1)return;
    const target=Math.atan2(goal.x-boat.x,goal.z-boat.z);
    const turn=Math.atan2(Math.sin(target-boat.heading),Math.cos(target-boat.heading));
    step(s,.025,{x:0,z:0},false,{steer:Math.max(-1,Math.min(1,turn*2.8)),throttle:Math.abs(turn)>.63?0:1});
  }
  assert.fail('Impossible de rejoindre la première bouée à la rame');
}

const chartCoords=(p:P)=>[Math.round((82+p.x)*100)/100,Math.round((88+p.z)*100)/100];
function pointsInPath(path:string){
  return Array.from(path.matchAll(/[ML](-?\d+(?:\.\d+)?) (-?\d+(?:\.\d+)?)/g),m=>[Number(m[1]),Number(m[2])]);
}
test('le canot et l’atlas désignent la même première bouée et la bonne rive dans les deux sens',()=>{
  for(const seed of [42,233])for(const [origin,destination] of [['home','shoal'],['shoal','home']] as const){
    const s=newWorld(seed);
    s.axe=s.dawn=s.visits.ruins=true;s.t=1540;
    s.region=origin;s.shoalVisited=origin==='shoal';
    s.nav={version:1,mode:'moored',dock:origin};
    Object.assign(s.player,s.chart.docks[origin].land);
    assert.ok(choosePassage(s,'chenal').ok);

    const canon=s.chart.routes.chenal.map(p=>({...p}));
    const ordered=origin==='home'?canon:[...canon].reverse();
    const [first,second]=ordered;
    assert.equal(voyageStatus(s).destination,destination);
    assert.deepEqual(voyageStatus(s).target,s.chart.docks[origin].land);
    assert.deepEqual(pointsInPath(archipelagoSheet(s)!.route.path),[
      s.chart.docks[origin].berth,...ordered,s.chart.docks[destination].berth
    ].map(chartCoords));

    const embarked=act(s);
    assert.ok(embarked!=='voile'&&embarked.ok);
    assert.ok(atSea(s));
    assert.deepEqual(voyageStatus(s).target,first);
    assert.equal(voyageStatus(s).action,'return','il est encore possible de revenir au quai d’origine');
    approachFirstBuoy(s,first);
    assert.ok(boatPose(s).speed>2);
    assert.equal(voyageStatus(s).targetKind,'balise');
    assert.equal(voyageStatus(s).destination,destination);
    assert.deepEqual(voyageStatus(s).target,second,'le guidage avance vers la deuxième bouée dans le sens du trajet');
    assert.deepEqual(pointsInPath(archipelagoSheet(s)!.route.path),[
      s.chart.docks[origin].berth,...ordered,s.chart.docks[destination].berth
    ].map(chartCoords));
    assert.deepEqual(s.chart.routes.chenal,canon,'pas d’inversion en place du balisage d’origine');
  }
});

test('la comparaison météo reste strictement commune aux deux cales courantes',()=>{
  for(const seed of [42,233,317])for(const t of [1030,1540]){
    const s=newWorld(seed);s.t=t;
    const previews=(['home','shoal'] as const).map((region:IslandId)=>{
      s.region=region;s.nav={mode:'moored',version:1,dock:region};
      return passagePreview(s);
    });
    assert.deepEqual(previews[0],previews[1]);
    assert.ok(previews[0].large.distance<previews[0].chenal.distance);
    assert.equal(previews[0].recommended,t===1030?'large':'chenal');
  }
});
