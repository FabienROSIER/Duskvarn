import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import * as W from '../src/world.ts';
import {BASIC_SURVEY_CAPABILITY,drawChalk,eraseChalk,chalkVisible} from '../src/arpenteur.ts';
import {clochesSession,saveClochesSession,readClochesSession,futureClochesSession} from '../src/cloches-session.ts';
import {readCarnetBytes} from '../src/carnets-accueil.ts';
import {readNativeMassifCampSave,saveExpedition} from '../src/expedition-save.ts';

test('repère de Rivage + établi I après connaissance : compose les deux capacités exactes',()=>{
 const s=clochesSession(W.newWorld(42)),p={...s.world.player},w=s.world;
 assert.ok(drawChalk(s,p,.2).ok);const marks=structuredClone(chalkVisible(s));
 w.t=1010;w.axe=true;w.bag={bois:40,pierre:20,fibre:20,baies:2};
 w.atelier={...W.stock(w),bench2:true};
 Object.assign(w.player,{x:-1,z:10});W.discover(w);
 assert.ok(W.place(w,'etabli',{x:-2,z:11},0).ok);assert.equal(w.buildings.at(-1)?.benchBasic,true);
 const raw=saveClochesSession(s),j=JSON.parse(raw);
 assert.equal(j.version,8);assert.equal(j.cloches.prior,6);
 assert.ok(j.requires.includes(BASIC_SURVEY_CAPABILITY));assert.equal(j.requires.at(-1),W.WORKBENCH_LOCAL_CAPABILITY);
 assert.equal(j.requires.indexOf(BASIC_SURVEY_CAPABILITY),j.requires.length-2);
 assert.equal(futureClochesSession(raw),false);
 const restored=readClochesSession(raw)!;assert.ok(restored);assert.equal(saveClochesSession(restored),raw);assert.deepEqual(restored.arpentage?.traits,marks);
 for(const token of [BASIC_SURVEY_CAPABILITY,W.WORKBENCH_LOCAL_CAPABILITY]){
  const edited=JSON.parse(raw);edited.requires=edited.requires.filter((t:string)=>t!==token);assert.equal(readClochesSession(JSON.stringify(edited)),null);
 }
 const edited=JSON.parse(raw);const k=edited.requires.length;[edited.requires[k-1],edited.requires[k-2]]=[edited.requires[k-2],edited.requires[k-1]];
 assert.equal(readClochesSession(JSON.stringify(edited)),null);
 Object.assign(restored.world.player,p);assert.ok(eraseChalk(restored,p).ok);
 const clean=saveClochesSession(restored);assert.equal(JSON.parse(clean).version,8);
 assert.deepEqual(JSON.parse(clean).requires,j.requires);assert.equal(saveClochesSession(readClochesSession(clean)!),clean);
 assert.equal(readCarnetBytes({raw:clean,backup:raw},true).selectedRaw,clean);assert.deepEqual(readClochesSession(clean)?.arpentage?.traits,[]);
});

test('composite v11 : conserve repère basique, établi I et état natif du Massif',()=>{
 const fixtures=JSON.parse(readFileSync(new URL('../experiments/massif-native-render/fixtures.json',import.meta.url),'utf8'));
 const r=readNativeMassifCampSave(fixtures['42-quay']);assert.ok('session'in r);
 const s=r.session.cloches,w=s.world;
 // Existing paid/learned economy and a stored, valid simple mark are codec fixtures, not a simulated journey.
 const mark=clochesSession(W.newWorld(42));assert.ok(drawChalk(mark,mark.world.player,0).ok);
 s.arpentage=structuredClone(mark.arpentage);
 w.atelier={...W.stock(w),bench2:true};
 w.buildings.push({id:'pose-'+ ++w.serial,kind:'etabli',x:w.shelter.x,z:w.shelter.z,a:0,benchBasic:true});
 const raw=saveExpedition(r.session),again=readNativeMassifCampSave(raw);
 assert.ok('session'in again);assert.equal(saveExpedition(again.session),raw);
 assert.deepEqual(again.session.cloches.arpentage,s.arpentage);
 assert.equal(again.session.cloches.world.buildings.at(-1)?.benchBasic,true);
});
