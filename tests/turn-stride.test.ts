import {test} from 'node:test';
import assert from 'node:assert/strict';
import {turnStride} from '../src/turn-stride.ts';
test('un demi-tour raccourcit la foulée sans l’arrêter, un virage doux ne change rien',()=>{
 assert.equal(turnStride(0,0),1);
 assert.equal(turnStride(0,Math.PI/6),1);
 assert.equal(turnStride(0,Math.PI),.35);
 assert.equal(turnStride(0,-Math.PI),.35);
 assert.ok(turnStride(0,Math.PI/2)>.35&&turnStride(0,Math.PI/2)<1);
 assert.equal(turnStride(-Math.PI+.05,Math.PI-.05),1);
});
