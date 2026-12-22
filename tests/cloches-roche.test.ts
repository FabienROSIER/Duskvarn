import {test} from 'node:test';
import assert from 'node:assert/strict';
import {trace233} from './fixtures/cloches-rock.ts';
import {presentationCloches,saveClochesSession,readClochesSession,stepClochesSession,type ClochesSession} from '../src/cloches-session.ts';

import {act,newWorld,restore,serialize,step} from '../src/world.ts';
import {clochesSession} from '../src/cloches-session.ts';
const idle={steer:0,throttle:0},forward={steer:0,throttle:1},reverse={steer:0,throttle:-1};
function run(s:ClochesSession,frames:number,helm:{steer:number;throttle:number}){
 for(let f=0;f<frames;f++)stepClochesSession(s,1/60,helm);
}
test('trace 233 : plusieurs rames refusées par le vrai relief puis signal et relâchement',()=>{
 const s=trace233(),initial=presentationCloches(s)!.boat;
 run(s,12,forward);
 assert.deepEqual(presentationCloches(s)!.boat,initial);
 assert.equal(presentationCloches(s)!.rockAhead,false,'ne pas déclencher sur une impulsion isolée');
 run(s,18,forward);
 assert.deepEqual(presentationCloches(s)!.boat,initial);
 assert.equal(presentationCloches(s)!.rockAhead,true);
 const raw=saveClochesSession(s);
 assert.doesNotMatch(raw,/rock|roche/);
 assert.equal(presentationCloches(readClochesSession(raw)!)!.rockAhead,false);
 run(s,1,idle);
 assert.equal(presentationCloches(s)!.rockAhead,false);
});
test('les mêmes commandes en eau libre, au démarrage ou en recul ne signalent pas une roche',()=>{
 const drift=trace233();
 run(drift,30,idle);assert.equal(presentationCloches(drift)!.rockAhead,false);
 run(drift,30,reverse);assert.equal(presentationCloches(drift)!.rockAhead,false);
 const open=trace233(),e=open.excursion!;
 assert.ok(e.nav.mode==='sailing');e.nav={...e.nav,x:115.7,z:54.72,heading:Math.atan2(-1.7,2.58)};
 const start=presentationCloches(open)!.boat;
 run(open,30,forward);
 assert.ok(Math.hypot(presentationCloches(open)!.boat.x-start.x,presentationCloches(open)!.boat.z-start.z)>.2);
 assert.equal(presentationCloches(open)!.rockAhead,false);
});
test('reprise de cap dès qu’un vrai déplacement suit la butée',()=>{
 const s=trace233();
 run(s,30,forward);assert.equal(presentationCloches(s)!.rockAhead,true);
 const e=s.excursion!;assert.ok(e.nav.mode==='sailing');
 // Steer while keeping forward input held; the hint must not stick after sliding west.
 let n=0,j=0;
 for(;n<70;n++){
  const before=presentationCloches(s)!.boat;
  run(s,1,{steer:n<23?-1:0,throttle:1});
  const after=presentationCloches(s)!;
  if(Math.hypot(before.x-after.boat.x,before.z-after.boat.z)>0){j++;assert.equal(after.rockAhead,false);}
 }
 assert.ok(j>0);
});

test('l’ancienne mer reste identique octet pour octet',()=>{
 const world=newWorld(42);world.t=1050;world.dawn=true;Object.assign(world.player,world.chart.docks.home.land);
 assert.equal((act(world) as {ok:boolean}).ok,true);
 const historical=restore(serialize(world))!,wrapped=clochesSession(restore(serialize(world))!);
 for(let i=0;i<80;i++){
  step(historical,1/60,{x:0,z:0},false,forward);run(wrapped,1,forward);
 }
 assert.equal(presentationCloches(wrapped),null);
 assert.equal(saveClochesSession(wrapped),serialize(historical));
});

test('un accostage vraiment possible garde la priorité sur le conseil local',()=>{
 const s=trace233(),e=s.excursion!;assert.ok(e.nav.mode==='sailing');
 const dock=presentationCloches(s)!.site.dock.berth;
 e.nav={...e.nav,...dock,heading:Math.PI,speed:0};
 e.rockPress=.35;
 const p=presentationCloches(s)!;
 assert.equal(p.action,true);
 assert.equal(p.rockAhead,false);
});
