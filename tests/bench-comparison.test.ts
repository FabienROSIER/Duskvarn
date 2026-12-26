import {test} from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {createHash} from 'node:crypto';
import {newWorld,place,stock,serialize,recipes,recipeState,assemble} from '../src/world.ts';
import {benchComparisonEligible,benchComparisonCopy} from '../src/bench-comparison.ts';
test('seule recette bench2 non acquise : vraie disponibilité/coût, aucune mutation lecture ni double achat',()=>{
 const s=newWorld(42),r=recipes.find(r=>r.id==='bench2')!;assert.deepEqual(r.cost,{planche:4,corde:2,pierre:5});Object.assign(s.bag,{bois:60,pierre:20,fibre:20});s.atelier={...stock(s),planche:10,corde:6};
 const initial=serialize(s);assert.equal(benchComparisonEligible(s,'bench2'),false);assert.equal(benchComparisonEligible(s,'planche'),false);assert.match(recipeState(s,r).why,/Établi à proximité requis/);assert.equal(assemble(s,'bench2').ok,false);assert.equal(serialize(s),initial);
 assert.ok(place(s,'etabli',{x:s.player.x,z:s.player.z-3},0).ok);s.atelier!.planche=3;assert.equal(benchComparisonEligible(s,'bench2'),true);const poor=serialize(s);assert.equal(assemble(s,'bench2').ok,false);assert.equal(serialize(s),poor);
 s.atelier!.planche=10;const before=serialize(s),bag={...s.bag},a={...stock(s)};assert.equal(benchComparisonEligible(s,'bench2'),true);assert.equal(serialize(s),before);assert.equal(recipeState(s,r).why,'');
 assert.ok(assemble(s,'bench2').ok);assert.equal(benchComparisonEligible(s,'bench2'),false);assert.equal(stock(s).bench2,true);assert.equal(stock(s).planche,a.planche-4);assert.equal(stock(s).corde,a.corde-2);assert.deepEqual(s.bag,{...bag,pierre:bag.pierre-5});const paid=serialize(s);
 assert.equal(assemble(s,'bench2').ok,false);assert.equal(serialize(s),paid);assert.match(benchComparisonCopy.alt,/Établi I.*Établi II/);
});
test('photo studio authentique et insertion limitée recette bench2, sans nouveau paiement',()=>{
 const bytes=readFileSync(new URL('../art/renforts-revision/comparatif-etabli.jpg',import.meta.url));assert.equal(bytes.length,48546);assert.equal(createHash('sha256').update(bytes).digest('hex'),'a5562608f3710060c393222a53fdb5a3b1883212d3b6e9e7e688935b2eb546de');
 const main=readFileSync(new URL('../src/main.ts',import.meta.url),'utf8'),component=readFileSync(new URL('../src/bench-comparison.ts',import.meta.url),'utf8');assert.match(main,/benchComparisonEligible\(s,r\.id\)/);assert.match(main,/const result=assemble\(s,r\.id\);/);
 assert.match(component,/toggle\.onclick/);assert.match(component,/img\.src=/);assert.doesNotMatch(component,/\.request\(|assemble\(|\.disabled\s*=/);
});

test('comparaison II : seul un établi existant sur la rive active, sans dépendance de distance, stock ou GLB',()=>{
 const s=newWorld(42);s.atelier={...stock(s),planche:0,corde:0};s.bag.pierre=0;
 const before=serialize(s);assert.equal(benchComparisonEligible(s,'bench2'),false);assert.equal(serialize(s),before);
 const other={id:'pose-1',kind:'etabli' as const,x:s.shoal.reserve.x,z:s.shoal.reserve.z,a:0};
 assert.ok(other.x>110);s.buildings.push(other);s.serial=1;
 const distant=serialize(s);assert.equal(benchComparisonEligible(s,'bench2'),false);assert.equal(serialize(s),distant);
 s.buildings.push({id:'pose-2',kind:'etabli',x:s.player.x+30,z:s.player.z,a:0});s.serial=2;
 const local=serialize(s);assert.equal(benchComparisonEligible(s,'bench2'),true);assert.equal(serialize(s),local);
 assert.match(recipeState(s,recipes.find(r=>r.id==='bench2')!).why,/Établi à proximité requis/);
 assert.equal(benchComparisonEligible(s,'planche'),false);
 s.region='shoal';s.player.x=s.shoal.reserve.x-30;s.player.z=s.shoal.reserve.z;
 assert.equal(benchComparisonEligible(s,'bench2'),true);s.buildings.splice(0,1);assert.equal(benchComparisonEligible(s,'bench2'),false);
 s.region='home';assert.equal(benchComparisonEligible(s,'bench2'),true);s.atelier!.bench2=true;assert.equal(benchComparisonEligible(s,'bench2'),false);
});
