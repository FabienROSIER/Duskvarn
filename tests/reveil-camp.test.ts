import test from 'node:test';
import assert from 'node:assert/strict';
import {act,atSea,boatPose,dist,newWorld,restore,serialize,step,voyageStatus,warmth,worldHeight,type P,type State} from '../src/world.ts';
import {build,coldFixture,point,twoCamps,wallAt} from './reveil-camp-fixture.ts';
import {marcher} from './premiere-nuit-fixture.ts';

const dt=1/60,idle={x:0,z:0};
function wake(input:State){
  const before=serialize(coldFixture(input)),s=restore(before)!;
  assert.ok(s);assert.deepEqual(s.player,input.player);
  assert.equal(s.died,0);assert.ok(!atSea(s));
  step(s,dt,idle);
  assert.equal(s.died,1);
  assert.equal(s.region,input.region);
  assert.deepEqual(s.nav,input.nav);
  assert.deepEqual(s.buildings,input.buildings);
  assert.deepEqual(s.bag,Object.fromEntries(Object.entries(input.bag).map(([k,n])=>[k,n-Math.floor(n*.33)])));
  assert.equal(s.player.hp,85);assert.equal(s.player.stamina,90);assert.equal(s.player.temp,62);
  const bytes=serialize(s),reopened=restore(bytes)!;
  assert.ok(reopened);assert.deepEqual(reopened.player,s.player);
  const canonical=serialize(reopened);assert.equal(serialize(restore(canonical)!),canonical);
  assert.equal(JSON.parse(bytes).version,JSON.parse(before).version);
  return reopened;
}
function clearAndMobile(s:State){
  assert.ok(!wallAt(s,s.player),'le nouveau point recouvre la palissade '+wallAt(s,s.player)?.id);
  assert.ok(worldHeight(s.seed,s.player.x,s.player.z)>=.36,'le nouveau point est sur la terre ferme');
  const start=point(s.player),raw=serialize(s);
  const reach=([ [0,1],[0,-1],[1,0],[-1,0] ] as const).map(([x,z])=>{
    const v=restore(raw)!;
    for(let i=0;i<20;i++)step(v,dt,{x,z});
    return dist(v.player,start);
  });
  assert.ok(Math.max(...reach)>.7,'il faut pouvoir marcher en quittant le point de réveil');
}
function navigateToShoal(seed:number){
  const s=newWorld(seed);
  s.axe=s.visits.ruins=s.dawn=true;s.t=945;
  Object.assign(s.player,s.rack);
  Object.assign(s.bag,{bois:40,pierre:20,fibre:20});
  build(s,'toit',point(s.rack,0,1.15)); // Un toit d’une autre rive est bien présent.
  assert.ok(act(s)!=='voile'&&atSea(s));
  for(let i=0;i<4000;i++){
    const v=voyageStatus(s), pose=boatPose(s);
    if(v.action==='dock'){
      act(s);assert.ok(!atSea(s)&&s.region==='shoal');
      return s;
    }
    const a=Math.atan2(v.target.x-pose.x,v.target.z-pose.z)-pose.heading,yaw=Math.atan2(Math.sin(a),Math.cos(a));
    const gap=dist(pose,v.target);
    step(s,dt,idle,false,{steer:Math.max(-1,Math.min(1,yaw*2.9)),
      throttle:Math.abs(yaw)>.58||v.action==='slow'||v.targetKind==='mouillage'&&gap<1.6?0:gap<6?.42:1});
  }
  assert.fail('Cale inaccessible à la rame');
}

for(const seed of [42,233,317])test('réveil à portée du premier toit, en dehors de la palissade · '+seed,()=>{
  const {s,first,second}=twoCamps(seed,true);
  assert.ok(wallAt(s,first),'la pose réelle de la palissade mord sur le centre du toit');
  const after=wake(s);
  clearAndMobile(after);
  assert.ok(dist(after.player,first)<2.45,'garde le premier toit quand un sol libre existe dessous');
  assert.ok(dist(after.player,second)>2.45);
  assert.equal(warmth(after).covered,true);
  assert.deepEqual(point(after.player),point(wake(s).player),'mêmes octets initiaux, même point de réveil');
});

for(const [seed,id] of [[42,'wild-47'],[233,'wild-33'],[317,'wild-19']] as const)test('un rocher encore exploitable décale le réveil, pas le rocher épuisé · '+seed,()=>{
  const s=newWorld(seed),rock=s.nodes.find(n=>n.id===id)!;
  assert.ok(rock&&rock.kind==='pierre'&&rock.left>=5);
  Object.assign(s.bag,{bois:40,pierre:20,fibre:20});
  marcher(s,rock,4);
  const roof=point(rock,.75);
  build(s,'toit',roof);
  const landed=wake(s);
  assert.ok(dist(landed.player,rock)>=1.15,'ne pas réapparaître dans un nœud encore solide');
  assert.ok(dist(landed.player,roof)<2.45);
  clearAndMobile(landed);
  rock.left=0;
  assert.deepEqual(point(wake(s).player),roof);
});

test('le premier toit libre garde exactement sa priorité, même si un autre contient un feu',()=>{
  const {s,first}=twoCamps(42,false);
  const after=wake(s);
  assert.deepEqual(point(after.player),first);
  assert.deepEqual(warmth(after),{covered:true,fire:false});
});

test('si aucun point sous un premier toit historique ne convient, le toit suivant prend le relais',()=>{
  const {s,first,second}=twoCamps(42,false);
  // Certains carnets terrestres historiques v1 ne validaient pas l’altitude des ouvrages.
  // Une ancienne construction immergée ne doit pas prendre priorité sur un autre abri réel.
  Object.assign(s.buildings[0],{x:95,z:0});
  assert.ok(worldHeight(s.seed,s.buildings[0].x,s.buildings[0].z)<.30);
  const after=wake(s);
  assert.notDeepEqual(point(after.player),first);
  assert.deepEqual(point(after.player),second);
  clearAndMobile(after);
});

test('sans toit, la plage de départ garde son centre exact quand il est libre',()=>{
  const s=newWorld(317);
  assert.deepEqual(point(wake(s).player),s.spawn);
});

test('sans toit, un mur légal sur le point de départ ne fait pas réapparaître dans le bois',()=>{
  const s=newWorld(317);Object.assign(s.bag,{bois:10,fibre:10});
  marcher(s,point(s.spawn,0,2.4));
  build(s,'mur',s.spawn);
  assert.ok(wallAt(s,s.spawn));
  const after=wake(s);
  clearAndMobile(after);
  assert.ok(dist(after.player,s.spawn)<2.45,'ne change pas de zone');
});

test('au Goulet, reprendre près du toit local, pas sous celui de l’autre rive',()=>{
  const s=navigateToShoal(42);
  Object.assign(s.bag,{bois:40,pierre:20,fibre:20});
  const first=point(s.shoal.lee,-1.6,.15);
  marcher(s,point(s.shoal.lee,-.2,2.6));
  build(s,'toit',first);build(s,'mur',point(first,1.25));
  assert.ok(wallAt(s,first));
  const after=wake(s);
  clearAndMobile(after);
  assert.ok(dist(after.player,first)<2.45);
  assert.equal(after.region,'shoal');assert.equal(after.shoalVisited,true);
  assert.equal(after.axe&&after.visits.ruins&&after.dawn,true);
});

test('sans toit au Goulet la cale dégagée reste le repli canonique',()=>{
  const s=navigateToShoal(233),dock=point(s.player);
  marcher(s,point(s.shoal.lee,-.2,2.6));
  assert.ok(dist(s.player,dock)>3);
  assert.deepEqual(point(wake(s).player),dock);
});

test('un carnet v1 dont les replis locaux sont tous fermés garde une issue sur la même rive',()=>{
  const s=newWorld(42);
  // Archive de stress, pas des poses prétendument autorisées aujourd’hui.
  // Les 26 positions viennent d’un contrôle indépendant des replis entourés.
  const palissades=[
    [-.35,0,0],[-10.4685,-5.8018,0],[0,1,0],[0,-1,0],[-10.1185,-4.8018,0],[-10.1185,-6.8018,0],
    [-10.1185,-2.2018,1],[-10.1185,-9.4018,1],[-6.5185,-6.1518,0],[-13.7185,-6.1518,0],
    [-.35,2.3,1],[-.35,-2.3,1],[2.3,-.35,0],[-2.95,-.35,0],[1.9481,2.2981,0],[-2.6481,2.2981,0],
    [1.9481,-2.2981,0],[-2.6481,-2.2981,0],[-8.1704,-3.5037,0],[-12.7666,-3.5037,0],
    [-8.1704,-8.0999,0],[-12.7666,-8.0999,0],[-7.2511,-2.5845,0],[-13.6858,-2.5845,0],
    [-7.2511,-9.3692,0],[-13.6858,-9.3692,0],
  ];
  for(const [x,z,quarter] of palissades)s.buildings.push({id:'pose-'+ ++s.serial,kind:'mur',a:quarter*Math.PI/2,...point(s.spawn,x,z)});
  for(const p of [{x:0,z:-55.54},{x:100,z:0}]){
    Object.assign(s.player,p);
    const after=wake(s);
    clearAndMobile(after);
    assert.ok(dist(after.player,s.spawn)<11,'la solution reste à proximité de la plage de départ');
  }
});
