import {loadCalcaire} from './calcaire-fixture.ts';
const calcaire=await loadCalcaire();
import {test} from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {Box3,Mesh,Vector3} from 'three';
import {GLTFLoader} from 'three/addons/loaders/GLTFLoader.js';
import {makeShoalVisual,SHOAL_VISUAL_BUDGET} from '../src/shoal-visual.ts';

const raw=readFileSync(new URL('../src/assets/rivage.glb',import.meta.url));
const {scene}=await new GLTFLoader().parseAsync(Uint8Array.from(raw).buffer,'');
function geometry(name:string){
  const mesh=scene.getObjectByName(name);
  assert.ok(mesh instanceof Mesh,name);
  return mesh.geometry;
}
function triangles(name:string){
  const g=geometry(name);
  return (g.index?.count??g.attributes.position.count)/3;
}
function bounds(name:string){
  const g=geometry(name);
  g.computeBoundingBox();
  return g.boundingBox as Box3;
}

test('rivage : une pièce colorée par pivot, aucun placement de la planche dans le GLB',()=>{
  const names=['trunk','crown','stump','logs','rocks','reeds','berry','grass','shingle',
    'frame','canvas','wall','hearth','flame','winch','sail','cargo','hull','port',
    'starboard','basket','basalt','bent','ledge','stele','ashlar','plank','wreck','cliff','reef','lantern','fork','diamond'];
  assert.equal(scene.children.length,names.length);
  for(const name of names){
    const g=geometry(name);
    assert.deepEqual(scene.getObjectByName(name)!.position.toArray(),[0,0,0]);
    assert.equal(g.attributes.color.count,g.attributes.position.count,name);
    assert.equal(g.attributes.normal.count,g.attributes.position.count,name);
    assert.ok(triangles(name)>0);
    assert.ok(Number.isFinite(bounds(name).getSize(new Vector3()).length()),name);
  }
  assert.ok(triangles('grass')<=6);
  assert.ok(bounds('trunk').intersectsBox(bounds('crown')));
  assert.ok(bounds('crown').min.y>2.7);
  assert.ok(bounds('stump').max.y<.6);
  assert.ok(bounds('ledge').min.y>2);
});

test('canot : encombrement de la coque et avirons symétriques autour de leurs tolets',()=>{
  const hull=bounds('hull'),size=hull.getSize(new Vector3());
  assert.ok(size.x>1.3&&size.x<1.9&&size.z>3.1&&size.z<4.2);
  assert.ok(hull.min.y<0&&hull.max.y>.5);
  assert.ok(triangles('hull')+triangles('port')+triangles('starboard')<1400);
  assert.ok(bounds('port').min.x< -1.5&&bounds('starboard').max.x>1.5);
  for(const oar of ['port','starboard'])assert.ok(bounds(oar).containsPoint(new Vector3()));
});

test('Goulet : le basalte et les touffes Blender respectent le budget de visite',()=>{
  const models={basalt:geometry('basalt'),bent:geometry('bent')};
  for(let seed=0;seed<32;seed++){
    const group=makeShoalVisual(seed,'visite',models,calcaire.model.AiguilleCalcaire);
    let total=0;
    for(const obj of group.children){
      assert.ok(obj instanceof Mesh);
      const g=obj.geometry;
      total+=(g.index?.count??g.attributes.position.count)/3*('count' in obj?Number(obj.count):1);
    }
    assert.equal(group.children.length,SHOAL_VISUAL_BUDGET.visite.drawCalls);
    assert.ok(total<=SHOAL_VISUAL_BUDGET.visite.triangles,seed+' : '+total);
  }
});
