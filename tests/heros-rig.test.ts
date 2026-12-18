import { strict as assert } from 'node:assert';
import { test } from 'node:test';
import { Bone, BoxGeometry, Float32BufferAttribute, Group, Mesh, MeshStandardMaterial, Object3D,
  Skeleton, SkinnedMesh, Texture, Uint16BufferAttribute } from 'three';
import { inspectHeroRig } from '../src/heros-rig.ts';

const names=['Hips','Spine','Cape','UpperArm_L','UpperArm_R','ForeArm_L','ForeArm_R','Hand_L','Hand_R',
  'Thigh_L','Thigh_R','Shin_L','Shin_R','Foot_L','Foot_R'];
function fixture(){
  const root=new Group(), geometry=new BoxGeometry(.9,2.35,.67), material=new MeshStandardMaterial({map:new Texture()});
  geometry.translate(0,1.175,0);
  const n=geometry.attributes.position.count, weights=new Float32Array(n*4), joints=new Uint16Array(n*4);
  for(let i=0;i<n;i++)weights[i*4]=1;
  geometry.setAttribute('skinWeight',new Float32BufferAttribute(weights,4));
  geometry.setAttribute('skinIndex',new Uint16BufferAttribute(joints,4));
  const body=new SkinnedMesh(geometry,material), skeleton=names.map(name=>{const b=new Bone();b.name=name;return b;});
  root.add(body);body.add(skeleton[0]);skeleton[0].add(...skeleton.slice(1));body.bind(new Skeleton(skeleton));
  for(const [name,bone,x] of [['Sole_L','Foot_L',.23],['Sole_R','Foot_R',-.23],['Grip_R','Hand_R',-.46]] as const){
    const marker=new Object3D();marker.name=name;marker.position.set(x,name==='Grip_R'?1:0,.14);
    root.getObjectByName(bone)!.add(marker);
  }
  return {root,body,material};
}

test('accepte un modèle texturé dont les semelles et la prise suivent les vrais os',()=>{
  const {root,body}=fixture();
  const result=inspectHeroRig(root);
  assert.equal(result.ok,true);
  if(!result.ok)throw Error(result.reason);
  assert.equal(result.bones.Hand_R,body.skeleton.getBoneByName('Hand_R'));
  assert.equal(result.markers.Grip_R.parent,result.bones.Hand_R);
});
test('refuse tout modèle sans véritable squelette texturé',()=>{
  const {root,material}=fixture();material.map=null;
  assert.equal(inspectHeroRig(root).ok,false);
  const flat=new Group();flat.add(new Object3D());
  assert.equal(inspectHeroRig(flat).ok,false);
});
test('refuse un marqueur absent ou placé hors de son articulation',()=>{
  const {root}=fixture();
  const marker=root.getObjectByName('Sole_L')!;root.add(marker);
  assert.equal(inspectHeroRig(root).ok,false);
  marker.removeFromParent();assert.equal(inspectHeroRig(root).ok,false);
});
test('refuse un asset hors échelle plutôt que remplacer le personnage par un modèle mal calé',()=>{
  const {root}=fixture();root.scale.multiplyScalar(.01);
  assert.equal(inspectHeroRig(root).ok,false);
});
test('compte aussi les matériaux des accessoires non skinnés dans le budget',()=>{
  const {root}=fixture();
  root.add(new Mesh(new BoxGeometry(.1,.1,.1),new MeshStandardMaterial()),
    new Mesh(new BoxGeometry(.1,.1,.1),new MeshStandardMaterial()));
  assert.equal(inspectHeroRig(root).ok,false);
});
