import assert from 'node:assert/strict';import {writeFileSync} from 'node:fs';
import {combeJourney} from '../../tests/massif-combe-journey-fixture.ts';import {walkMassif} from '../../tests/massif-recovery-fixture.ts';
import {massifBaseSite,presentationMassif,stepMassifSession,readMassifSession,saveMassifSession} from '../../src/massif.ts';
import {combeGeometry,combeNodes,reachCombe} from '../../src/massif-combe.ts';import {enableHeatStone} from '../../src/massif-pierre.ts';
import {placeMassifCamp} from '../../src/massif-camp.ts';import {isNight,isWet} from '../../src/world.ts';
for(const seed of [42,317]){
 const j=combeJourney(seed,false),s=readMassifSession(j.quai);assert.ok(enableHeatStone(s).ok);
 const f=massifBaseSite(s),g=combeGeometry(f),n=combeNodes(s).find(n=>n.kind==='pierre');
 for(const q of [f.at(0,122),...f.west.slice(4).reverse(),g.approaches[0]])walkMassif(s,q);
 assert.ok(placeMassifCamp(s,'toit',g.camp,0).ok);assert.ok(placeMassifCamp(s,'feu',g.camp).ok);
 // Only a neutral stress setup, not a paid skip or forced player wait: native time at the existing active camp.
 if(seed===317)while(s.core.world.t<1610)stepMassifSession(s,.25,{steer:0,throttle:0});
 for(const q of [{x:g.center.x-3.5,z:g.center.z+8},{x:n.x-1.8,z:n.z+.2}])walkMassif(s,q,.05);
 assert.equal(reachCombe(s)?.id,n.id);assert.equal(s.heatStone.kind,'source');
 assert.equal(isNight(s.core.world.t),seed===317);assert.equal(isWet(s.core.world.t),seed===317);
 const raw=saveMassifSession(s);assert.equal(saveMassifSession(readMassifSession(raw)),raw);
 writeFileSync(new URL(seed+'.json',import.meta.url),raw);
 console.log(JSON.stringify({seed,t:s.core.world.t,wet:isWet(s.core.world.t),night:isNight(s.core.world.t),player:presentationMassif(s).player,pic:s.core.world.atelier.pic,cape:s.core.world.atelier.cape,stock:s.core.world.bag.pierre,left:n.left,heat:s.heatStone,head:s.massif.trip.facing}));
}
