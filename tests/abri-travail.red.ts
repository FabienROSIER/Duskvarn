// Explicit future RED, not part of the production native test glob.
import {test} from 'node:test';
import assert from 'node:assert/strict';
import {newWorld,canPlace,place,serialize,constructionGround} from '../src/world.ts';

function site(){
 const s=newWorld(118);
 Object.assign(s.player,{x:-9,z:14.2});
 s.bag={bois:50,pierre:50,fibre:50,baies:0};
 const roof={x:-9,z:17},saw={x:-9,z:16.35};
 const delta=constructionGround(s,saw.x,saw.z)-constructionGround(s,roof.x,roof.z);
 assert.ok(Math.abs(delta-(-.0198960561734096))<1e-5);
 return {s,roof,saw};
}
for(const order of [['toit','scierie'],['scierie','toit']] as const)test('future socket high side, order '+order.join(' → '),()=>{
 const {s,roof,saw}=site(),points={toit:roof,scierie:saw};
 assert.ok(place(s,order[0],points[order[0]],0).ok);
 const before=serialize(s);
 const check=canPlace(s,order[1],points[order[1]],0);
 assert.equal(serialize(s),before);
 // This exact actual mesh pair has no intersections; the existing radial
 // anti-overlap guard nevertheless refuses it. Replace only this socket case.
 assert.ok(check.ok,check.why);
 assert.ok(place(s,order[1],points[order[1]],0).ok);
 assert.equal(s.buildings.length,2);
});
test('the low side must not be admitted merely because objects are close',()=>{
 const {s,roof}=site();assert.ok(place(s,'toit',roof,0).ok);
 assert.equal(canPlace(s,'scierie',{x:roof.x,z:roof.z+.65},0).ok,false);
});
