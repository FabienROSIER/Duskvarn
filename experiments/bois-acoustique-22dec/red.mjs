import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {pathToFileURL} from 'node:url';
import path from 'node:path';
import {stripTypeScriptTypes} from 'node:module';
import {performance} from 'node:perf_hooks';
const base=path.resolve('src'),file=path.join(base,'world.ts');
const real=await import(pathToFileURL(file).href);
const nativeText=readFileSync(file,'utf8');
const overlay=nativeText.replace(/from\s+(['"])(\.\/[^'"]+)\1/g,(m,q,p)=>'from '+JSON.stringify(pathToFileURL(path.resolve(base,p)).href))+'\nexport {move as labMove, wallBetween as labWallBetween, stoneBetween as labStoneBetween, furnitureBetween as labFurnitureBetween, terrainWalkable as labTerrainWalkable, insideSolid as labInsideSolid, buildingBodies as labBodies, buildingFrame as labFrame};';
const w=await import('data:text/javascript;base64,'+Buffer.from(stripTypeScriptTypes(overlay)).toString('base64'));
const {CREATURE_CLEARANCE,PLAYER_CLEARANCE,lineBlocked}=await import(pathToFileURL(path.join(base,'solides.ts')).href);
const D=(a,b)=>Math.hypot(a.x-b.x,a.z-b.z);
const point=(p,x,z)=>({x:p.x+x,z:p.z+z});
function worldAt(seed,offset={x:-2,z:-3}){
 const s=real.newWorld(seed);Object.assign(s.player,point(s.spawn,offset.x,offset.z),{hp:100,stamina:100,temp:80});
 assert.ok(real.walkingHeight(s,s.player.x,s.player.z)>.36);
 assert.equal(w.labInsideSolid(s,s.player,PLAYER_CLEARANCE),false);
 return s;
}
function create(s){return {s,actor:{...point(s.spawn,0,3)},events:[],clock:0,memory:null,mode:'idle'};}
function step(a,dt,dir,sprint){real.step(a.s,dt,dir,sprint);}
const api={create,step};const s=worldAt(42),a=api.create(s);
for(let i=0;i<20;i++)api.step(a,.025,{x:1,z:0},true);
assert.ok(a.events.some(e=>e.kind==='sprint'),'actual sprint should create spatial stimulus');
console.log('positive stimulus passed');