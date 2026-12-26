import {test} from 'node:test';
import assert from 'node:assert/strict';
import {j6LabEnabled,j6ReleaseEnabled,j6FeatureEnabled,j6Codec} from '../src/j6-lab-mode.ts';
import {saveKey} from '../src/carnets-accueil.ts';
test('Node and default feature are inactive without Vite release candidate or explicit DEV opt-in',()=>{
 assert.equal(j6LabEnabled,false);assert.equal(j6ReleaseEnabled,false);assert.equal(j6FeatureEnabled,false);assert.deepEqual(j6Codec(),{});assert.equal(saveKey('1'),'duskvarn-v1-1');
});
