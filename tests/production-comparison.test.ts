import {test} from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {createHash} from 'node:crypto';
import {newWorld,stock,serialize,manage,nextProductionDuration} from '../src/world.ts';
import {productionComparisonEligible,productionComparisonCopy} from '../src/production-comparison.ts';
for(const [kind,job,label] of [['jardin','fruit','Potager'],['scierie','sciage','Scierie']] as const)test(kind+' : carte propriétaire I, vraie amélioration native et vitesse ×2, pas de mutation en lecture',()=>{
 const s=newWorld(118);Object.assign(s.player,{x:-9,z:14.3});s.atelier={...stock(s),planche:20,corde:20};s.serial=2;
 // Historical station-upgrade fixture paid records; actual management does payment.
 s.buildings.push({id:'pose-1',kind,x:-9,z:12,a:0},{id:'pose-2',kind:'mur',x:-9,z:17,a:0});
 const b=s.buildings[0],before=serialize(s),duration=nextProductionDuration(s,b,job)!;
 assert.ok(duration>0);assert.equal(productionComparisonEligible(s,b),true);
 assert.equal(productionComparisonEligible(s,{...b}),false);assert.equal(productionComparisonEligible(s,s.buildings[1]),false);assert.equal(serialize(s),before);
 assert.equal(productionComparisonCopy[kind].label,label);
 s.atelier!.planche=1;assert.equal(productionComparisonEligible(s,b),true);const poor=serialize(s);assert.equal(manage(s,b.id,'improve').ok,false);assert.equal(serialize(s),poor);
 s.atelier!.planche=20;assert.ok(manage(s,b.id,'improve').ok);assert.equal(productionComparisonEligible(s,b),false);assert.equal(nextProductionDuration(s,b,job),duration/2);assert.deepEqual([stock(s).planche,stock(s).corde],[18,19]);assert.equal(s.buildings[1].improved,undefined);
 assert.equal(manage(s,b.id,'improve').ok,false);assert.deepEqual([stock(s).planche,stock(s).corde],[18,19]);
 const removed=manage(s,b.id,'remove');assert.ok(removed.ok,removed.why);assert.equal(s.buildings.includes(b),false);assert.equal(productionComparisonEligible(s,b),false);
});
test('photos studio existantes exactes et bouton natif vitesse inchangé',()=>{
 for(const [kind,length,sha] of [['jardin',42739,'ff09a86462563ec40fb52fd1933ee184116bb6bdfa4419ac34dba105a9d5e4ff'],['scierie',69582,'1138f2171480a5c05eca11e4fdf3d054336417c17e1f700c22e0274d64a8063e']] as const){
 const b=readFileSync(new URL('../art/renforts-revision/comparatif-'+kind+'.jpg',import.meta.url));assert.equal(b.length,length);assert.equal(createHash('sha256').update(b).digest('hex'),sha);}
 const main=readFileSync(new URL('../src/main.ts',import.meta.url),'utf8'),component=readFileSync(new URL('../src/production-comparison.ts',import.meta.url),'utf8');
 assert.match(main,/button\('Vitesse ×2 · 2 planches \+ 1 corde','improve',stock\(s\)\.planche<2\|\|stock\(s\)\.corde<1\)/);
 assert.match(main,/productionComparisonEligible\(s,b\)/);assert.match(component,/toggle\.onclick/);assert.match(component,/img\.src=/);assert.doesNotMatch(component,/\.request\(|manage\(|\.disabled\s*=/);
});
