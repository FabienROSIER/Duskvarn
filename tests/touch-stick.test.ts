import assert from 'node:assert/strict';
import test from 'node:test';
import {TOUCH_DEAD_ZONE,shapeTouchStick} from '../src/touch-stick.ts';

const length=(p:{x:number;z:number})=>Math.hypot(p.x,p.z);
const close=(actual:number,expected:number)=>assert.ok(Math.abs(actual-expected)<1e-10,`${actual} ≠ ${expected}`);

test('le centre du manche est neutre dans toutes les directions',()=>{
  const delta=3/(84*.34);
  assert.deepEqual(shapeTouchStick(delta,0),{x:0,z:0});
  assert.deepEqual(shapeTouchStick(-delta/Math.SQRT2,delta/Math.SQRT2),{x:0,z:0});
  assert.deepEqual(shapeTouchStick(0,-TOUCH_DEAD_ZONE),{x:0,z:0});
  assert.ok(length(shapeTouchStick(.10,.10))>0); // zone radiale, pas deux axes bloqués indépendamment
});

test('la petite correction sort du seuil sans saut et garde son angle',()=>{
  const justOver=shapeTouchStick(TOUCH_DEAD_ZONE+1e-6,0);
  assert.ok(justOver.x>0&&justOver.x<2e-6);
  const mid=(1+TOUCH_DEAD_ZONE)/2;
  const diagonal=shapeTouchStick(.6*mid,-.8*mid);
  close(length(diagonal),.5);
  close(Math.atan2(diagonal.z,diagonal.x),Math.atan2(-.8,.6));
  const fine=shapeTouchStick(6/(84*.34),0);
  assert.ok(fine.x>.08&&fine.x<.12); // correction fine du canot possible
});

test('la butée conserve la vitesse maximale en axe et en diagonale',()=>{
  assert.deepEqual(shapeTouchStick(1,0),{x:1,z:0});
  const full=shapeTouchStick(-Math.SQRT1_2,Math.SQRT1_2);
  const beyond=shapeTouchStick(-3,3);
  close(length(full),1);
  close(length(beyond),1);
  close(full.x,beyond.x);
  close(full.z,beyond.z);
});
