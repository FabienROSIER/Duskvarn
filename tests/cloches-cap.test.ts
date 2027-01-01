import {test} from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import * as C from '../src/cloches-session.ts';
import type {ClochesSession} from '../src/cloches-session.ts';
const {readClochesSession,saveClochesSession,presentationCloches,poseClochesSession,stepClochesSession,interactClochesSession,chooseClochesCap,clochesBarHint}=C;
import {dist} from '../src/world.ts';
import {row,fixtureAvantVeine,fastClochesApproach,journey} from './arpenteur-fixture.ts';
import {trace233} from './fixtures/cloches-rock.ts';
const raw=readFileSync(new URL('./fixtures/cloches-retour-neutre.v8.json',import.meta.url),'utf8');
export const actualReturn=()=>readClochesSession(raw)!;
function stepFor(s:ClochesSession,n:number,steer=0,throttle=0){for(let i=0;i<n;i++)stepClochesSession(s,1/60,{steer,throttle});}
for(const target of ['cloches','goulet'] as const)test('cap explicite '+target+' sur vrai départ v8 : aucune mutation, vraie arrivée et reprise',()=>{
 let s=actualReturn(),v=presentationCloches(s)!;
 assert.equal(saveClochesSession(s),raw);assert.equal(v.cap,'goulet');assert.equal(s.arpentage?.traits.length,2);
 const before=poseClochesSession(s);assert.ok(chooseClochesCap(s,target));v=presentationCloches(s)!;
 assert.equal(v.cap,target);assert.equal(saveClochesSession(s),raw);assert.deepEqual(poseClochesSession(s),before);
 const resumed=actualReturn();assert.equal(presentationCloches(resumed)?.cap,'goulet');
 if(target==='cloches')assert.ok(dist(before,v.target)<3.5);
 else assert.ok(dist(before,v.target)>58);
 row(s,v.target);assert.equal(presentationCloches(s)?.action,true);assert.equal(clochesBarHint(s,true)?.text,'Accoster');assert.equal(clochesBarHint(s,true)?.bearing,false);
 assert.match(interactClochesSession(s).why,target==='cloches'?/Cloches creuses/:/Goulet noir/);assert.equal(s.arpentage?.traits.length,2);assert.equal(s.world.player.hp,100);
 assert.equal(chooseClochesCap(s,'goulet'),false);assert.equal(saveClochesSession(readClochesSession(saveClochesSession(s))!),saveClochesSession(s));
 if(target==='cloches'){assert.ok(interactClochesSession(s).ok);assert.equal(presentationCloches(s)?.cap,'goulet');}
});
test('pivot purement descriptif près de la cale, libellé de destination, aucune direction imposée',()=>{
 const s=actualReturn(),before=poseClochesSession(s),hint=clochesBarHint(s,true)!;
 assert.match(hint.text,/Cap Goulet.*pivote gauche\/droite/);assert.equal(hint.bearing,true);
 assert.match(clochesBarHint(s,false)!.text,/Q\/D ou ←\/→/);assert.equal(saveClochesSession(s),raw);
 // The joystick steers at rest (its rightward input maps to steer=-1 in main.ts).
 stepFor(s,74,-1);assert.equal(dist(before,poseClochesSession(s)),0);assert.match(clochesBarHint(s,true)!.text,/Barre · mouillage du Goulet/);
 stepFor(s,180,0,1);assert.ok(poseClochesSession(s).speed>4);assert.doesNotMatch(clochesBarHint(s,true)!.text,/pivote/);
});
test('côte, froid et accostage sont prioritaires, avant découverte ni cap dévoilé ni sélection',()=>{
 const unknown=trace233();assert.equal(chooseClochesCap(unknown,'cloches'),false);assert.equal(clochesBarHint(unknown,true)?.text,'Barre · mouillage');
 stepFor(unknown,30,0,1);assert.equal(clochesBarHint(unknown,true)?.text,'Roche · longe le bord');assert.equal(clochesBarHint(unknown,true)?.bearing,false);
 const cold=actualReturn();while(cold.world.player.temp>35)stepFor(cold,60);assert.match(clochesBarHint(cold,true)!.text,/^Froid/);assert.doesNotMatch(clochesBarHint(cold,true)!.text,/pivote/);
 const foot=fixtureAvantVeine(42).session;assert.equal(chooseClochesCap(foot,'goulet'),false);assert.equal(clochesBarHint(foot,true),null);
});
test('près de la dent, une cible choisie à travers le relief ne donne pas une fausse flèche',()=>{
 const s=actualReturn();for(const p of [{x:114.1,z:52.35},{x:115.3,z:48.2},{x:110,z:45}])row(s,p);
 assert.equal(chooseClochesCap(s,'cloches'),true);
 const hint=clochesBarHint(s,true)!;assert.equal(hint.bearing,false);assert.match(hint.text,/pivote gauche\/droite/);
 while(s.world.player.temp>35)stepFor(s,60);assert.equal(clochesBarHint(s,true)?.bearing,false);assert.match(clochesBarHint(s,true)!.text,/^Froid/);
});
test('rembarquer au quai précédent reste possible sans changer le cap',()=>{
 const s=actualReturn(),v=presentationCloches(s)!;assert.equal(v.cap,'goulet');
 row(s,v.site.dock.berth);assert.equal(presentationCloches(s)?.cap,'goulet');assert.equal(presentationCloches(s)?.action,true);
 assert.equal(clochesBarHint(s,true)?.bearing,false);assert.match(interactClochesSession(s).why,/Cloches creuses/);
});
test('la fin de la seconde visite neutre au Goulet permet le détour, pas le cap à travers le relief',()=>{
 const raw2=readFileSync(new URL('./fixtures/cloches-goulet-butee.v8.json',import.meta.url),'utf8'),s=readClochesSession(raw2)!;
 assert.equal(saveClochesSession(s),raw2);assert.equal(s.world.player.hp,100);assert.equal(s.world.player.temp,18);
 assert.equal(clochesBarHint(s,true)?.bearing,false);assert.equal(clochesBarHint(s,true)?.text,'Froid · cherche un passage');
 const dock=presentationCloches(s)!.target;
 // A real, counterexample route from the second neutral export, not a relocation of the boat.
 for(const p of [{x:130,z:12},{x:124,z:8},{x:124,z:-1.4355},dock])row(s,p);
 assert.equal(presentationCloches(s)?.action,true);assert.match(interactClochesSession(s).why,/Goulet noir/);assert.equal(s.world.player.hp,100);assert.equal(s.world.player.temp,18);assert.equal(s.arpentage?.traits.length,2);
});

for(const seed of [42,233])for(const destination of ['cloches','goulet'] as const)test('approche réelle trop rapide : ralentir avant accoster '+seed+' '+destination,()=>{
 let {session:s,target}=fastClochesApproach(seed,destination);
 const before=saveClochesSession(s),bag={...s.world.bag};
 assert.equal(presentationCloches(s)?.action,false);
 assert.equal(interactClochesSession(s).ok,false);assert.equal(saveClochesSession(s),before);
 s=readClochesSession(before)!;assert.equal(saveClochesSession(s),before);
 assert.deepEqual(clochesBarHint(s,true),{text:'Ralentis pour accoster',bearing:false});
 assert.deepEqual(clochesBarHint(s,false),{text:'Ralentis pour accoster',bearing:false});
 if(destination==='cloches')assert.equal(s.seen,undefined);
 for(let i=0;i<180&&!presentationCloches(s)?.action;i++)stepFor(s,1);
 assert.ok(dist(poseClochesSession(s),target)<2.55);
 assert.deepEqual(clochesBarHint(s,true),{text:'Accoster',bearing:false});
 assert.ok(interactClochesSession(s).ok);
 assert.deepEqual(s.world.bag,bag);assert.equal(s.world.died,0);
 assert.equal(C.whereClochesSession(s).kind,'land');
 assert.equal(saveClochesSession(readClochesSession(saveClochesSession(s))!),saveClochesSession(s));
});

test('à vitesse de départ, le cap reste actif près du quai des Cloches',()=>{
 const s=journey(42).session;assert.ok(interactClochesSession(s).ok);
 stepFor(s,22,0,1);const v=presentationCloches(s)!;
 assert.ok(Math.abs(v.boat.speed)>.7&&dist(v.boat,v.site.dock.berth)<2.55);
 assert.equal(v.action,false);
 assert.doesNotMatch(clochesBarHint(s,true)!.text,/ralentis/i);
});
