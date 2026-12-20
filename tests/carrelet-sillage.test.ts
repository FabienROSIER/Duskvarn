import {test} from 'node:test';
import assert from 'node:assert/strict';
import {sillageCarrelet} from '../src/carrelet-sillage.ts';

test('le passage utile est sous le filet, pas sous le canot ni de l’autre côté du levier',()=>{
  const filet={x:148,z:3},levier={x:152.65,z:3};
  const approche=sillageCarrelet(levier,filet,1,'approche',false)!;
  const centre=sillageCarrelet(levier,filet,4.7,'sur-filet',false)!;
  assert.ok(approche.x<filet.x);
  assert.ok(Math.hypot(centre.x-filet.x,centre.z-filet.z)<.6);
  assert.equal(approche.onNet,false);assert.equal(centre.onNet,true);
  assert.equal(sillageCarrelet(levier,filet,6.6,'éloigné',false),null);
  assert.equal(sillageCarrelet(levier,filet,0,null,false),null);
});

test('en mouvement réduit le repère change d’emplacement, sans dérive continue',()=>{
  const filet={x:8,z:9},levier={x:7,z:10};
  const a=sillageCarrelet(levier,filet,3.8,'sur-filet',true)!;
  const b=sillageCarrelet(levier,filet,5.2,'sur-filet',true)!;
  assert.deepEqual(a,b);assert.equal(a.x,filet.x);assert.equal(a.z,filet.z);
  const c=sillageCarrelet(levier,filet,1,'approche',true)!;
  assert.notDeepEqual(a,c);
  assert.equal(sillageCarrelet(filet,filet,1,'approche',false),null);
  assert.equal(sillageCarrelet(levier,filet,NaN,'sur-filet',false),null);
});
