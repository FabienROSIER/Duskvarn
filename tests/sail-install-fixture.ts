import assert from 'node:assert/strict';
import {choose,installSail,type State} from '../src/world.ts';
// Existing construction/model fixtures need the post-installation state. Preserve
// their original actor stance, but perform both native commands. Real walking is
// covered separately by rectification-logique-lot3.test and the tactile journey.
export function chooseAndInstallSailFixture(s:State){
 const before={...s.player},r=choose(s,'toit');assert.ok(r.ok,r.why);assert.equal(s.sailCarried,true);
 Object.assign(s.player,s.shelter);const installed=installSail(s);assert.ok(installed.ok,installed.why);
 Object.assign(s.player,before);return installed;
}
