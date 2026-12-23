import {test} from 'node:test';
import assert from 'node:assert/strict';
import {makeSkiff} from '../src/skiff-visual.ts';
import * as guards from '../src/canot-display.ts';
import {newWorld,act,serialize} from '../src/world.ts';
import {clochesSession} from '../src/cloches-session.ts';
test('les emplacements animés du canot ne contiennent aucun triangle avant Blender',()=>{
 const s=makeSkiff();for(const mesh of [s.rooflessHull,...s.oars])assert.equal(mesh.geometry.getAttribute('position').count,0);
 assert.deepEqual(s.oars.map(o=>o.position.toArray()),[[-.66,.396,-.22],[.66,.396,-.22]]);
});
test('canot : garde de départ seulement au vrai mouillage et garde de simulation en mer, sans mutation',()=>{
 const s=newWorld(42);s.t=1556;s.axe=true;s.dawn=true;s.visits.ruins=true;s.choice='treuil';s.cargo='pris';Object.assign(s.player,s.chart.docks.home.land);
 const session=clochesSession(s),before=serialize(s);
 const {canotAssetBarrier,canotEmbarkBarrier}=guards;assert.equal(typeof canotAssetBarrier,'function');assert.equal(typeof canotEmbarkBarrier,'function');
 assert.equal(canotAssetBarrier(session,false),false);assert.equal(canotEmbarkBarrier(session,false),true);assert.equal(canotEmbarkBarrier(session,true),false);assert.equal(serialize(s),before);
 const far=newWorld(42);assert.equal(canotEmbarkBarrier(clochesSession(far),false),false);
 act(s);assert.equal(canotAssetBarrier(session,false),true);assert.equal(canotAssetBarrier(session,true),false);
});

test('la région Cloches prend la priorité sur la projection du monde historique',async()=>{
 const {clochesIsland}=await import('../src/cloches-island-trial.ts');const {saveClochesSession}=await import('../src/cloches-session.ts');
 const s=newWorld(42),site=clochesIsland(42),session=clochesSession(s);s.t=1540;s.shoalVisited=s.dawn=true;s.region='shoal';
 const berth=s.chart.docks.shoal.berth;s.nav={...berth,version:1,mode:'sailing',heading:0,speed:0,lastDock:'shoal'};Object.assign(s.player,berth,{a:0});
 session.seen=true;session.excursion={nav:{version:1,mode:'moored',dock:'shoal'},foot:site.dock.land};const before=saveClochesSession(session);
 assert.equal(guards.canotAssetBarrier(session,false),false);assert.equal(guards.canotEmbarkBarrier(session,false),true);assert.equal(saveClochesSession(session),before);
 session.excursion={nav:{...site.cap,version:1,mode:'sailing',heading:0,speed:0,lastDock:'home'}};
 assert.equal(guards.canotAssetBarrier(session,false),true);assert.equal(guards.canotEmbarkBarrier(session,false),false);
});

test('chargement normal gèle sans imposer Pause ; panne et pause volontaire exigent reprise explicite',()=>{
 assert.equal(typeof guards.canotRestorePolicy,'function');const policy=guards.canotRestorePolicy;
 assert.deepEqual(policy(true,'chargement',false,false),{owed:false,openPause:false});
 assert.deepEqual(policy(false,'blender',false,false),{owed:false,openPause:false});
 assert.deepEqual(policy(true,'indisponible',false,false),{owed:true,openPause:true});
 assert.deepEqual(policy(false,'blender',true,true),{owed:true,openPause:false});
 assert.deepEqual(policy(true,'chargement',true,false),{owed:true,openPause:false});
 assert.deepEqual(policy(false,'blender',false,true),{owed:true,openPause:true});
});
