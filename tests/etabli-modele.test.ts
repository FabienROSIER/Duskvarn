import {test} from 'node:test';
import assert from 'node:assert/strict';
import * as T from 'three';
import {selectWorkbench} from '../src/etabli-modele.ts';

function workbench(){
  const scene=new T.Scene();
  const g=new T.BoxGeometry(2.10,1.51,1.06);
  g.translate(0,.595,0);
  const texture=new T.Texture();
  const mesh=new T.Mesh(g,new T.MeshStandardMaterial({map:texture}));
  mesh.name='Workbench';
  scene.add(mesh);
  return {scene,mesh,texture};
}

test('retient la géométrie et la matière texturée d’un seul établi à la bonne échelle',()=>{
  const {scene,mesh,texture}=workbench();
  const model=selectWorkbench(scene);
  assert.ok(model);
  assert.equal(model.geometry,mesh.geometry);
  assert.equal(model.material.map,texture);
});

test('refuse l’export s’il manque la matière, si la table est excentrée ou si le GLB contient deux volumes',()=>{
  const a=workbench();a.mesh.material.map=null;
  assert.equal(selectWorkbench(a.scene),null);
  const b=workbench();b.mesh.geometry.translate(.38,0,0);
  assert.equal(selectWorkbench(b.scene),null);
  const c=workbench();c.scene.add(c.mesh.clone());
  assert.equal(selectWorkbench(c.scene),null);
});

test('refuse une transformation d’objet ; la même géométrie doit aussi s’aligner sur l’aperçu',()=>{
  const a=workbench();a.mesh.rotation.y=Math.PI/4;
  assert.equal(selectWorkbench(a.scene),null);
  const b=workbench();b.scene.scale.setScalar(.3);
  assert.equal(selectWorkbench(b.scene),null);
});
