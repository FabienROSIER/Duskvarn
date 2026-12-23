import {test} from 'node:test';import assert from 'node:assert/strict';
import {Group} from 'three';
import {makeDentRenderHost} from '../src/dent-render-host.ts';
import {makeDentScene} from '../src/dent-render-lab.ts';
test('native Dent scene host prepares offstage, attaches exactly once, hides without invalidating, releases and replaces seed',async()=>{
 const stage=new Group(),host=makeDentRenderHost(stage,seed=>makeDentScene(seed,{load:async()=>{throw Error('asset unavailable');}}));
 assert.ok(host.show(42)===null);
 const a=host.prepare(42);assert.equal(a.group.parent,null);assert.equal(host.prepare(42),a);assert.equal(stage.children.length,0);
 assert.equal(host.show(42),a);assert.ok(host.show(317)===null);assert.equal(host.show(42),a);assert.equal(stage.children.length,1);assert.equal(a.group.parent,stage);
 host.hide();assert.equal(a.group.parent,null);assert.equal(host.prepare(42),a);
 const b=host.prepare(317);assert.notEqual(b,a);assert.equal(a.status().model,'indisponible');assert.equal(a.group.children.length,0);
 assert.equal(b.group.parent,null);await b.request();assert.equal(b.status().model,'indisponible');
 assert.equal(host.show(317),b);assert.equal(stage.children.length,1);host.dispose();
 assert.equal(stage.children.length,0);assert.equal(b.group.children.length,0);
});
