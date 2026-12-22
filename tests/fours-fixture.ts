import assert from 'node:assert/strict';
import {journey,row,walkCloches,returnRivage,type ChalkJourney} from './arpenteur-fixture.ts';
import {stepClochesSession,saveClochesSession,readClochesSession,interactClochesSession,presentationCloches,type ClochesSession} from '../src/cloches-session.ts';
import {forgeSites,forgeAction,ferrureSupports,ferrureStock,canPlaceFerrure} from '../src/fours.ts';
import {chalkSite,drawChalk,alignChalk} from '../src/arpenteur.ts';
import {canPlace,dist,choosePassage,atSea,boatPose,voyageStatus,step,reach,gather,type State,type P} from '../src/world.ts';
import {marcher,avancer} from './premiere-nuit-fixture.ts';

export function resumeFours(s:ClochesSession){const raw=saveClochesSession(s),r=readClochesSession(raw);assert.ok(r);assert.equal(saveClochesSession(r),raw);return r;}
export function harvestFoursAtHome(s:State,kind:'bois'|'fibre',amount:number){while(s.bag[kind]<amount){const n=s.nodes.find(n=>n.kind===kind&&n.left>0&&n.id.startsWith('start-'));assert.ok(n,kind);marcher(s,n,2.1);assert.equal(reach(s)?.id,n.id);assert.ok(gather(s).ok);avancer(s,.1);}}
export function sailFoursToGoulet(s:ClochesSession){const w=s.world;assert.equal(w.region,'home');marcher(w,{x:w.shelter.x+10,z:w.shelter.z+12},1);marcher(w,{x:22,z:-9},1);marcher(w,w.chart.docks.home.land,1.3);assert.ok(choosePassage(w,'chenal').ok);assert.ok(interactClochesSession(s).ok);assert.ok(atSea(w));
 for(let i=0;i<4600;i++){const v=voyageStatus(w),b=boatPose(w);if(v.action==='dock'){assert.ok(interactClochesSession(s).ok);assert.equal(w.region,'shoal');assert.equal(atSea(w),false);return;}const a=Math.atan2(v.target.x-b.x,v.target.z-b.z)-b.heading,d=Math.atan2(Math.sin(a),Math.cos(a)),g=dist(b,v.target);stepClochesSession(s,1/60,{steer:Math.max(-1,Math.min(1,d*2.9)),throttle:Math.abs(d)>.58||v.action==='slow'||v.targetKind==='mouillage'&&g<1.6?0:g<6?.42:1});}assert.fail('Cale inaccessible');}
export function sailFoursBackCloches(s:ClochesSession,route:ChalkJourney){const {dock,bypass,south,side,x,cap}=route;assert.equal(s.world.region,'shoal');assert.ok(interactClochesSession(s).ok);[bypass,south,{x,z:40},{x,z:46}].forEach(p=>row(s,p));assert.equal(interactClochesSession(s).why,'Tu prends la passe.');[{x:x+side*4.1,z:48.2},cap,{x,z:57.3}].forEach(p=>row(s,p));assert.ok(interactClochesSession(s).ok);return s;}


/** Approach the two real solid bodies from their free side; keep the lane between them open. */
export function approachFoursPost(s:ClochesSession,kind:NonNullable<ReturnType<typeof forgeAction>>['kind']){
 const t=forgeSites(s.world.seed);
 if(kind==='heat')return walkCloches(s,{x:t.four.x-1.22,z:t.four.z},.10);
 if(kind==='form')return walkCloches(s,{x:t.enclume.x,z:t.enclume.z-1.08},.10);
 if(kind==='shelter'||kind==='light'){
   const lane={x:t.four.x-1.4,z:t.enclume.z-1.1};
   // On a first approach from the working area use the free strip between the two solid bodies.
   if(presentationCloches(s)!.player.z<t.abri.z-1.6){walkCloches(s,lane,.12);walkCloches(s,{x:lane.x,z:t.abri.z-1.6},.12);}
   return walkCloches(s,t.abri,.45);
 }
 return walkCloches(s,kind==='latte'?t.latte:t.tas,.45);
}
export function retourFoursRivage(route:ChalkJourney){const s=route.session,t=forgeSites(s.world.seed);if(presentationCloches(s)!.player.z>t.four.z-2){const lane={x:t.four.x-1.4,z:t.four.z-2};walkCloches(s,lane,.12);}return returnRivage(route);}

/** All snapshots from one real session, no inventory, weather, pose or flag assigned. Each is just
 * before the named real button. The final session deliberately keeps the pair, next to the abri. */
export function fixtureEtapesFours(seed:number,withSurvey=false){
 const route=journey(seed),sites=forgeSites(seed);let session=route.session;
 if(withSurvey){walkCloches(session,chalkSite(seed),.45);assert.ok(interactClochesSession(session).ok);assert.ok(session.arpentage);assert.ok(drawChalk(session,presentationCloches(session)!.player,.45).ok);}
 walkCloches(session,{x:sites.four.x,z:sites.latte.z-2},.8);
 const rawAt=(site:P,kind:NonNullable<ReturnType<typeof forgeAction>>['kind'])=>{
  approachFoursPost(session,kind);const action=forgeAction(session);assert.equal(action?.kind,kind);assert.ok(action?.ready,action?.hint);
  return saveClochesSession(session);
 };
 const act=()=>{assert.ok(interactClochesSession(session).ok);session=resumeFours(session);};
 const latte=rawAt(sites.latte,'latte');act();assert.equal(session.world.bag.bois,1);
 const tas=rawAt(sites.tas,'prepare');act();
 const four=rawAt(sites.four,'heat');assert.equal(session.ferrage?.work,'cold');assert.equal(session.world.bag.bois,1);act();
 const enclume=rawAt(sites.enclume,'form');assert.equal(session.ferrage?.work,'prepared');assert.equal(session.world.bag.bois,0);act();
 const abri=rawAt(sites.abri,'shelter');assert.equal(ferrureStock(session),1);
 return {...route,session,sites,latte,tas,four,enclume,abri};
}

/** A genuine return, resource collection and second sailing to the slope. The normal integer-grid
 * fixture needs 3 quarter-turns R on 42, 1 on 233; the optional survey fixture aligns both to 135°. */
export function fixtureMurFerrure(seed:number,withSurvey=false){
 const stages=fixtureEtapesFours(seed,withSurvey),s=retourFoursRivage(stages);harvestFoursAtHome(s.world,'bois',3);harvestFoursAtHome(s.world,'fibre',1);sailFoursToGoulet(s);
 const point=withSurvey?(seed===42?{x:145.99,z:5.06}:{x:145.4,z:12.17}):(seed===42?{x:146,z:5}:{x:145,z:12});
 const orientation=withSurvey||seed===42?3*Math.PI/4:Math.PI/4;
 marcher(s.world,s.world.shoal.plateau,.6);
 if(withSurvey){marcher(s.world,point,1.05);assert.ok(drawChalk(s,point,orientation).ok);}
 const stand={x:point.x-2,z:point.z-2.5};marcher(s.world,stand,.25);
 for(let i=0;i<200;i++){const p=s.world.player,L=dist(p,point);if(L<=2.81)break;step(s.world,1/60,{x:(point.x-p.x)/L,z:(point.z-p.z)/L});}
 const p=s.world.player,front={x:Math.round(p.x+Math.sin(p.a)*2.8),z:Math.round(p.z+Math.cos(p.a)*2.8)};
 assert.ok(dist(p,point)>2.6&&dist(p,point)<3.05);assert.equal(canPlace(s.world,'mur',point,orientation).why,'Un pied du mur ne touche pas le sol');
 assert.ok(canPlaceFerrure(s,point,orientation).ok);assert.ok(ferrureSupports(s.world,point,orientation).ok);
 if(withSurvey){const aligned=alignChalk(s,'mur',front);assert.ok(aligned);assert.deepEqual(aligned.point,point);assert.equal(aligned.angle,orientation);assert.equal(aligned.check.ok,false);}
 else assert.deepEqual(front,point);
 return {raw:saveClochesSession(s),point,orientation,front,session:s,stages};
}
