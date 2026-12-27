import {test} from 'node:test';
import assert from 'node:assert/strict';
import {captureFrozenNativeFacts} from '../src/identified-native-facts.ts';

test('exact complete native data graph witnesses detect nested geometry, data not serialized, and equivalent replacement refs',()=>{
 const world={serial:4,bag:{bois:2},j6:{version:2,references:[{pose:{x:1,z:2},members:[{kind:'D'}]}]},nodes:[{id:1,x:4,z:6,max:8,left:8}],chart:{docks:{home:{land:{x:5,z:7}}}},transient:undefined};
 const core={world};const before=captureFrozenNativeFacts(core);assert.ok(before&&before());
 world.nodes[0].x++;assert.equal(before(),false);world.nodes[0].x--;assert.equal(before(),true);
 world.j6.references[0].pose.x++;assert.equal(before(),false);world.j6.references[0].pose.x--;assert.equal(before(),true);
 world.chart.docks.home.land={...world.chart.docks.home.land};assert.equal(before(),false);
 const fresh=captureFrozenNativeFacts(core);assert.ok(fresh&&fresh());delete (world as Partial<typeof world>).transient;assert.equal(fresh(),false);
});
test('exact native witness rejects unsupported or changed descriptors without evaluating accessors or functions',()=>{
 let reads=0;const data={a:{x:1}};const before=captureFrozenNativeFacts(data);assert.ok(before&&before());Object.defineProperty(data.a,'x',{get(){reads++;return 1},enumerable:true,configurable:true});assert.equal(before(),false);assert.equal(captureFrozenNativeFacts(data),null);assert.equal(reads,0);
 assert.equal(captureFrozenNativeFacts({a:()=>1}),null);assert.equal(captureFrozenNativeFacts({a:new Map()}),null);
 const x={a:0,b:undefined};const same=captureFrozenNativeFacts(x);assert.ok(same&&same());x.a=-0;assert.equal(same(),false);
});
