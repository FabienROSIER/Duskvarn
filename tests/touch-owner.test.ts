import test from 'node:test';import assert from 'node:assert/strict';
import * as touch from '../src/touch-stick.ts';
test('owner reset releases captured pointer and rejects its subsequent move/end; fresh gesture drives analog',()=>{
 const create=(touch as any).createTouchOwner;assert.equal(typeof create,'function');
 const captures=new Set<number>();const target={setPointerCapture:(id:number)=>captures.add(id),hasPointerCapture:(id:number)=>captures.has(id),releasePointerCapture:(id:number)=>captures.delete(id)};
 const a=create();assert.equal(a.begin(7,target,'stick'),true);assert.equal(a.begin(8,target,'stick'),false);a.move(7,.5,0);assert.ok(a.vector().x>0&&a.vector().x<1);a.clear();assert.equal(captures.size,0);a.move(7,1,0);a.end(7);assert.deepEqual(a.vector(),{x:0,z:0});assert.equal(a.begin(8,target,'up'),true);assert.equal(a.begin(9,target,'right'),true);assert.deepEqual(a.vector(),{x:1,z:-1});a.end(8);assert.deepEqual(a.vector(),{x:1,z:0});a.clear();assert.equal(captures.size,0);
});
import {alpineMovement} from '../src/alpine-app.ts';
test('mixed keyboard and joystick stay within native helm authority bounds',()=>{const result=alpineMovement(new Set(['d','w']),new Map(),0,{x:.9,z:-.8});assert.equal(result.helm.steer,-1);assert.equal(result.helm.throttle,1);});
