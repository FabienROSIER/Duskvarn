import {test} from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import * as w from '../src/world.ts';
import * as c from '../src/cloches-session.ts';
import {forgeWarmth,forgeAction,forgeSites} from '../src/fours.ts';
import {walkCloches} from './arpenteur-fixture.ts';
import {clochesSouffleFixture,clochesSouffleRetour} from './cloches-souffle-fixture.ts';
const idle={steer:0,throttle:0},calm={x:0,z:0};
function read(raw:string){const s=c.readClochesSession(raw);assert.ok(s);assert.equal(c.saveClochesSession(s),raw);return s;}
function tick(s:c.ClochesSession,n=20,dt=.25){for(let i=0;i<n;i++)c.stepClochesSession(s,dt,idle);}
const close=(a:number,b:number)=>assert.ok(Math.abs(a-b)<1e-8,`${a} !== ${b}`);
const cap=(x:number)=>Math.min(100,x);
const fixtures=new Map<number,ReturnType<typeof clochesSouffleFixture>>();function fixture(seed:number){if(!fixtures.has(seed))fixtures.set(seed,clochesSouffleFixture(seed));return fixtures.get(seed)!;}
for(const seed of [42,233]){
 test(`Cloches souffle : vraie traversée, cinq secondes à terre comme au Goulet ${seed}`,()=>{
  const f=fixture(seed),s=read(f.raw),ordinary=w.restore(f.ordinary)!,before=s.world.player.stamina,t=s.world.t,p=c.presentationCloches(s)!.player,bag={...s.world.bag};
  for(let i=0;i<20;i++)w.step(ordinary,.25,calm);tick(s);
  close(s.world.t-t,5);close(s.world.player.stamina,cap(before+45));close(s.world.player.stamina,ordinary.player.stamina);
  assert.deepEqual(c.presentationCloches(s)!.player,p);assert.deepEqual(s.world.bag,bag);assert.equal(s.world.meal,0);assert.equal(s.world.died,0);read(c.saveClochesSession(s));
 });
 test(`Cloches souffle : marche jusqu'aux Fours et vraie latte sans coût d'endurance ajouté ${seed}`,()=>{
  const s=read(fixture(seed).raw),t=s.world.t,before=s.world.player.stamina,site=forgeSites(seed).latte,p=c.presentationCloches(s)!.player;
  walkCloches(s,site,.5);assert.equal(forgeAction(s)?.kind,'latte');assert.ok(w.dist(c.presentationCloches(s)!.player,p)>1);
  close(s.world.player.stamina,cap(before+9*(s.world.t-t)));
  const after=s.world.player.stamina,wood=s.world.bag.bois,action=c.interactClochesSession(s);assert.ok(action.ok);
  assert.equal(s.world.player.stamina,after);assert.equal(s.world.bag.bois,wood+1);tick(s);close(s.world.player.stamina,cap(after+45));read(c.saveClochesSession(s));
 });
 test(`Cloches souffle : vraie baie cueillie, repas G accélère à 16/s sans deuxième débit ${seed}`,()=>{
  const s=read(fixture(seed).raw),before=s.world.player.stamina,t=s.world.t,oldBag={...s.world.bag};
  assert.ok(w.eat(s.world,c.presentationCloches(s)!.atSea).ok);close(s.world.player.stamina,cap(before+22));assert.equal(s.world.meal,55);assert.deepEqual(s.world.bag,{...oldBag,baies:oldBag.baies-1});
  tick(s,1);close(s.world.player.stamina,cap(before+22+4));assert.equal(s.world.meal,54.75);tick(s,19);
  close(s.world.player.stamina,cap(before+22+80));close(s.world.t-t,5);assert.equal(s.world.meal,50);assert.deepEqual(s.world.bag,{...oldBag,baies:oldBag.baies-1});read(c.saveClochesSession(s));
 });
 test(`Cloches souffle : mer inchangée, retour réel Goulet recharge terre seule ${seed}`,()=>{
  const f=fixture(seed),s=read(f.raw),before=s.world.player.stamina,t=s.world.t,bag={...s.world.bag};
  const launch=c.interactClochesSession(s);assert.ok(launch.ok);assert.ok(c.presentationCloches(s)?.atSea);const raw=c.saveClochesSession(s);
  assert.equal(w.eat(s.world,c.presentationCloches(s)!.atSea).ok,false);assert.equal(c.saveClochesSession(s),raw);tick(s);assert.equal(s.world.player.stamina,before);close(s.world.t-t,5);assert.deepEqual(s.world.bag,bag);
  clochesSouffleRetour(s,f);assert.equal(s.world.player.stamina,before);assert.equal(w.atSea(s.world),false);tick(s);close(s.world.player.stamina,cap(before+45));assert.deepEqual(s.world.bag,bag);read(c.saveClochesSession(s));
  const meal=read(f.raw);assert.ok(w.eat(meal.world,false).ok);const ate=meal.world.player.stamina;assert.ok(c.interactClochesSession(meal).ok);tick(meal);assert.equal(meal.world.player.stamina,ate);assert.equal(meal.world.meal,50);
 });
}
const savedShelter=readFileSync(new URL('./fixtures/fours-abri-neutre.v9.json',import.meta.url),'utf8').trim();
for(const [weather,t] of [['sec',1040],['pluie',1540],['nuit',1780]] as const)test(`Cloches souffle : vrai abri et expiration à la frontière de pas (${weather})`,()=>{
 const s=read(savedShelter);s.world.t=t;s.world.player.stamina=20;s.world.player.temp=60;s.world.player.hp=90;s.world.meal=.5;
 assert.deepEqual(forgeWarmth(s),{covered:true,fire:false});tick(s,1);close(s.world.player.stamina,24);assert.equal(s.world.meal,.25);tick(s,1);close(s.world.player.stamina,26.25);assert.equal(s.world.meal,0);close(s.world.t-t,.5);close(s.world.player.temp,61.4);assert.equal(s.world.player.hp,90);
});
test('Cloches souffle : plafond 100, délai nul/invalide et ancienne reprise passive inchangée',()=>{
 const s=read(savedShelter);s.world.player.stamina=99;s.world.meal=0;const raw=c.saveClochesSession(s);tick(s,1,0);tick(s,1,-1);tick(s,1,NaN);tick(s,1,Infinity);assert.equal(c.saveClochesSession(s),raw);
 tick(s,1,4);assert.equal(s.world.player.stamina,100);assert.equal(s.world.t-JSON.parse(raw).t,.25);tick(s);assert.equal(s.world.player.stamina,100);read(c.saveClochesSession(s));
});
test('Cloches souffle : froid exposé réel, dommages et mort native gardent leurs valeurs',()=>{
 const s=read(fixture(42).raw);s.world.t=1540;s.world.player.temp=27;s.world.player.hp=96;s.world.player.stamina=20;
 assert.deepEqual(forgeWarmth(s),{covered:false,fire:false});tick(s);close(s.world.player.stamina,65);close(s.world.player.temp,9);close(s.world.player.hp,91.8);assert.equal(s.world.died,0);
 s.world.player.hp=.5;s.world.player.temp=5;const deaths=s.world.died;tick(s,1);assert.equal(s.world.died,deaths+1);assert.equal(s.world.player.hp,85);assert.equal(s.world.player.temp,62);assert.equal(s.world.player.stamina,90);assert.deepEqual(s.excursion!.foot,c.presentationCloches(s)!.site.dock.land);read(c.saveClochesSession(s));
});
