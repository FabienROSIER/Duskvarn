import assert from 'node:assert/strict';
import * as jeu from '../src/world.ts';
import {DIGUE_MANIVELLE,VEILLEMER_CORDAGE,VEILLEMER_CLAIE} from '../src/aulnaie.ts';
import {siteCite} from '../src/cite.ts';
import {aiguillesService} from '../src/aiguilles.ts';
import {premierAccostage} from './defile-fixture.ts';
import {marcher} from './premiere-nuit-fixture.ts';

/** A new world, first dawn, actual boat, and a real walk from the historical quay. */
export function auxOuvrages(seed:number,lieu:'digue'|'halle'){
 const s=premierAccostage(seed),site=siteCite(seed),service=aiguillesService(seed);
 const p=(x:number,z:number)=>jeu.islandToWorld(seed,'shoal',{x,z});
 const to=(q:jeu.P,range=.28)=>marcher(s,p(q.x,q.z),range);
 const via=(points:readonly (readonly [number,number])[])=>points.forEach(([x,z])=>to({x,z},.38));
 via([[-19,2],[-10,2],[0,2]]);
 if(lieu==='digue'){
  via([[0,6],[0,11],[-1,17],[-1,24],[1,30]]);to(DIGUE_MANIVELLE);
  assert.equal(jeu.footInteraction(s).kind,'digue-aulnaie');
 }else{
  via([[10,0],[17,0],[19,0],[21,0]]);to(service.lever);
  assert.equal(jeu.footInteraction(s).kind,'service-aiguilles');assert.ok(agir(s).ok);
  via([[36.8,3*site.sign],[36.8,8.5*site.sign]]);to(site.halle);
  assert.equal(jeu.footInteraction(s).kind,'cite-caisson');
 }
 assert.equal(s.cite,undefined);assert.equal(s.aiguillesCitySeen,undefined);
 return {s,p,to,site,claie:VEILLEMER_CLAIE,cordage:VEILLEMER_CORDAGE,manivelle:DIGUE_MANIVELLE};
}
export function agir(s:jeu.State){const r=jeu.act(s);assert.notEqual(typeof r,'string');return r as {ok:boolean;why:string};}
