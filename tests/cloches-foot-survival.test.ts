import {test} from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {newWorld,isWet} from '../src/world.ts';
import * as C from '../src/cloches-session.ts';
import {clochesIsland} from '../src/cloches-island-trial.ts';
import {forgeWarmth,forgeAction,useForge} from '../src/fours.ts';
// Avant le helper, la seule indication de terrain hors poste est le littéral du vrai HUD.
const source=readFileSync(new URL('../src/main.ts',import.meta.url),'utf8');
const legacyFoot=source.match(/learn\?'Calcaire friable · étudie sa trace':'([^']+)'/u)?.[1];
const observe=(s:C.ClochesSession,actionHint?:string):string|null=>{
 const fn=(C as unknown as {clochesFootHint?:(s:C.ClochesSession,actionHint?:string)=>string|null}).clochesFootHint;
 return fn?fn(s,actionHint):s.excursion?.nav.mode==='moored'?(actionHint??legacyFoot??null):null;
};
function shore(seed:number,temperature=27,t=1540){
 const s=newWorld(seed);s.dawn=s.shoalVisited=true;s.t=t;s.region='shoal';
 const berth=s.chart.docks.shoal.berth;
 s.nav={version:1,mode:'sailing',x:berth.x,z:berth.z,heading:0,speed:0,lastDock:'shoal'};
 Object.assign(s.player,berth,{a:0,stamina:20,hp:96,temp:temperature});
 const trip=C.clochesSession(s);trip.seen=true;
 trip.excursion={nav:{version:1,mode:'moored',dock:'shoal'},foot:{...clochesIsland(seed).dock.land},wind:'east'};
 const raw=C.saveClochesSession(trip),resumed=C.readClochesSession(raw);assert.ok(resumed);assert.equal(C.saveClochesSession(resumed),raw);return resumed;
}
const readOnly=(s:C.ClochesSession,actionHint?:string)=>{const before=C.saveClochesSession(s),text=observe(s,actionHint);assert.equal(C.saveClochesSession(s),before);return text;};
for(const seed of [42,233])test('Cloches : la pluie froide réelle à quai n’est pas annoncée au sec '+seed,()=>{
 const s=shore(seed);assert.ok(isWet(s.world.t));assert.deepEqual(forgeWarmth(s),{covered:false,fire:false});
 assert.ok(C.presentationCloches(s)?.action);const before=s.world.player.hp;
 for(let i=0;i<20;i++)C.stepClochesSession(s,.25,{steer:0,throttle:0});
 assert.ok(s.world.player.hp<before);assert.ok(s.world.player.temp<14);
 const hint=readOnly(s);assert.match(hint??'',/Froid · pluie · à découvert/u);assert.match(hint??'',/canot au quai/u);assert.doesNotMatch(hint??'',/Au sec/iu);
});
test('la pluie exposée est lisible avant le seuil froid, la terre sèche ne prétend pas un abri',()=>{
 const warm=shore(42,70),dry=shore(42,70,1000);
 assert.equal(readOnly(warm),'Pluie · à découvert · canot au quai');assert.equal(readOnly(dry),'À terre · canot au quai');
});
test('abri et foyer réellement restaurés : le texte suit la couverture et conserve le geste',()=>{
 const fixture=readFileSync(new URL('./fixtures/fours-abri-neutre.v9.json',import.meta.url),'utf8').trim();
 const s=C.readClochesSession(fixture)!;assert.ok(s);s.world.t=1540;s.world.player.temp=27;
 assert.deepEqual(forgeWarmth(s),{covered:true,fire:false});const work=forgeAction(s)!;assert.equal(work.kind,'light');
 assert.equal(readOnly(s,work.hint),'Froid · à couvert · '+work.hint);
 s.world.bag.bois=1;assert.equal(useForge(s,'light').ok,true);assert.equal(s.world.bag.bois,0);assert.deepEqual(forgeWarmth(s),{covered:true,fire:true});
 assert.equal(readOnly(s),'Froid · foyer abrité · canot au quai');
 for(let i=0;i<12;i++)C.stepClochesSession(s,.25,{steer:0,throttle:0});
 assert.ok(s.world.player.temp>35);assert.equal(readOnly(s),'Foyer abrité · canot au quai');
});
test('le conseil local ne remplace ni indication de métier/craie, ni la barre maritime',()=>{
 const s=shore(233,70,1000),craft='Calcaire friable · étudie sa trace';assert.equal(readOnly(s,craft),craft);
 s.world.t=1540;assert.equal(readOnly(s,craft),'Pluie · à découvert · '+craft);
 assert.equal(C.interactClochesSession(s).ok,true);assert.equal(readOnly(s),null);
 assert.equal(readOnly(C.clochesSession(newWorld(42))),null);
});
