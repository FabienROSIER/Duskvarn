import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {pathToFileURL} from 'node:url';
import path from 'node:path';
import {stripTypeScriptTypes} from 'node:module';
const base=path.resolve('src'),native=await import(pathToFileURL(path.join(base,'navigation.ts')).href),world=await import(pathToFileURL(path.join(base,'world.ts')).href),{clochesApproaches}=await import(pathToFileURL(path.join(base,'cloches-approaches-trial.ts')).href);
const raw=readFileSync(path.join(base,'world.ts'),'utf8').replace(/from\s+(['"])(\.\/[^'"]+)\1/g,(m,q,p)=>'from '+JSON.stringify(pathToFileURL(path.resolve(base,p)).href))+'\nexport {sailingChart as labChart, chartsCite as labCite, sailingPorts as labPorts};';
const lab=await import('data:text/javascript;base64,'+Buffer.from(stripTypeScriptTypes(raw)).toString('base64'));
const D=(a,b)=>Math.hypot(a.x-b.x,a.z-b.z),wrap=a=>Math.atan2(Math.sin(a),Math.cos(a));
function fixture(seed,kind='shoal'){
 const s=world.newWorld(seed);s.t=1000;s.dawn=true;s.visits.ruins=true;s.axe=true;s.shoalVisited=true;
 if(kind==='cloches'){
  const c=clochesApproaches(seed,s.chart,p=>world.worldHeight(seed,p.x,p.z));
  return {s,map:c.chart,ports:c.ports,id:'shoal',branches:Object.entries(c.branches).map(([id,points])=>({id,points})),dock:c.site.dock};
 }
 const map=lab.labChart(s),ports=lab.labPorts(s);return {s,map,ports,id:kind,dock:map.docks[kind],branches:[]};
}
function at(f,a,b=0,speed=0,offsetHeading=0){
 const d=f.dock,u={x:Math.sin(d.departHeading),z:Math.cos(d.departHeading)},cross={x:-u.z,z:u.x};
 return {version:1,mode:'sailing',x:d.berth.x+u.x*a+cross.x*b,z:d.berth.z+u.z*a+cross.z*b,heading:wrap(d.departHeading+Math.PI+offsetHeading),speed,lastDock:f.id==='home'?'shoal':'home'};
}
function advisory(f,state){f.s.nav=state;Object.assign(f.s.player,{x:state.x,z:state.z,a:state.heading});const old=world.voyageStatus(f.s);return {status:old.action,brake:old.action==='slow'?'now':'none'};}for(const seed of [42,317])for(const id of ['home','shoal']){const f=fixture(seed,id),s=at(f,8,0,5.55);const cue=advisory(f,s);assert.equal(cue.brake,'prepare','native existing status should lack ahead-of-berth warning');}console.log('anticipated brake verified');