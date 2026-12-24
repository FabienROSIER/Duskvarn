import {test} from 'node:test';
import assert from 'node:assert/strict';
import {worldPoint,type Pose,type Terrain,type Walker} from '../src/construction-mezzanine.ts';
import {planMezzanineTerrain,validateMezzanineTerrain,advanceMezzanineTerrain,type TerrainPlan} from '../src/construction-mezzanine-terrain.ts';
import {partitionReference,selectReference,composeFullReference,UNIT_KINDS,type UnitKind} from '../src/construction-mezzanine-partition.ts';
const flat:Terrain=()=>({y:2,dry:true});
function oracle(pose:Pose={x:0,z:0,a:0},mode:'fixed'|'toe'='fixed'){
 const r=planMezzanineTerrain(pose,flat,mode);assert.ok(r.ok,r.why);return r.plan;
}
function route(p:TerrainPlan){
 const make=(x:number,z:number):Walker=>({...worldPoint(p.pose,x,z),surfaceId:'ground'});
 function chain(w:Walker,targets:number[][]){const samples=[],crossings=[];for(const [x,z] of targets){const e=worldPoint(p.pose,x,z),r=advanceMezzanineTerrain(p,w,e.x-w.x,e.z-w.z,flat);assert.equal(r.blocked,false,r.why);samples.push(...r.samples);crossings.push(...r.crossings);w=r.walker;}return {w,samples,crossings};}
 const x=chain(make(-2.5,0),[[2.5,0]]),z=chain(make(-3,-1.7),[[0,-1.7],[0,2.2]]),l=chain(make(-3,-1.82),[[-1.37,-1.82]]);
 const up=chain(l.w,[[-1.37,-6.62],[.65,-6.62],[.65,.1]]),down=chain(up.w,[[.65,-6.62],[-1.37,-6.62],[-1.37,-1.82],[-3,-1.82]]);
 return {x,z,l,up,down,probes:x.samples.length+z.samples.length+l.samples.length+up.samples.length+down.samples.length};
}
test('partition exact complete C: ownership, seats, canonical full composition and real trace',()=>{
 const p=oracle(),r=partitionReference(p,'ref-a',flat);assert.ok(r.ok,r.why);
 const by=r.reference.units;assert.deepEqual(by.map(u=>[u.kind,u.stacks.length,u.surfaces.length,u.portals.length,u.seats.length]),[['D',4,1,0,0],['L',4,2,1,0],['B',4,10,11,1],['H',6,11,12,1]]);
 const c=composeFullReference(r.reference,flat);assert.ok(c.ok,c.why);assert.deepEqual(c.plan,p);assert.notEqual(c.plan,p);assert.ok(validateMezzanineTerrain(c.plan,flat));
 const a=route(p),b=route(c.plan);assert.deepEqual(b,a);assert.equal(b.probes,637);assert.equal(b.up.crossings.length,24);assert.equal(b.down.crossings.length,24);assert.deepEqual(c.plan.certificate,p.certificate);
});
test('exactly eight legal reference subsets; partial view owns only present geometry, no full certificate/reserve/phantom',()=>{
 const r=partitionReference(oracle(),'ref-a',flat);assert.ok(r.ok);let valid=0,invalid=0;
 const expected=new Map([['',0],['D',0],['L',1],['DL',1],['LB',12],['DLB',12],['DLH',13],['DLBH',24]]);
 for(let mask=0;mask<16;mask++){
  const kinds=UNIT_KINDS.filter((_,i)=>mask&(1<<i)),key=kinds.join(''),s=selectReference(r.reference,[...kinds].reverse());
  assert.equal(s.ok,expected.has(key),key);if(!s.ok){invalid++;continue;}valid++;
  const q=s.selection;assert.deepEqual(q.units.map(u=>u.kind),kinds);assert.equal(q.portals.length,expected.get(key));assert.equal(q.stacks.length,kinds.reduce((n,k)=>n+({D:4,L:4,B:4,H:6}[k]),0));
  assert.equal(q.geometryValidated,false);assert.equal('certificate' in q,false);assert.equal('reservations' in q,false);assert.equal('plan' in q,false);
  const surfaceIds=new Set(q.surfaces.map(x=>x.id)),volumeIds=new Set(q.volumes.map(x=>x.id));assert.equal(surfaceIds.size,q.surfaces.length);assert.equal(volumeIds.size,q.volumes.length);
  assert.ok(q.portals.every(x=>(x.from==='ground'||surfaceIds.has(x.from))&&(x.to==='ground'||surfaceIds.has(x.to))));assert.ok(q.seats.every(x=>volumeIds.has(x.dependent)&&volumeIds.has(x.support)));
  assert.ok(q.stacks.every(x=>surfaceIds.has(x.owner)));assert.equal(q.volumes.length,q.units.reduce((n,u)=>n+u.volumes.length,0));
 }
 assert.equal(valid,8);assert.equal(invalid,8);assert.equal(selectReference(r.reference,['D','D']).ok,false);assert.equal(selectReference(r.reference,['bad' as UnitKind]).ok,false);
});
test('namespaces stable, no alias between refs, rotations and explicit modes preserve exact source record',()=>{
 for(const mode of ['fixed','toe'] as const){const p=oracle({x:8,z:-6,a:Math.PI/4},mode),a=partitionReference(p,'alpha',flat),b=partitionReference(p,'beta',flat);assert.ok(a.ok&&b.ok);const sa=selectReference(a.reference,['D','L','B','H']),sb=selectReference(b.reference,['D','L','B','H']),only=selectReference(a.reference,['D']);assert.ok(sa.ok&&sb.ok&&only.ok);
 const ids=new Set([...sa.selection.surfaces,...sa.selection.volumes,...sa.selection.portals,...sa.selection.seats,...sa.selection.stacks].map(x=>x.id));assert.ok([...sb.selection.surfaces,...sb.selection.volumes,...sb.selection.portals,...sb.selection.seats,...sb.selection.stacks].every(x=>!ids.has(x.id)));assert.deepEqual(only.selection.surfaces,sa.selection.surfaces.filter(x=>x.kind==='D'));assert.deepEqual(only.selection.volumes,sa.selection.volumes.filter(x=>x.kind==='D'));const c=composeFullReference(a.reference,flat);assert.ok(c.ok);assert.deepEqual(c.plan,p);assert.ok(validateMezzanineTerrain(c.plan,flat));}
});
test('partition rejects forged oracle and invalid namespace; projection is immutable, not a partial placement validator',()=>{
 const p=oracle();assert.equal(partitionReference({...p,portals:p.portals.slice(1)},'ref-a',flat).ok,false);assert.equal(partitionReference({...p,stacks:p.stacks.slice(1)},'ref-a',flat).ok,false);assert.equal(partitionReference(p,'alpha/D',flat).ok,false);assert.equal(partitionReference(p,'',flat).ok,false);
 const r=partitionReference(p,'ref-a',flat);assert.ok(r.ok);const s=selectReference(r.reference,['D']);assert.ok(s.ok);assert.ok(Object.isFrozen(s.selection));assert.ok(Object.isFrozen(s.selection.volumes[0].value));
 const wet:Terrain=(x,z)=>({y:2,dry:!(z< -6&&x<0)});assert.equal(partitionReference(p,'ref-a',wet).ok,false); // Only full reference validation; this must not be used to reject partially placed D in P0b.
});

test('full re-composition independently rejects altered complete geometry and certificate; subset rejects cross-links',()=>{
 const p=oracle(),r=partitionReference(p,'alpha',flat);assert.ok(r.ok);
 const wrong=structuredClone(r.reference);wrong.meta.certificate.minHeadroom=9;assert.equal(composeFullReference(wrong,flat).ok,false);
 const geometry=structuredClone(r.reference);geometry.units[0].surfaces[0].value.y+=1;assert.equal(composeFullReference(geometry,flat).ok,false);
 const cross=structuredClone(r.reference);cross.units[2].portals[0].to='beta/B/surface/low:1';assert.equal(selectReference(cross,['L','B']).ok,false);
 const duplicate=structuredClone(r.reference);duplicate.units[0].volumes.push(duplicate.units[0].volumes[0]);assert.equal(composeFullReference(duplicate,flat).ok,false);
});
