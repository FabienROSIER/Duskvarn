import {chooseAndInstallSailFixture} from './sail-install-fixture.ts';
import {test} from 'node:test';
import assert from 'node:assert/strict';
import * as g from '../src/world.ts';
import {worldPoint} from '../src/construction-mezzanine.ts';
import {worldPoint as j2Point} from '../src/construction-elevation.ts';
import {addFixtureJ6,campJ6,P42,stand} from './j6-codec-fixture.ts';
const LAB={j6LabCodec:true} as const;
function loaded(){const s=campJ6();addFixtureJ6(s);return g.restore(g.serialize(s),LAB)!;}
function bytes(s:g.State){return JSON.stringify(s);}
test('legacy paid ground placement on an actual J6 protected route refuses without debit; distant paid placement remains valid',()=>{
 const s=loaded();const p=worldPoint(P42,0,0);stand(s,worldPoint(P42,3.5,0));
 assert.ok(g.canPlace({...s,j6:undefined},'feu',p).ok);
 const before=bytes(s);assert.equal(g.canPlace(s,'feu',p).ok,false);assert.equal(g.place(s,'feu',p,0).ok,false);assert.equal(bytes(s),before);
 const q={x:s.spawn.x,z:s.spawn.z+2.2};stand(s,q);assert.ok(g.place(s,'feu',q,0).ok);assert.ok(g.restore(g.serialize(s),LAB));
});
test('combined cap counts actual J6 member with J2 kit/ramp/extension; paid 101 refused before debit and authentic free sail still succeeds',()=>{
 const s=campJ6(),p={x:-18.5,z:7.5,a:0};stand(s,j2Point(p,0,-2.65));assert.ok(g.placeJ2Kit(s,p).ok);const id=s.j2!.kits[0].id;assert.ok(g.attachJ2Ramp(s,id).ok);stand(s,j2Point(p,1.35,.75));assert.ok(g.attachJ3Extension(s,id).ok);
 s.bag={bois:1000,pierre:1000,fibre:100,baies:0};let extra:g.P|undefined;
 outer:for(let x=-40;x<=40;x+=2.5)for(let z=-40;z<=40;z+=2.5){const q={x,z};if(g.constructionGround(s,x,z)<.5||g.dist(q,p)<7||g.dist(q,P42)<8||g.dist(q,s.rack)<5||g.dist(q,s.shelter)<5)continue;stand(s,q);if(s.buildings.length===96){if(g.canPlace(s,'feu',q).ok){extra=q;break outer;}}else g.place(s,'feu',q,0);}
 assert.equal(s.buildings.length,96);assert.ok(extra);addFixtureJ6(s);const r=g.restore(g.serialize(s),LAB)!;stand(r,extra);const before=bytes(r);assert.equal(g.place(r,'feu',extra,0).ok,false);assert.equal(bytes(r),before);stand(r,r.rack);const bag={...r.bag};assert.ok(chooseAndInstallSailFixture(r).ok);assert.deepEqual(r.bag,bag);assert.ok(g.restore(g.serialize(r),LAB));assert.equal(r.buildings.length,97);
});
test('distant real J2 kit, ramp and J3 extension remain purchasable in both orders with J6 D',()=>{
 const s=loaded(),p={x:-18.5,z:7.5,a:0};stand(s,j2Point(p,0,-2.65));assert.ok(g.placeJ2Kit(s,p).ok);const id=s.j2!.kits[0].id;assert.ok(g.attachJ2Ramp(s,id).ok);stand(s,j2Point(p,1.35,.75));assert.ok(g.attachJ3Extension(s,id).ok);
 assert.equal(s.serial,4);assert.ok(g.restore(g.serialize(s),LAB));
});
test('real supported casier cannot withdraw through L slab from a valid ground location; walk around and withdraw normally',()=>{
 const s=campJ6(),x=-21,z=6.5,p={x:x+.65,z:z+1.42-5.02,a:Math.PI};
 stand(s,{x:x+2.4,z:z+2.4});assert.ok(g.place(s,'caillebotis',{x,z},0).ok);const floor=s.buildings.at(-1)!;assert.ok(g.place(s,'casier',{x,z},0,false,false,{kind:'floor',ids:[floor.id]}).ok);const box=s.buildings.at(-1)!;assert.ok(g.transferCrate(s,box.id,'bois','deposit').ok);
 addFixtureJ6(s,'L',p,false,'fixed');stand(s,{x:-23,z:9.1});const live=g.restore(g.serialize(s),LAB)!;assert.ok(g.transferCrate({...structuredClone(live),j6:undefined},box.id,'bois','withdraw').ok);
 const before=bytes(live);assert.equal(g.transferCrate(live,box.id,'bois','withdraw').ok,false);assert.equal(g.withdrawCrate(live,box.id).ok,false);assert.equal(g.transferCrate(live,box.id,'bois','deposit').ok,false);assert.equal(bytes(live),before);
 stand(live,{x:x-2.4,z:z-1.6});assert.ok(g.transferCrate(live,box.id,'bois','withdraw').ok);assert.ok(g.restore(g.serialize(live),LAB));
});
