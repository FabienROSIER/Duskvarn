import assert from 'node:assert/strict';
import {matinSansHache} from './cap-camp-fixture.ts';
import {clochesSession} from '../src/cloches-session.ts';
import {act,atSea,boatPose,choosePassage,dist,gather,reach,canPlace,place,serialize,type P,type Resource} from '../src/world.ts';
import {maraisSite} from '../src/marais-terrain.ts';
import {maraisSession,poseMarais,stepMarais,interactMarais,maraisPassageDisponible,presentationMarais,saveMaraisSession,readMaraisSession,type MaraisSession} from '../src/marais-session.ts';
const idle={throttle:0,steer:0};
export function marcherMarais(s:MaraisSession,goal:P,range=.52){
 let stuck=0,shift=0,side=1;
 for(let i=0;i<1300;i++){
  const p=presentationMarais(s)?.player??s.core.world.player;
  const gap=dist(p,goal);if(gap<=range)return;
  if(stuck>6&&i%18===0){shift=side*Math.min(1.62,Math.abs(shift)+.48);side*=-1;}
  if(stuck===0&&i%20===0)shift*=.36;
  const a=shift+Math.atan2(goal.x-p.x,goal.z-p.z);
  stepMarais(s,1/30,idle,{x:Math.sin(a),z:Math.cos(a)});
  const q=presentationMarais(s)?.player??s.core.world.player;
  stuck=dist(q,goal)<gap-.008?Math.max(0,stuck-1):stuck+1;
 }
 assert.fail('Marche bloquée '+JSON.stringify({goal,pose:presentationMarais(s)?.player??s.core.world.player}));
}
export function waitMarais(s:MaraisSession,seconds:number,manual=false){
 for(let left=seconds;left>1e-8;left-=1/60)stepMarais(s,Math.min(left,1/60),idle,{x:0,z:0},manual);
}
export function collectHome(s:MaraisSession,kind:Resource,count:number){
 const w=s.core.world;assert.equal(w.region,'home');assert.equal(atSea(w),false);assert.equal(s.marais?.excursion,undefined);
 while(w.bag[kind]<count){
  const n=w.nodes.find(n=>n.kind===kind&&n.left>0&&n.id.startsWith('start-'));assert.ok(n,kind+' manque');
  marcherMarais(s,n,2.1);assert.equal(reach(w)?.id,n.id);assert.ok(gather(w).ok);waitMarais(s,.1);
 }
}
export function beginMarais(seed=42,materials=true){
 const s=maraisSession(clochesSession(matinSansHache(seed)));
 if(materials){collectHome(s,'bois',2);collectHome(s,'fibre',1);}
 return s;
}
export function rowMarais(s:MaraisSession,p:P){
 for(let i=0;i<12000;i++){
  const h=poseMarais(s),dx=p.x-h.x,dz=p.z-h.z,L=Math.hypot(dx,dz);
  if(L<.87&&Math.abs(h.speed)<.35)return;
  const a=Math.atan2(dx,dz)-h.heading,delta=Math.atan2(Math.sin(a),Math.cos(a));
  stepMarais(s,1/60,{steer:Math.max(-1,Math.min(1,delta*3)),throttle:Math.abs(delta)<.3&&L>.74?Math.min(.75,L*.48):0});
 }
 assert.fail('Trajet bloqué vers '+JSON.stringify(p)+' depuis '+JSON.stringify(poseMarais(s)));
}
function approachHomeQuay(s:MaraisSession){
 const w=s.core.world;
 // Les chemins du vrai jeu évitent le refuge et les rochers.
 marcherMarais(s,{x:w.shelter.x+10,z:w.shelter.z+12},1);
 marcherMarais(s,{x:22,z:-9},1);marcherMarais(s,w.chart.docks.home.land,1.3);
}
export function legacyTravel(s:MaraisSession,destination:'home'|'shoal'){
 const w=s.core.world;assert.notEqual(w.region,destination);assert.equal(s.marais?.excursion,undefined);
 if(w.region==='home')approachHomeQuay(s);else marcherMarais(s,w.chart.docks.shoal.land,1.3);
 assert.ok(choosePassage(w,'chenal').ok);assert.ok(interactMarais(s).ok);assert.ok(atSea(w));
 for(let i=0;i<6500;i++){
  const v=voyage(w),b=boatPose(w);
  if(v.action==='dock'){assert.ok(interactMarais(s).ok);assert.equal(w.region,destination);assert.equal(atSea(w),false);return;}
  const a=Math.atan2(v.target.x-b.x,v.target.z-b.z)-b.heading,d=Math.atan2(Math.sin(a),Math.cos(a)),g=dist(b,v.target);
  stepMarais(s,1/60,{steer:Math.max(-1,Math.min(1,d*2.9)),throttle:Math.abs(d)>.58||v.action==='slow'||v.targetKind==='mouillage'&&g<1.6?0:g<6?.42:1});
 }
 assert.fail('Cale inaccessible '+destination);
}
import {voyageStatus as voyage} from '../src/world.ts';
export function approachMaraisGate(s:MaraisSession){
 const w=s.core.world,site=maraisSite(w.seed),dock=w.chart.docks.shoal,west={x:dock.berth.x-12,z:dock.berth.z};
 assert.equal(w.region,'shoal');assert.equal(atSea(w),false);
 marcherMarais(s,dock.land,1.3);assert.ok(interactMarais(s).ok);
 [west,{x:west.x,z:40},site.gate].forEach(p=>rowMarais(s,p));assert.ok(maraisPassageDisponible(s));
}
export function enterMarais(s:MaraisSession){
 approachMaraisGate(s);
 const w=s.core.world,site=maraisSite(w.seed),old=serialize(w),pose=poseMarais(s);
 assert.ok(interactMarais(s).ok);assert.deepEqual(poseMarais(s),pose);assert.equal(serialize(w),old);
 rowMarais(s,{x:196,z:53});rowMarais(s,site.dock.berth);
 assert.ok(interactMarais(s).ok);assert.equal(presentationMarais(s)?.atSea,false);
}
export function toLever(s:MaraisSession){
 const site=maraisSite(s.core.world.seed);
 marcherMarais(s,site.toWorld({x:1.6,z:-6.3}),.35);marcherMarais(s,site.toWorld({x:4.2,z:-6.3}),.35);marcherMarais(s,site.lever,.6);
}
export function leaveMarais(s:MaraisSession){
 const w=s.core.world,site=maraisSite(w.seed),dock=w.chart.docks.shoal,west={x:dock.berth.x-12,z:dock.berth.z};
 // Walk out above the wheel before crossing to the dock.
 marcherMarais(s,site.toWorld({x:4.2,z:-6.3}),.35);marcherMarais(s,site.toWorld({x:1.6,z:-6.3}),.35);
 marcherMarais(s,site.dock.land,.8);assert.ok(interactMarais(s).ok);
 rowMarais(s,{x:196,z:53});rowMarais(s,site.gate);rowMarais(s,{x:west.x,z:40});
 rowMarais(s,west);rowMarais(s,dock.berth);
 assert.ok(interactMarais(s).ok);assert.equal(s.marais?.excursion,undefined);assert.equal(w.region,'shoal');assert.equal(atSea(w),false);
}
export function placePaidWorkbench(s:MaraisSession){
 const w=s.core.world;assert.ok(w.bag.bois>=5&&w.bag.pierre>=2&&w.bag.fibre>=2);
 for(let radius=1;radius<=3;radius++)for(let dx=-radius;dx<=radius;dx++)for(let dz=-radius;dz<=radius;dz++){
  if(Math.max(Math.abs(dx),Math.abs(dz))!==radius)continue;
  const p={x:Math.round(w.player.x)+dx,z:Math.round(w.player.z)+dz};
  if(!canPlace(w,'etabli',p,0).ok)continue;
  assert.ok(place(w,'etabli',p,0).ok);return w.buildings.at(-1)!;
 }
 assert.fail('Aucun emplacement natif établi');
}
export function repriseMarais(s:MaraisSession){
 const raw=saveMaraisSession(s),r=readMaraisSession(raw);assert.ok(r);assert.equal(saveMaraisSession(r),raw);return r;
}
