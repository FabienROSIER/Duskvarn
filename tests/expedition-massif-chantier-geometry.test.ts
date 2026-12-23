import {test} from 'node:test';import assert from 'node:assert/strict';
import {massifIsland,initialMassifProfile} from '../src/massif-terrain.ts';
import {combeGeometry} from '../src/expedition-massif-camp.ts';
const lib=async()=>import('../src/ancien-chantier-geometry.ts').catch(()=>null);
for(const seed of [42,317,233,77])test('native inherited chantier support, no false floor, no Combe overlap '+seed,async()=>{
 const m=await lib();assert.ok(m,'native chantier geometry required');const f=massifIsland(seed,initialMassifProfile(seed)),g=m.ancienChantierGeometry(f);assert.ok(g);assert.equal(g.retainedPlanks.length,2);assert.equal(g.missingPlanks.length,3);assert.equal(g.full.feet.length,4);assert.equal(g.full.ramp.feet.length,4);assert.ok(g.sight.every(o=>o.visible&&o.distance<=8));
 const a=g.full.assise,r=g.full.ramp,q={x:a.x,z:a.z-.43};const before=f.height(q),ruin=m.ancienChantierSite(f,g,'ruine'),done=m.ancienChantierSite(f,g,'restaure');assert.equal(ruin.height(q),before);assert.equal(done.height(q),a.top);assert.equal(f.height(q),before);assert.ok(!ruin.deckAt(q));assert.ok(done.deckAt(q));
 let from=r.approach;for(let i=1;i<=60;i++){let to={x:r.approach.x+(q.x-r.approach.x)*i/60,z:r.approach.z+(q.z-r.approach.z)*i/60};assert.ok(done.walkable(from,to),'true ramp step '+i);from=to;}assert.ok(m.chantierMayUseBench(done,g,q));assert.ok(!m.chantierMayUseBench(ruin,g,q));
 for(const c of [...combeGeometry(f).resources,...combeGeometry(f).decorative])assert.ok(!m.chantierOverlaps(g,c,0,1.3,1.3));
});
