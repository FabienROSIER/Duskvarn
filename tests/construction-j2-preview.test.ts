import {test} from 'node:test';
import assert from 'node:assert/strict';
import {newWorld,stock,discover,serialize,previewJ2Kit,previewJ2Ramp,placeJ2Kit,attachJ2Ramp,j2CostText} from '../src/world.ts';
import {worldPoint} from '../src/construction-elevation.ts';
test('J2 selected preview is pure, exact on confirmation and cost strings truthful',()=>{
 const s=newWorld(233),pose={x:-25,z:18,a:Math.PI};s.atelier={...stock(s),bench2:true,corde:10,planche:10};s.bag={bois:50,pierre:50,fibre:20,baies:0};
 Object.assign(s.player,worldPoint(pose,0,-2.65));discover(s);const before=serialize(s);
 const check=previewJ2Kit(s,pose);assert.ok(check.ok&&check.platform);assert.equal(serialize(s),before);
 assert.equal(j2CostText('kit'),'7 bois, 3 pierres, 2 planches, 1 corde');assert.equal(j2CostText('ramp'),'3 bois, 1 corde');
 assert.ok(placeJ2Kit(s,pose).ok);
 const id=s.j2!.kits[0].id,paid=serialize(s),ramp=previewJ2Ramp(s,id);
 assert.ok(ramp.ok&&ramp.platform);assert.deepEqual(ramp.platform,check.platform);assert.equal(serialize(s),paid);
 s.atelier!.corde=0;const poor=serialize(s);assert.equal(previewJ2Ramp(s,id).ok,false);assert.equal(attachJ2Ramp(s,id).ok,false);assert.equal(serialize(s),poor);
 s.atelier!.corde=8;assert.ok(attachJ2Ramp(s,id).ok);assert.equal(previewJ2Ramp(s,id).ok,false);
});
