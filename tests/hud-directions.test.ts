import {test} from 'node:test';
import assert from 'node:assert/strict';
import {screenOctant,octantLabel,createHudFrameStamp} from '../src/hud-directions.ts';
test('huit capteurs vus à l’écran, même après rotation de la caméra',()=>{
 const dirs=[[0,-1],[1,-1],[1,0],[1,1],[0,1],[-1,1],[-1,0],[-1,-1]];
 for(const [i,[x,z]] of dirs.entries()){
  assert.equal(screenOctant(x,z,0),i);
  assert.equal(screenOctant(x,z,Math.PI/2),(i+2)%8);
 }
 assert.equal(octantLabel(3),'en bas à droite');
});

test('le premier HUD après remise à zéro dessine le repère même à la frame zéro',()=>{
 const stamp=createHudFrameStamp();
 assert.equal(stamp.take(0),true);
 assert.equal(stamp.take(0),false);
 stamp.reset();
 assert.equal(stamp.take(0),true);
 assert.equal(stamp.take(0),false);
 assert.equal(stamp.take(1),true);
});
