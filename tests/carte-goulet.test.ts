import test from 'node:test';
import assert from 'node:assert/strict';
import * as carnet from '../src/carnet.ts';
import {newWorld,islandToWorld,islandRadius,islandHeight,act,discover,serialize,restore} from '../src/world.ts';

function landing(seed:number){
  const s=newWorld(seed);s.axe=true;s.dawn=true;s.visits.ruins=true;s.shoalVisited=true;s.region='shoal';s.nav={mode:'moored',version:1,dock:'shoal'};Object.assign(s.player,s.shoal.landing);return s;
}
test('aucune carte du Goulet avant débarquement ; repères seulement avérés ensuite',()=>{
  const s=landing(42);s.shoalVisited=false;assert.equal(carnet.shoalSheet(s),null);
  s.shoalVisited=true;const m=carnet.shoalSheet(s)!;assert.deepEqual(m.marks.map(m=>m.id),['joueur','ponton']);
  s.shoal.reserve.left--;const n=carnet.shoalSheet(s)!;assert.deepEqual(n.marks.map(m=>m.id),['joueur','ponton','basalte']);
  s.region='home';s.nav={mode:'moored',version:1,dock:'home'};Object.assign(s.player,s.rack);
  assert.ok(!carnet.shoalSheet(s)!.marks.some(m=>m.id==='joueur'));act(s);
  assert.ok(!carnet.shoalSheet(s)!.marks.some(m=>m.id==='joueur'));
});
test('la côte et les courbes du Goulet représentent le relief de la graine en mètres locaux',()=>{
  let last='';for(const seed of [0,42,317]){
    const s=landing(seed),m=carnet.shoalSheet(s)!;assert.notEqual(m.coast,last);last=m.coast;
    const points=(d:string)=>[...d.matchAll(/[ML](-?[\d.]+) (-?[\d.]+)/g)].map(a=>({x:(Number(a[1])-100)/3,z:(Number(a[2])-64)/3}));
    for(const p of points(m.coast)){assert.ok(Math.abs(Math.hypot(p.x,p.z)-islandRadius(seed,'shoal',Math.atan2(p.z,p.x)))<.02);}
    assert.equal(m.contours.length,3);m.contours.forEach((d,i)=>{assert.ok(points(d).length>4);for(const p of points(d)){assert.ok(Math.abs(islandHeight(seed,'shoal',p.x,p.z)-[2,4,7][i])<.3);}});
    Object.assign(s.player,islandToWorld(seed,'shoal',{x:0,z:0}));assert.deepEqual(carnet.shoalSheet(s)!.marks[0],{id:'joueur',label:'Toi',x:100,y:64});
  }
});
test('la flèche et les distances utilisent le nord du monde, pas celui de l’écran',()=>{
  assert.equal(carnet.mapHeading(Math.PI),'N');assert.equal(carnet.mapHeading(Math.PI/2),'E');assert.equal(carnet.mapHeading(0),'S');assert.equal(carnet.mapHeading(-Math.PI/2),'O');
  assert.equal(carnet.mapRange({x:4,y:3},{x:34,y:3},3),'10 m · E');assert.equal(carnet.mapRange({x:4,y:3},{x:4,y:3},3),'Ici');
});
test('le lavis de relief suit les sommets et les versants, sans inventer des lacs dans les courbes',()=>{
  const north=carnet.inkRelief('shoal',7,0,-1),south=carnet.inkRelief('shoal',7,0,1);
  assert.notDeepEqual(north,south);assert.notDeepEqual(carnet.inkRelief('shoal',1,0,0),carnet.inkRelief('shoal',7,0,0));
  assert.deepEqual(carnet.inkRelief('shoal',7,0,-1),north);
});
test('la réserve sur le papier se fie au stock réel et non à sa description copiée',()=>{
  const s=landing(42);s.shoal.reserve={...s.shoal.reserve,left:0};
  assert.ok(!carnet.shoalSheet(s)!.marks.some(m=>m.id==='basalte'));
  s.shoal.nodes[0].left=2;assert.ok(carnet.shoalSheet(s)!.marks.some(m=>m.id==='basalte'));
});

test('le carnet retient une réserve approchée sans qu’il soit nécessaire de récolter',()=>{
  for(const seed of [0,42,317]){
    const s=landing(seed);
    discover(s);
    assert.ok(!carnet.shoalSheet(s)!.marks.some(m=>m.id==='basalte'),'pas visible du ponton');
    Object.assign(s.player,{x:s.shoal.reserve.x,z:s.shoal.reserve.z});
    discover(s);
    assert.ok(carnet.shoalSheet(s)!.marks.some(m=>m.id==='basalte'));
    assert.equal(s.shoal.reserve.left,4);
    s.region='home';s.nav={mode:'moored',version:1,dock:'home'};Object.assign(s.player,s.rack);
    const reloaded=restore(serialize(s))!;
    assert.ok(reloaded);
    assert.ok(carnet.shoalSheet(reloaded)!.marks.some(m=>m.id==='basalte'));
    assert.equal(reloaded.shoal.reserve.left,4);
  }
});
