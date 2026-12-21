import {test} from 'node:test';
import assert from 'node:assert/strict';
import * as jeu from '../src/world.ts';
import {PONTON_AULNAIE,VEILLEMER_CORDAGE} from '../src/aulnaie.ts';
import type {P,State} from '../src/world.ts';

function marche(s:State,vers:P){
 for(let i=0;i<800;i++){
  const dx=vers.x-s.player.x,dz=vers.z-s.player.z,d=Math.hypot(dx,dz);
  if(d<.12)return;
  jeu.step(s,1/60,{x:dx/d,z:dz/d});
 }
 assert.fail('Terrain bloqué vers '+JSON.stringify(vers)+' depuis '+JSON.stringify(s.player));
}
function rame(s:State,vers:P){
 assert.ok(jeu.atSea(s));
 for(let i=0;i<3500;i++){
  const p=jeu.boatPose(s),dx=vers.x-p.x,dz=vers.z-p.z,d=Math.hypot(dx,dz);
  if(d<.65&&Math.abs(p.speed)<.35)return;
  const a=Math.atan2(dx,dz)-p.heading,arc=Math.atan2(Math.sin(a),Math.cos(a));
  jeu.step(s,.04,{x:0,z:0},false,{steer:Math.max(-1,Math.min(1,arc*2.7)),throttle:Math.abs(arc)<.55&&d>.45?Math.min(.8,d/2.5):0});
 }
 assert.fail('Cale inaccessible vers '+JSON.stringify(vers)+' depuis '+JSON.stringify(jeu.boatPose(s)));
}
for(const seed of [42,233])test('Deux pontons indépendants v6, deux accostages réels et retour historique : '+seed,()=>{
 let s=jeu.newWorld(seed);s.t=1040;s.dawn=s.shoalVisited=true;s.region='shoal';s.nav={version:1,mode:'moored',dock:'shoal'};
 const g=(x:number,z:number)=>jeu.islandToWorld(seed,'shoal',{x,z});
 const w=(x:number,z:number)=>g(x,z*(seed%2===0?1:-1));
 s.buildings.push({id:'pose-1',kind:'porte',x:s.spawn.x,z:s.spawn.z,a:0,doorOpen:true});s.serial=1;
 const ouvrages=structuredClone(s.buildings);
 Object.assign(s.player,g(VEILLEMER_CORDAGE.x,VEILLEMER_CORDAGE.z));
 assert.equal(jeu.footInteraction(s).kind,'veillemer-ponton'); assert.ok((jeu.act(s) as {ok:boolean}).ok);
 Object.assign(s.player,w(41,0));
 for(const p of [w(41,8.5),w(34,8.5)])marche(s,p);
 assert.ok((jeu.act(s) as {ok:boolean}).ok);
 marche(s,w(37,8.5));assert.ok((jeu.act(s) as {ok:boolean}).ok);
 assert.equal(jeu.act(s),'fixer-caisson'); assert.ok(jeu.fixerCaisson(s,'ponton').ok);
 const reprise=(au:'aulnaie'|'cite'|'ancien'|'mer')=>{
  const raw=jeu.serialize(s);const saved=jeu.restore(raw);assert.ok(saved);assert.equal(jeu.serialize(saved),raw);
  assert.equal(saved.veillemerPonton,true);assert.equal(saved.cite?.ouvrage,'ponton');assert.deepEqual(saved.buildings,ouvrages);
  assert.equal(saved.aulnaieDocked,au==='aulnaie'?true:undefined);
  assert.equal(saved.cite?.auPonton,au==='cite'?true:undefined);
  assert.equal(jeu.atSea(saved),au==='mer');
  return saved;
 };
 const normal=s.chart.docks.shoal;
 Object.assign(s.player,normal.land);
 assert.ok((jeu.act(s) as {ok:boolean}).ok);
 const aulnaie=g(PONTON_AULNAIE.berth.x,PONTON_AULNAIE.berth.z),cite=w(41,13.3);
 for(const p of [g(-38,1),g(-38,40),aulnaie])rame(s,p);
 assert.match((jeu.act(s) as {why:string}).why,/ponton de l’Aulnaie/);
 s=reprise('aulnaie');
 assert.deepEqual({x:jeu.boatPose(s).x,z:jeu.boatPose(s).z},aulnaie);
 const bothFromAulnaie=JSON.parse(jeu.serialize(s));bothFromAulnaie.cite.auPonton=true;
 assert.equal(jeu.restore(JSON.stringify(bothFromAulnaie)),null);
 assert.ok((jeu.act(s) as {ok:boolean}).ok);
 const versCite=[g(-38,40),g(-38,43),g(49,43),w(49,13.3),cite];
 versCite.forEach(p=>rame(s,p));
 s=reprise('mer');
 assert.match((jeu.act(s) as {why:string}).why,/ponton de Duskvarn/);
 s=reprise('cite');
 assert.deepEqual({x:jeu.boatPose(s).x,z:jeu.boatPose(s).z},cite);
 const bothFromCite=JSON.parse(jeu.serialize(s));bothFromCite.aulnaieDocked=true;
 assert.equal(jeu.restore(JSON.stringify(bothFromCite)),null);
 assert.ok((jeu.act(s) as {ok:boolean}).ok);
 rame(s,w(49,13.3));
 assert.ok(jeu.boatPose(s).x>200); // Le départ est atteint à la rame, à l’est du cadre historique.
 for(const p of [g(49,43),g(-38,43),g(-38,1),normal.berth])rame(s,p);
 assert.match((jeu.act(s) as {why:string}).why,/Goulet noir/);
 s=reprise('ancien');
 assert.deepEqual({x:jeu.boatPose(s).x,z:jeu.boatPose(s).z},normal.berth);
});
