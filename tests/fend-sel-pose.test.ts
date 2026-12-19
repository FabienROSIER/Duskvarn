import {strict as assert} from 'node:assert';
import {test} from 'node:test';
import {sampleFendSelPose,fendVisualMaySwap} from '../src/fend-sel-pose.ts';

test('la pose annonce la charge dès la première image sans dépendre d’une oscillation',()=>{
  let first=sampleFendSelPose('alerte',0,false);
  assert.deepEqual(first,sampleFendSelPose('alerte',25,false));
  assert.deepEqual(first,sampleFendSelPose('alerte',0,true));
  assert.equal(first.cue,true);
  assert.equal(first.seam,true);
  assert.ok(first.shellSpread>.4 && first.pitch>0 && first.claws>.2);
});
test('la charge garde la fente mais plonge le corps, sans signal trompeur à la fuite',()=>{
  const charge=sampleFendSelPose('charge',.9,true);
  const flee=sampleFendSelPose('fuite',.9,true);
  assert.equal(charge.cue,false);
  assert.equal(charge.seam,true);
  assert.ok(charge.pitch<0 && charge.height<0);
  assert.equal(flee.cue,false);assert.equal(flee.seam,false);
});
test('le mouvement réduit retire le balancement, pas les postures utiles',()=>{
  for(const phase of ['traque','alerte','charge','fuite'] as const){
    const reduced=sampleFendSelPose(phase,1,true),live=sampleFendSelPose(phase,1,false);
    assert.equal(reduced.steps,0);
    assert.equal(reduced.pitch,live.pitch);assert.equal(reduced.seam,live.seam);
    assert.equal(reduced.cue,live.cue);
    if(phase!=='alerte')assert.notEqual(live.steps,0);
  }
});
test('le fichier arrivé trop tard ne remplace pas la silhouette pendant une attaque',()=>{
  assert.equal(fendVisualMaySwap(undefined),true);
  assert.equal(fendVisualMaySwap('traque'),true);
  assert.equal(fendVisualMaySwap('alerte'),false);
  assert.equal(fendVisualMaySwap('charge'),false);
  assert.equal(fendVisualMaySwap('fuite'),false);
});
