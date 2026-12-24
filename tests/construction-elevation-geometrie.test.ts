import {test} from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {newWorld,constructionGround,serialize,dist} from '../src/world.ts';
import {floorSurface} from '../src/construction-support.ts';
import {frame} from '../src/solides.ts';
import {J2,planPlatform,validatePlatform,worldPoint,advancePlatform,footHeight,type Platform,type Walker,type Ground} from '../src/construction-elevation.ts';
const near=(x:number,y:number,tol=1e-8)=>Math.abs(x-y)<tol;
const plain=()=>2;
test('la référence LAB vérifie ses constantes de mouvement contre le moteur exact',()=>{
 const base=readFileSync(new URL('../src/world.ts',import.meta.url),'utf8');
 assert.match(base,/const WALK_SPEED=4\.7;/);assert.match(base,/TERRAIN_PROBE=WALK_SPEED\/60, TERRAIN_RISE=\.13\+TERRAIN_PROBE\*\.60/);
 assert.match(base,/Math\.ceil\(Math\.hypot\(x,z\)\/\.28\)/);
 assert.equal(J2.walkSpeed,4.7);assert.equal(J2.probe,4.7/60);assert.equal(J2.maxRise,.177);assert.equal(J2.substep,.28);
 assert.ok(near(J2.rise/J2.rampLength,.48));assert.ok(near(J2.rise-J2.socket,.18));assert.ok(near(J2.portal-J2.toe,J2.rampLength));
});
function plan(a=0){const result=planPlatform({x:0,z:0,a},plain);assert.ok(result.ok,result.why);return result.platform;}
function start(p:Platform,x:number,z:number,surface:Walker['surface']='ground'):Walker{return {...worldPoint(p.pose,x,z),surface};}
function walk(p:Platform,w:Walker,dx:number,dz:number,ground:Ground=plain){const d=frame(p.pose,-p.pose.a).normal(dx,dz);return advancePlatform(p,w,d.x,d.z,ground);}

test('quatre sockets réellement ancrés, variantes discrètes et plans incomplets refusés',()=>{
 for(const a of [0,Math.PI/4,-Math.PI/4,Math.PI/2,Math.PI]){
  const p=plan(a);assert.ok(near(p.datum,2));assert.ok(near(p.top,2.72));assert.equal(p.feet.length,4);
  const sockets=[-.56,.56].flatMap(x=>[-.56,.56].map(z=>worldPoint(p.pose,x,z)));
  for(const [i,f] of p.feet.entries()){assert.ok(near(f.x,sockets[i].x)&&near(f.z,sockets[i].z));assert.equal(f.variant,'Pilotis060');assert.ok(near(f.socketY,2.54));assert.ok(near(f.tipY,1.94));assert.ok(near(f.embedMin,.06));assert.ok(near(f.embedMax,.06));}
  assert.ok(validatePlatform(p,plain));
  const incomplete={...p,feet:p.feet.slice(0,3)};assert.equal(validatePlatform(incomplete,plain),false);
  assert.ok(walk(incomplete,start(p,0,-1,'ramp'),0,.1).blocked);
  assert.equal(validatePlatform({...p,top:p.top+.1},plain),false);
  assert.equal(validatePlatform({...p,feet:[{...p.feet[0],variant:'Pilotis050'},...p.feet.slice(1)]},plain),false);
 }
 const wet=(x:number,z:number)=>Math.hypot(x-.56,z-.56)<.3?.2:2;
 const unsupported=(x:number,z:number)=>Math.hypot(x-.56,z-.56)<.3?1.69:2;
 assert.equal(planPlatform({x:0,z:0,a:0},wet).ok,false);
 assert.equal(planPlatform({x:0,z:0,a:0},unsupported,{allowSlope:true}).ok,false);
});
test('rampe/haut continus au vrai pas natif, rotation, sprint, retour et aucune téléportation',()=>{
 for(const a of [0,.45,-.58,Math.PI/2,Math.PI])for(const speed of [2.35,4.7,7.3]){
  const p=plan(a);let w=start(p,0,-2.65),feet=footHeight(p,w,plain)!;const seen=new Set<string>([w.surface]);
  for(let i=0;i<Math.ceil(2.45/(speed/60));i++){
   const r=walk(p,w,0,speed/60);assert.ok(!r.blocked,'entrée monotone sans blocage');
   assert.ok(dist(r.walker,w)<=speed/60+1e-8);const h=footHeight(p,r.walker,plain)!;assert.ok(Math.abs(h-feet)<=J2.maxRise+1e-8);
   for(const q of r.path){assert.ok(Math.abs(q.y-feet)<=J2.maxRise+1e-8);feet=q.y;seen.add(q.surface);}
   w=r.walker;
  }
  assert.deepEqual([...seen],['ground','ramp','deck']);assert.equal(w.surface,'deck');assert.ok(near(footHeight(p,w,plain)!,p.top));
  for(let i=0;i<Math.ceil(2.8/(speed/60));i++){
   const r=walk(p,w,0,-speed/60);assert.ok(!r.blocked);w=r.walker;
  }
  assert.equal(w.surface,'ground');assert.ok(near(footHeight(p,w,plain)!,2));
 }
 const p=plan();const long=walk(p,start(p,0,-2.65),0,2.45);assert.equal(long.walker.surface,'deck');assert.ok(long.path.length>=9);
 assert.ok(long.path.every((q,i)=>i===0||Math.abs(q.y-long.path[i-1].y)<=J2.maxRise+1e-8));
});
test('l’accès n’existe que par la rampe et les garde-corps réellement prévus',()=>{
 const p=plan();
 const side=walk(p,start(p,1.15,0),-1.15,0);assert.ok(side.blocked);assert.equal(side.walker.surface,'ground');assert.ok(side.walker.x>=.75+.29-1e-6);
 const under=start(p,0,0);assert.equal(footHeight(p,under,plain),undefined);assert.ok(walk(p,under,0,.1).blocked);
 const wrongEntry=walk(p,start(p,.4,-2.65),0,1.8);assert.ok(wrongEntry.blocked);assert.equal(wrongEntry.walker.surface,'ground');
 const rampSide=walk(p,start(p,0,-1.5,'ramp'),.9,0);assert.ok(rampSide.blocked);assert.equal(rampSide.walker.surface,'ramp');assert.ok(rampSide.walker.x<=J2.rampCenter+1e-8);
 const rear=walk(p,start(p,0,0,'deck'),0,1.4);assert.ok(rear.blocked);assert.equal(rear.walker.surface,'deck');assert.ok(rear.walker.z<=J2.deckCenter+1e-8);
 const frontStub=walk(p,start(p,.34,0,'deck'),0,-1.2);assert.ok(frontStub.blocked);assert.equal(frontStub.walker.surface,'deck');
 assert.ok(walk(p,start(p,0,-2.65),.9,1).blocked,'pas de passage diagonal à travers le rail');
});
function terrainCamp(seed:number){
 const s=newWorld(seed),before=serialize(s),ground=(x:number,z:number)=>constructionGround(s,x,z);
 const protectedArea=(x:number,z:number)=>{const p={x,z};return dist(p,s.chart.docks.home.land)<3.35||dist(p,s.shelter)<4||dist(p,s.ruins)<3||dist(p,s.rack)<3||s.nodes.some(n=>n.left&&n.max>=5&&dist(n,p)<1.17);};
 for(let x=-25;x<=25;x+=1)for(let z=-25;z<=25;z+=1){
  if(ground(x,z)<.36||protectedArea(x,z))continue;
  for(const a of [0,Math.PI/2,Math.PI,3*Math.PI/2,Math.PI/4,-Math.PI/4]){
   const result=planPlatform({x,z,a},ground,{protectedArea});if(!result.ok)continue;
   if(floorSurface({id:'pose-1',kind:'caillebotis',x,z,a},ground))continue;
   assert.equal(serialize(s),before);return {s,ground,p:result.platform,protectedArea,before};
  }
 }
 throw Error('Aucun terrain naturel compatible et distinct de P1a sur graine '+seed);
}
test('deux terrains procéduraux réellement praticables au pas de référence, carnet et quais inchangés',()=>{
 for(const seed of [42,233]){
  const {s,p,ground,protectedArea,before}=terrainCamp(seed);assert.ok(validatePlatform(p,ground,{protectedArea}));
  assert.equal(floorSurface({id:'pose-1',kind:'caillebotis',...p.pose},ground),null,'terrain refusé par le plancher bas P1a');
  let w=start(p,0,-2.65);const levels:number[]=[];
  for(let i=0;i<32;i++){const r=walk(p,w,0,4.7/60,ground);assert.ok(!r.blocked);w=r.walker;levels.push(footHeight(p,w,ground)!);}
  assert.equal(w.surface,'deck');assert.ok(near(levels.at(-1)!,p.top));
  for(let i=0;i<34;i++){const r=walk(p,w,0,-4.7/60,ground);assert.ok(!r.blocked);w=r.walker;}
  assert.equal(w.surface,'ground');
  const dock=s.chart.docks.home.land;const veto=planPlatform({...dock,a:0},ground,{protectedArea});assert.equal(veto.ok,false);assert.match(veto.why,/protégée/);
  const outside={x:dock.x,z:dock.z+3.7,a:0};assert.ok(dist(outside,dock)>3.35);
  const projection=planPlatform(outside,plain,{protectedArea:(x,z)=>dist({x,z},dock)<3.35});assert.equal(projection.ok,false);assert.match(projection.why,/protégée/);
  assert.equal(serialize(s),before);console.log('J2 plat réel',seed,p.pose,p.datum,p.feet.map(f=>f.variant));
 }
});
test('variantes de versant : contrat synthétique seulement, aucune promesse de terrain naturel',()=>{
 // A controlled support datum difference; both altered pads lie on the back of
 // the deck, away from the unchanged, flat low ramp landing. This is a solver
 // fixture, not a naturally generated terrain or gameplay evidence.
 const ground=(x:number,z:number)=>z>.42&&Math.abs(x+.56)<.14?2.10:z>.42&&Math.abs(x-.56)<.14?1.90:2;
 const pose={x:0,z:0,a:0},r=planPlatform(pose,ground,{allowSlope:true});assert.ok(r.ok,r.why);const p=r.platform;
 assert.deepEqual(p.feet.map(f=>f.variant),['Pilotis060','Pilotis050','Pilotis060','Pilotis070']);
 assert.ok(p.feet.every(f=>near(f.embedMin,.06)&&near(f.embedMax,.06)));
 assert.equal(planPlatform(pose,ground).ok,false);assert.ok(validatePlatform(p,ground,{allowSlope:true}));
 assert.equal(validatePlatform(p,ground),false);
 const up=walk(p,start(p,0,-2.65),0,2.45,ground);assert.equal(up.walker.surface,'deck');assert.ok(!up.blocked);
 const down=walk(p,up.walker,0,-2.7,ground);assert.equal(down.walker.surface,'ground');assert.ok(!down.blocked);
});
