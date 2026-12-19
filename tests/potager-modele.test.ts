import {test} from 'node:test';
import assert from 'node:assert/strict';
import * as T from 'three';
import {selectGarden} from '../src/potager-modele.ts';

function fixture(){
  const scene=new T.Scene(),map=new T.Texture();
  const material=new T.MeshStandardMaterial({map,side:T.DoubleSide});
  const shapes={
    Bed:[2.18,.61,1.54,.25],GrowFlax:[1.60,.79,1.02,.37],
    GrowBerries:[1.80,.48,1.20,.21],RipeBerries:[1.50,.22,.85,.41],
  } as const;
  const models=Object.fromEntries(Object.entries(shapes).map(([name,[w,h,d,y]])=>{
    const mesh=new T.Mesh(new T.BoxGeometry(w,h,d).translate(0,y,0),material);mesh.name=name;scene.add(mesh);return [name,mesh];
  }));
  return {scene,models};
}

test('sépare le bac, le lin, le feuillage de baies et les fruits mûrs avec le même atlas',()=>{
  const {scene,models}=fixture();
  const garden=selectGarden(scene);
  assert.ok(garden);
  assert.equal(garden.bed,models.Bed);
  assert.equal(garden.flax,models.GrowFlax);
  assert.equal(garden.berries,models.GrowBerries);
  assert.equal(garden.ripe,models.RipeBerries);
});

test('refuse les parties manquantes, décalées, excentrées ou texturées avec un autre matériau',()=>{
  let a=fixture();a.scene.remove(a.models.RipeBerries);assert.equal(selectGarden(a.scene),null);
  a=fixture();a.models.GrowFlax.position.y=.31;assert.equal(selectGarden(a.scene),null);
  a=fixture();a.models.Bed.geometry.translate(.38,0,0);assert.equal(selectGarden(a.scene),null);
  a=fixture();a.models.GrowBerries.material=a.models.GrowBerries.material.clone();assert.equal(selectGarden(a.scene),null);
});

test('refuse un budget de triangles dépassé pour les baies mûres, ou un mesh sans UV',()=>{
  let a=fixture();a.models.RipeBerries.geometry=new T.BoxGeometry(1.5,.22,.85,15,15,15).translate(0,.41,0);
  assert.equal(selectGarden(a.scene),null);
  a=fixture();a.models.GrowFlax.geometry.deleteAttribute('uv');
  assert.equal(selectGarden(a.scene),null);
});
