import {test} from 'node:test';
import assert from 'node:assert/strict';
import {createSoundscape,scorePhrase} from '../src/audio.ts';
test('réglages indépendants, normalisés, et snapshot sans mutation',()=>{
 const score=createSoundscape();
 score.setLevels({effects:0,music:.19});
 assert.deepEqual(score.getLevels(),{ambience:.7,effects:0,music:.19});
 score.setLevels({ambience:7,effects:NaN,music:-3});
 assert.deepEqual(score.getLevels(),{ambience:1,effects:0,music:0});
 const snapshot=score.getLevels();snapshot.effects=.89;
 assert.equal(score.getLevels().effects,0);
 score.dispose();
});
test('192 phrases originales distinctes, sobres et déterministes',()=>{
 const signatures=new Set<string>();
 for(const mood of ['exploration','refuge','tension'] as const)for(let i=0;i<64;i++){
  const p=scorePhrase(mood,i);
  assert.deepEqual(p,scorePhrase(mood,i));
  assert.ok(p.length>=10.4&&p.length<=18.6);
  assert.ok(p.notes.length>=2&&p.notes.length<=4);
  assert.ok(p.notes.every(n=>n.duration+n.at<p.length&&n.strength<=.034));
  signatures.add(JSON.stringify(p));
 }
 assert.equal(signatures.size,192);
});
