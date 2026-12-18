import {strict as assert} from 'node:assert';
import {test} from 'node:test';
import {Bone,BoxGeometry,Float32BufferAttribute,Group,Mesh,MeshStandardMaterial,Skeleton,SkinnedMesh,Texture,Uint16BufferAttribute} from 'three';
import {inspectFendSelRig} from '../src/fend-sel-rig.ts';

const feet=['FL','FR','BL','BR'] as const;
const names=['Anchor','Body','Plate_Center','Plate_L','Plate_R','Arm_L','Arm_R','Claw_L','Claw_R','Jaw_L','Jaw_R','Tip_L','Tip_R',...feet.flatMap(k=>['Leg_'+k,'Shin_'+k,'Sole_'+k])];
function fixture(){
  const root=new Group(),g=new BoxGeometry(3.05,1.35,2.74),mat=new MeshStandardMaterial({map:new Texture()});
  g.translate(0,.675,.23);
  const n=g.attributes.position.count, weights=new Float32Array(n*4);
  for(let i=0;i<n;i++)weights[i*4]=1;
  g.setAttribute('skinWeight',new Float32BufferAttribute(weights,4));
  g.setAttribute('skinIndex',new Uint16BufferAttribute(new Uint16Array(n*4),4));
  const skinned=new SkinnedMesh(g,mat);
  const skeleton=names.map(name=>{const bone=new Bone();bone.name=name;return bone});
  skinned.add(skeleton[0]);skeleton[0].add(...skeleton.slice(1));root.add(skinned);
  const byName=new Map(skeleton.map(b=>[b.name,b]));const body=byName.get('Body')!;
  for(const name of names.slice(2))body.add(byName.get(name)!);
  for(const side of ['L','R']){
    byName.get('Arm_'+side)!.add(byName.get('Claw_'+side)!);
    byName.get('Claw_'+side)!.add(byName.get('Jaw_'+side)!,byName.get('Tip_'+side)!);
  }
  for(const [i,name] of feet.entries()){
    byName.get('Leg_'+name)!.add(byName.get('Shin_'+name)!);
    skeleton[0].add(byName.get('Leg_'+name)!);
    const sole=byName.get('Sole_'+name)!;sole.position.set(i%2?-1:1,0,i<2?.83:-.83);
    byName.get('Shin_'+name)!.add(sole);
  }
  skinned.bind(new Skeleton(skeleton));
  return {root,mat};
}

test('reconnaît les deux valves et quatre semelles du modèle texturé',()=>{
  const rig=inspectFendSelRig(fixture().root);
  assert.ok(rig.ok);
  assert.equal(rig.bones.Plate_L.name,'Plate_L');
  assert.equal(rig.soles.FR.parent,rig.bones.Shin_FR);
});
test('refuse une semelle débranchée ou dupliquée',()=>{
  const {root}=fixture();const sole=root.getObjectByName('Sole_BR')!;
  root.add(sole);assert.equal(inspectFendSelRig(root).ok,false);
  root.getObjectByName('Shin_BR')!.add(sole,sole.clone());assert.equal(inspectFendSelRig(root).ok,false);
});
test('refuse un modèle non texturé, une deuxième passe, ou une largeur incompatible',()=>{
  const {root,mat}=fixture();const texture=mat.map;mat.map=null;
  assert.equal(inspectFendSelRig(root).ok,false);
  mat.map=texture;
  const accessory=new Mesh(new BoxGeometry(.1,.1,.1),mat);root.add(accessory);
  assert.equal(inspectFendSelRig(root).ok,false);
  root.remove(accessory);root.scale.multiplyScalar(.5);
  assert.equal(inspectFendSelRig(root).ok,false);
});
test('refuse une valve riggée quand elle ne suivrait pas le corps',()=>{
  const {root}=fixture();
  root.getObjectByName('Anchor')!.add(root.getObjectByName('Plate_L')!);
  assert.equal(inspectFendSelRig(root).ok,false);
});
