import {strict as assert} from 'node:assert';
import {serialize,useCable,worldCableRoute,type State} from '../src/world.ts';
/** Native loaded snapshot for tests of the receiver, not a simulated journey or a UI manoeuvre.
 * Verify the obsolete distant command refuses untouched, then execute the actual source handoff. */
export function chargeBeforeReceiver(s:State,amount:number){
 const before=serialize(s),foot={x:s.player.x,z:s.player.z};
 assert.equal(useCable(s,{kind:'dispatch',amount}).ok,false);assert.equal(serialize(s),before);
 Object.assign(s.player,worldCableRoute(s).source);assert.ok(useCable(s,{kind:'dispatch',amount}).ok);
 Object.assign(s.player,foot);return s;
}
