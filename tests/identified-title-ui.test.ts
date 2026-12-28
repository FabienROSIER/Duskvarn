import {test} from 'node:test';
import assert from 'node:assert/strict';
import {createIdentifiedTitleUiGate} from '../src/identified-title-ui.ts';
test('one title UI reservation; stale/cancelled modal cannot authorize another gesture before exact cleanup',()=>{
 const g=createIdentifiedTitleUiGate(),seen:string[]=[];const off=g.subscribe(()=>seen.push(g.busy()?'busy':'idle'));
 const ordinary=g.reserve('ordinary','manager');assert.ok(ordinary);assert.equal(g.current(ordinary),true);assert.equal(g.permits('ordinary'),true);assert.equal(g.permits('alpine'),false);assert.equal(g.reserve('alpine','manager'),null);
 g.cancelView('manager');assert.equal(g.current(ordinary),false);assert.equal(g.busy(),true);assert.equal(g.permits('ordinary'),false);assert.equal(g.reserve('ordinary','title'),null);assert.equal(g.release(Object.freeze({}) as any),false);
 assert.equal(g.release(ordinary),true);const alpine=g.reserve('alpine','title');assert.ok(alpine);g.cancelView('manager');assert.equal(g.current(alpine),true);assert.equal(g.release(ordinary),false);assert.equal(g.permits('ordinary'),false);
 assert.equal(g.cancel(alpine),true);assert.equal(g.busy(),true);assert.equal(g.permits('alpine'),false);assert.equal(g.release(alpine),true);assert.deepEqual(seen,['busy','busy','idle','busy','busy','idle']);off();
});
