import assert from 'node:assert/strict';
import * as w from '../src/world.ts';
import * as c from '../src/cloches-session.ts';
import {matinSansHache} from './cap-camp-fixture.ts';
import {marcher} from './premiere-nuit-fixture.ts';
import {row} from './arpenteur-fixture.ts';
const calm={x:0,z:0};
const assertAct=(r:ReturnType<typeof c.interactClochesSession>|ReturnType<typeof w.act>)=>assert.ok(typeof r!=='string'&&r.ok,JSON.stringify(r));
function sprintTo(s:w.State,p:w.P,range:number){
 let stuck=0,shift=0,side=1;
 for(let i=0;i<1200;i++){
  const gap=w.dist(s.player,p);if(gap<=range)return;
  if(stuck>6&&i%18===0){shift=side*Math.min(1.62,Math.abs(shift)+.48);side*=-1;}
  if(stuck===0&&i%20===0)shift*=.36;
  const a=shift+Math.atan2(p.x-s.player.x,p.z-s.player.z);w.step(s,1/30,{x:Math.sin(a),z:Math.cos(a)},true);
  stuck=w.dist(s.player,p)<gap-.008?Math.max(0,stuck-1):stuck+1;
 }
 assert.fail('course native vers le quai non aboutie');
}
export function clochesSouffleFixture(seed:number){
 // One true native expedition, no assignment to time, inventory, vitals or pose.
 const s=matinSansHache(seed),berries=s.nodes.find(n=>n.kind==='baies'&&n.id.startsWith('start-'));assert.ok(berries);
 marcher(s,berries,2.1);assert.equal(w.reach(s)?.id,berries.id);assert.ok(w.gather(s).ok);assert.equal(s.bag.baies,1);
 marcher(s,{x:s.shelter.x+10,z:s.shelter.z+12},1);marcher(s,{x:22,z:-9},1);marcher(s,s.chart.docks.home.land,1.3);assert.ok(w.choosePassage(s,'chenal').ok);assertAct(w.act(s));assert.ok(w.atSea(s));
 for(let i=0;i<4600;i++){
  const v=w.voyageStatus(s),b=w.boatPose(s);if(v.action==='dock'){assertAct(w.act(s));break;}
  const a=Math.atan2(v.target.x-b.x,v.target.z-b.z)-b.heading,d=Math.atan2(Math.sin(a),Math.cos(a)),g=w.dist(b,v.target);
  w.step(s,1/60,calm,false,{steer:Math.max(-1,Math.min(1,d*2.9)),throttle:Math.abs(d)>.58||v.action==='slow'||v.targetKind==='mouillage'&&g<1.6?0:g<6?.42:1});
 }
 assert.equal(s.region,'shoal');assert.equal(w.atSea(s),false);const dock=s.chart.docks.shoal;
 sprintTo(s,s.shoal.lee,1);sprintTo(s,dock.land,1.3);assert.equal(w.footInteraction(s).kind,'boat');assert.ok(s.player.stamina>45&&s.player.stamina<60);
 const ordinary=w.serialize(s),stamina=s.player.stamina,session=c.clochesSession(s);assertAct(c.interactClochesSession(session));
 const x=110+(seed%2===0?0:4),bypass={x:dock.berth.x-12,z:dock.berth.z},south={x:bypass.x,z:40},side=seed===42?-1:1,cap={x:x+side*3.1,z:54.9},berth={x,z:57.3};
 [bypass,south,{x,z:40},{x,z:46}].forEach(p=>row(session,p));assert.equal(c.interactClochesSession(session).why,'Tu prends la passe.');[{x:x+side*4.1,z:48.2},cap,berth].forEach(p=>row(session,p));assertAct(c.interactClochesSession(session));
 assert.equal(c.whereClochesSession(session).region,'cloches');assert.equal(session.world.player.stamina,stamina);assert.equal(session.world.bag.baies,1);assert.equal(session.world.died,0);
 const raw=c.saveClochesSession(session),resumed=c.readClochesSession(raw);assert.ok(resumed);assert.equal(c.saveClochesSession(resumed),raw);
 return {raw,ordinary,dock,x,bypass,south,side,cap};
}
export function clochesSouffleRetour(s:c.ClochesSession,f:ReturnType<typeof clochesSouffleFixture>){
 assert.equal(c.presentationCloches(s)?.atSea,true);
 [f.cap,{x:f.x+f.side*4.1,z:52.35},{x:f.x,z:40},f.south,f.bypass,f.dock.berth].forEach(p=>row(s,p));assertAct(c.interactClochesSession(s));
 assert.equal(c.whereClochesSession(s).region,'shoal');assert.equal(c.presentationCloches(s),null);
}
