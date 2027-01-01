import assert from 'node:assert/strict';
import {dist,boatPose,voyageStatus,atSea,canPlace,step,reach,gather,type P} from '../src/world.ts';
import {clochesSession,saveClochesSession,readClochesSession,interactClochesSession,stepClochesSession,poseClochesSession,presentationCloches,type ClochesSession} from '../src/cloches-session.ts';
import {chalkSite,chalkAvailable,learnChalk,drawChalk,canDrawChalk} from '../src/arpenteur.ts';
import {premierAccostage} from './defile-fixture.ts';
import {marcher,avancer} from './premiere-nuit-fixture.ts';
const idle={throttle:0,steer:0};
export function row(s:ClochesSession,p:{x:number;z:number}){
 for(let i=0;i<8000;i++){
  const h=poseClochesSession(s),dx=p.x-h.x,dz=p.z-h.z,L=Math.hypot(dx,dz);
  if(L<.87&&Math.abs(h.speed)<.35)return;
  const a=Math.atan2(dx,dz)-h.heading,delta=Math.atan2(Math.sin(a),Math.cos(a));
  stepClochesSession(s,1/60,{steer:Math.max(-1,Math.min(1,delta*3)),throttle:Math.abs(delta)<.3&&L>.74?Math.min(.75,L*.48):0});
 }
 assert.fail('trajet bloqué vers '+JSON.stringify(p)+' depuis '+JSON.stringify(poseClochesSession(s)));
}
export function walkCloches(s:ClochesSession,p:{x:number;z:number},gap=.4){
 for(let i=0;i<1500;i++){const f=presentationCloches(s)!.player,L=dist(f,p);if(L<gap)return;stepClochesSession(s,1/60,idle,{x:(p.x-f.x)/L,z:(p.z-f.z)/L});}
 assert.fail('marche aux Cloches bloquée');
}
export function journey(seed:number,basic=false){
 let early:ClochesSession|undefined;const w=premierAccostage(seed,basic?world=>{early=clochesSession(world);assert.ok(drawChalk(early,world.player,0).ok);}:undefined);const s=early??clochesSession(w);
 assert.equal(learnChalk(s).ok,false);const dock=s.world.chart.docks.shoal,x=110+(seed%2===0?0:4),bypass={x:dock.berth.x-12,z:dock.berth.z},south={x:bypass.x,z:40},side=seed===42?-1:1,cap={x:x+side*3.1,z:54.9},berth={x,z:57.3};
 assert.ok(interactClochesSession(s).ok);[bypass,south,{x,z:40},{x,z:46}].forEach(p=>row(s,p));
 assert.equal(interactClochesSession(s).why,'Tu prends la passe.');[{x:x+side*4.1,z:48.2},cap,berth].forEach(p=>row(s,p));
 assert.ok(interactClochesSession(s).ok);assert.equal(s.seen,true);assert.equal(chalkAvailable(s),false);
 return {session:s,dock,cap,side,x,bypass,south};
}

export type ChalkJourney=ReturnType<typeof journey>;
/** Real arrival and on-foot movement, no changes to inventory/time/positions outside the game's engine. */
export function fixtureAvantVeine(seed:number){const route=journey(seed);walkCloches(route.session,chalkSite(seed),.6);assert.ok(chalkAvailable(route.session));return route;}
export function returnRivage(route:ChalkJourney):ClochesSession{
 const {session:s,dock,cap,side,x,bypass,south}=route;
 const foot=presentationCloches(s)!.site.dock.land;walkCloches(s,foot);assert.ok(interactClochesSession(s).ok);
 [cap,{x:x+side*4.1,z:52.35},{x,z:40},south,bypass,dock.berth].forEach(p=>row(s,p));assert.ok(interactClochesSession(s).ok);
 assert.equal(s.world.region,'shoal');assert.ok(interactClochesSession(s).ok);
 for(let i=0;i<4600;i++){const v=voyageStatus(s.world),b=boatPose(s.world);if(v.action==='dock'){assert.ok(interactClochesSession(s).ok);break;}const a=Math.atan2(v.target.x-b.x,v.target.z-b.z)-b.heading,d=Math.atan2(Math.sin(a),Math.cos(a)),g=dist(b,v.target);stepClochesSession(s,1/60,{steer:Math.max(-1,Math.min(1,d*2.9)),throttle:Math.abs(d)>.58||v.action==='slow'||v.targetKind==='mouillage'&&g<1.6?0:g<6?.42:1});}
 assert.equal(s.world.region,'home');assert.equal(atSea(s.world),false);return s;
}
export function candidateFoyer(s:ClochesSession):P{
 marcher(s.world,{x:s.world.shelter.x+10,z:s.world.shelter.z+12},1);
 for(const dx of [-2,-1,0,1,2])for(const dz of [-2,-1,0,1,2]){const p={x:Math.round(s.world.player.x+dx),z:Math.round(s.world.player.z+dz)};if(dist(p,s.world.player)<=1.4&&canPlace(s.world,'feu',p).why.startsWith('Il faut')&&canDrawChalk(s,p,.45).ok)return p;}
 assert.fail('emplacement sec de préparation inaccessible');
}
export function fixtureRivageApresApprentissage(seed:number){
 const route=fixtureAvantVeine(seed);assert.ok(interactClochesSession(route.session).ok);assert.ok(drawChalk(route.session,presentationCloches(route.session)!.player,.45).ok);
 const session=returnRivage(route),point=candidateFoyer(session);return {session,point};
}

/** An actual survey followed by resource gathering, positioned with normal walking and heading.
 * The two snapshots are branches in time of one carnet: no assigned player pose or inventory. */
export function fixtureProjetArpenteur(seed:number){
 const {session:s,point}=fixtureRivageApresApprentissage(seed),orientation=.45;assert.ok(drawChalk(s,point,orientation).ok);
 const stand={x:point.x,z:point.z+3.5};
 function face(s:ClochesSession){
   marcher(s.world,stand,.25);
   for(let i=0;i<200;i++){const p=s.world.player,L=dist(p,point);if(L<=2.81)break;step(s.world,1/60,{x:(point.x-p.x)/L,z:(point.z-p.z)/L});}
   const p=s.world.player,front={x:Math.round(p.x+Math.sin(p.a)*2.8),z:Math.round(p.z+Math.cos(p.a)*2.8)};
   assert.ok(dist(p,point)>2.6&&dist(p,point)<3.05);assert.ok(dist(front,point)<=1.3);return front;
 }
 const frontBefore=face(s),avant=saveClochesSession(s);assert.equal(canPlace(s.world,'feu',point).ok,false);
 const ready=readClochesSession(avant)!;assert.ok(ready);
 for(const kind of ['bois','pierre'] as const){while(ready.world.bag[kind]<3){const node=ready.world.nodes.find(n=>n.kind===kind&&n.left>0&&n.id.startsWith('start-'))!;assert.ok(node);marcher(ready.world,node,2.1);assert.equal(reach(ready.world)?.id,node.id);assert.ok(gather(ready.world).ok);avancer(ready.world,.1);}}
 const frontAfter=face(ready),apres=saveClochesSession(ready);assert.ok(canPlace(ready.world,'feu',point,orientation).ok);
 return {avant,apres,point,orientation,frontBefore,frontAfter};
}

/** Actual helm approach, without assigning a pose, speed, time or inventory. */
export function fastClochesApproach(seed:number,destination:'cloches'|'goulet'){
 let s:ClochesSession,target:P;
 if(destination==='cloches'){
  s=clochesSession(premierAccostage(seed));
  const dock=s.world.chart.docks.shoal,x=110+(seed%2===0?0:4),side=seed%2===0?-1:1,bypass={x:dock.berth.x-12,z:dock.berth.z};
  assert.ok(interactClochesSession(s).ok);
  [bypass,{x:bypass.x,z:40},{x,z:40},{x,z:46}].forEach(p=>row(s,p));
  assert.equal(interactClochesSession(s).why,'Tu prends la passe.');
  [{x:x+side*4.1,z:48.2},{x:x+side*3.1,z:54.9}].forEach(p=>row(s,p));
  target=presentationCloches(s)!.site.dock.berth;
 }else{
  const r=journey(seed);s=r.session;assert.ok(interactClochesSession(s).ok);
  [r.cap,{x:r.x+r.side*4.1,z:52.35},{x:r.x,z:40},r.south,r.bypass].forEach(p=>row(s,p));
  target=r.dock.berth;
 }
 for(let i=0;i<1000;i++){
  const h=poseClochesSession(s),d=dist(h,target),a=Math.atan2(target.x-h.x,target.z-h.z)-h.heading,delta=Math.atan2(Math.sin(a),Math.cos(a));
  if(d<=2.55&&Math.abs(h.speed)>1.9){assert.equal(presentationCloches(s)!.action,false);return {session:s,target};}
  stepClochesSession(s,1/60,{steer:Math.max(-1,Math.min(1,delta*3.1)),throttle:Math.abs(delta)<.3?1:0});
 }
 assert.fail('Approche rapide non atteinte');
}
