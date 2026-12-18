import { strict as assert } from 'node:assert';
import { test } from 'node:test';
import { Bone, Group, Vector3 } from 'three';
import { aimLimb } from '../src/heros-pose.ts';
test('vise le repère monde avec des axes Blender inclinés, sans déplacer la racine',()=>{
  const carrier=new Group(), hip=new Bone(), knee=new Bone(), ankle=new Bone();
  carrier.position.set(1,2,-3);carrier.rotation.y=.61;carrier.add(hip);hip.add(knee);knee.add(ankle);
  hip.position.set(.21,.98,0);hip.rotation.set(.37,.2,-.18);knee.position.set(.17,-.41,.09);
  knee.rotation.set(-.21,.13,-.10);ankle.position.set(-.21,-.37,.07);
  const a=aimLimb(hip,knee),b=aimLimb(knee,ankle),zero=carrier.position.clone();
  const h=hip.getWorldPosition(new Vector3());
  const wantKnee=h.clone().add(new Vector3(.10,-.3,.27).setLength(knee.position.length()));
  const wantAnkle=wantKnee.clone().add(new Vector3(-.26,-.3,-.03).setLength(ankle.position.length()));
  assert.equal(a(wantKnee),true);assert.equal(b(wantAnkle),true);
  assert.ok(knee.getWorldPosition(new Vector3()).distanceTo(wantKnee)<1e-8);
  assert.ok(ankle.getWorldPosition(new Vector3()).distanceTo(wantAnkle)<1e-8);
  assert.ok(carrier.position.equals(zero));
});
test('refuse une direction nulle au lieu de sauter sur une orientation par défaut',()=>{
  const bone=new Bone(),child=new Bone();child.position.set(0,-.4,0);bone.add(child);
  bone.rotation.z=.2;
  const aim=aimLimb(bone,child), q0=bone.quaternion.clone();
  assert.equal(aim(new Vector3()),false);
  assert.ok(bone.quaternion.equals(q0));
});
