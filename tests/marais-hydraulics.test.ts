import {test} from 'node:test';
import assert from 'node:assert/strict';
import {basinVolume,basinDepth,MAX_DEPTH,MAX_BASIN,MAX_DRIVE,initialHydraulics,stepHydraulics,readHydraulics,pumpCapacity,validHydraulics} from '../src/marais-hydraulics.ts';

const near=(a:number,b:number,tol=1e-8)=>assert.ok(Math.abs(a-b)<tol,`${a} != ${b}`);
test('volume de la chambre inclut réellement le coin d’eau sur la rampe',()=>{
 near(MAX_BASIN,3.15);near(basinVolume(MAX_DEPTH),MAX_BASIN);near(basinVolume(0),0);
 for(let i=0;i<=100;i++){const depth=MAX_DEPTH*i/100;near(basinDepth(basinVolume(depth)),depth);}
 assert.ok(basinVolume(.5)>4.8*.5);
});
test('vanne fermée et absence de manivelle : aucune dérive au fil du temps',()=>{
 const s=initialHydraulics();assert.ok(validHydraulics(s));
 assert.strictEqual(stepHydraulics(s,1/60,false),s);
 assert.strictEqual(stepHydraulics(s,Infinity,true),s);
 assert.strictEqual(stepHydraulics(s,-1,true),s);
 assert.deepEqual(readHydraulics(s),s);
});
test('manivelle gratuite : retire seulement l’eau de chambre, bilan exact et temps réel simulé',()=>{
 let s=initialHydraulics(),time=0;const drive=s.drive;
 for(;s.basin>0&&time<250;time+=1/60){
  const before=s;s=stepHydraulics(s,1/60,true);near(s.drive,drive);
  near(s.basin+s.drive+s.outlet,MAX_BASIN+MAX_DRIVE);
  assert.ok(s.basin<=before.basin&&s.outlet>=before.outlet&&s.basin>=0);
 }
 assert.equal(s.basin,0);assert.ok(time>125&&time<170);near(s.outlet,MAX_BASIN);
 assert.strictEqual(stepHydraulics(s,1/60,true),s);
});
test('pompe autonome : débit et énergie limités, réservoir fini, rinçage nul après dénoyage',()=>{
 let s={...initialHydraulics(),installed:true,auto:true},time=0;
 for(;s.basin>0&&s.drive>0&&time<200;time+=1/60){
  const prior=s,capacity=pumpCapacity(prior);
  // Même manivelle ne peut pas doubler le débit de ce mécanisme partagé.
  s=stepHydraulics(s,1/60,true);
  assert.deepEqual(s,stepHydraulics(prior,1/60,false));
  const driven=prior.drive-s.drive,moved=prior.basin-s.basin;
  assert.ok(driven<=capacity.driveRate/60+1e-9);
  assert.ok(moved<=capacity.pumpRate/60+1e-9);
  assert.ok(moved*capacity.lift<=driven*capacity.head*capacity.efficiency+1e-9);
  assert.ok(s.basin>=0&&s.drive>=0&&s.outlet>=prior.outlet);
  near(s.basin+s.drive+s.outlet,MAX_BASIN+MAX_DRIVE);
 }
 assert.equal(s.basin,0);assert.ok(s.drive>0);assert.equal(s.auto,false);
 assert.ok(time>70&&time<115,`temps ${time}`);
 assert.strictEqual(stepHydraulics(s,1/60,false),s);
});
test('décodage refuse eau créée, réservoir surrempli et auto sans installation',()=>{
 const good=initialHydraulics();
 for(const bad of [{...good,basin:-.01},{...good,drive:MAX_DRIVE+.01},{...good,outlet:1},
  {...good,auto:true},{...good,drive:MAX_DRIVE-1,outlet:1},{...good,basin:0,outlet:0},{...good,extra:1}]){
  assert.equal(readHydraulics(bad),null);
 }
 const exhausted={...good,installed:true,auto:true,drive:0,outlet:MAX_DRIVE};
 const next=stepHydraulics(exhausted,.1,false);assert.equal(next.auto,false);assert.equal(next.basin,MAX_BASIN);assert.equal(next.outlet,MAX_DRIVE);
});
