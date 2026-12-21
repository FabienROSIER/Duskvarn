import {test} from 'node:test';
import assert from 'node:assert/strict';
import type {Mesh,MeshBasicMaterial} from 'three';
import {createCarreletScene,type CarreletVisualState} from '../src/carrelet-scene.ts';

test('repère de contrepoids local, occulté par le relief, immobile en mouvement réduit',()=>{
  const scene=createCarreletScene(),lever={x:1,z:2},net={x:3,z:4};
  const data:CarreletVisualState={site:{lever,net},phase:'ground',blockAt:{x:6,z:8},pose:null,
    net:{phase:'unavailable',school:null}};
  const halo=scene.root.getObjectByName('repere-contrepoids') as Mesh & {material:MeshBasicMaterial};
  assert.ok(halo.material.depthTest);assert.equal(halo.material.depthWrite,false);
  const show=(phase:CarreletVisualState['phase'],reduced:boolean,dt=.1)=>
    scene.sync({...data,phase},()=>1,{x:2,z:5,a:0},dt,reduced,0);
  show('ground',true);assert.ok(halo.visible);
  assert.equal(halo.parent!.position.x,6);
  assert.equal(halo.parent!.position.z,8);
  show('ground',true,.5);assert.equal(halo.scale.x,1);assert.equal(halo.material.opacity,.58);
  assert.equal(halo.position.y,.17);
  show('received',true,.25);assert.ok(halo.visible);
  assert.equal(halo.position.y,.46);assert.equal(halo.scale.x,1.18);assert.equal(halo.material.opacity,.58);
  show('ground',true);assert.equal(halo.position.y,.17);assert.equal(halo.scale.x,1);
  show('received',false,.25);assert.ok(halo.visible);
  assert.notEqual(halo.material.opacity,.58);
  for(const phase of ['held','descending','mounted'] as const){show(phase,false);assert.equal(halo.visible,false);}
  scene.sync(null,()=>1,{x:0,z:0,a:0},.2,false,0);assert.equal(scene.root.visible,false);
  scene.dispose();
});
