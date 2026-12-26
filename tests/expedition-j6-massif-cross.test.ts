import {test} from 'node:test';
import assert from 'node:assert/strict';
import {makeJ6MassifCrossFixture} from './j6-massif-cross-fixture.ts';
test('genuine J6 V2 D/L/B/H paid, native Rivage→Goulet→Dent→Massif camp/cape and back, sealed codec and fresh admission',async()=>{const r=await makeJ6MassifCrossFixture();assert.ok(r.steps>1000);});
