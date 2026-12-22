/** Dedicated low alpine riding pose using the real Naufragé rig; fallback is always seated. */
import * as T from 'three';
import {GLTFLoader} from 'three/addons/loaders/GLTFLoader.js';
import {inspectHeroRig} from './heros-rig.ts';
import {solveTwoSegments} from './hero-gait.ts';
import {aimLimb} from './heros-pose.ts';
import {releaseStaticModel} from './detruire-maillage.ts';
const v=(x:number,y:number,z:number)=>new T.Vector3(x,y,z);
function beam(root:T.Group,a:T.Vector3,b:T.Vector3,r:number,mat:T.Material){
 const m=new T.Mesh(new T.CylinderGeometry(r*.92,r,a.distanceTo(b),6,1),mat);m.position.copy(a).lerp(b,.5);
 m.quaternion.setFromUnitVectors(v(0,1,0),b.clone().sub(a).normalize());root.add(m);return m;
}
function block(root:T.Group,w:number,h:number,l:number,x:number,y:number,z:number,mat:T.Material){const m=new T.Mesh(new T.BoxGeometry(w,h,l),mat);m.position.set(x,y,z);root.add(m);return m;}
export function fallbackMassifActor(mode:'walk'|'row'|'sled'){
 const group=new T.Group();group.name='massif-'+mode+'-secours';
 const cloth=new T.MeshStandardMaterial({color:0x435f5e,roughness:.92}),pants=new T.MeshStandardMaterial({color:0x5d4938,roughness:1}),skin=new T.MeshStandardMaterial({color:0xd9aa79,roughness:1}),boot=new T.MeshStandardMaterial({color:0x3e382f,roughness:1}),belt=new T.MeshStandardMaterial({color:0xa87849,roughness:.88});
 const walking=mode==='walk',sled=mode==='sled';
 const hips=walking?v(0,.92,0):sled?v(0,.49,-.18):v(0,.30,-.43);
 const torso=block(group,.58,.64,.34,hips.x,hips.y+.31,hips.z+.055,cloth);torso.rotation.x=walking?.04:.18;
 block(group,.57,.10,.35,hips.x,hips.y+.03,hips.z,belt);
 const head=new T.Mesh(new T.DodecahedronGeometry(.234,0),skin);head.position.set(0,hips.y+.88,hips.z+.14);group.add(head);
 for(const side of [-1,1]){
  const h=v(side*.18,hips.y,hips.z),k=walking?v(side*.18,.55,.045):sled?v(side*.32,.8836,-.1524):v(side*.21,.53,.01);
  const a=walking?v(side*.18,.19,.015):sled?v(side*.136,.56,-.049):v(side*.21,.23,.26);
  beam(group,h,k,.12,pants);beam(group,k,a,.102,pants);
  block(group,.24,.20,.36,a.x,a.y-.08,a.z+.055,boot);
  const shoulder=v(side*.30,hips.y+.54,hips.z+.04),elbow=walking?v(side*.36,hips.y+.29,hips.z+.05):v(side*.36,hips.y+.29,hips.z+.16);
  const hand=walking?v(side*.36,hips.y+.07,hips.z+.13):sled?v(side*.26,.83,.09):v(side*.57,.54,.11);
  beam(group,shoulder,elbow,.092,cloth);beam(group,elbow,hand,.077,cloth);
  block(group,.13,.14,.12,hand.x,hand.y,hand.z,skin);
 }
 return group;
}
/** Pose the real rig once in sled-local coordinates. No animation/position is written to the game. */
export function poseMassifRider(scene:T.Object3D){
 const rig=inspectHeroRig(scene);if(!rig.ok)return null;
 const {bones,markers}=rig;const W=(b:T.Object3D)=>b.getWorldPosition(new T.Vector3());
 scene.updateWorldMatrix(true,true);
 const spine=bones.Spine,head=scene.getObjectByName('Head');
 const capeAnchor=new T.Group();capeAnchor.name='massif-rider-cape';capeAnchor.matrixAutoUpdate=false;
 capeAnchor.matrix.copy(spine.matrixWorld.clone().invert().multiply(scene.matrixWorld));capeAnchor.visible=false;
 const legs=([
  [bones.Thigh_L,bones.Shin_L,bones.Foot_L,markers.Sole_L,1],
  [bones.Thigh_R,bones.Shin_R,bones.Foot_R,markers.Sole_R,-1]
 ] as const).map(([a,b,c,sole,side])=>({a,b,c,sole,side,thigh:W(a).distanceTo(W(b)),shin:W(b).distanceTo(W(c)),
  ankleFromSole:W(c).sub(W(sole)),q:c.getWorldQuaternion(new T.Quaternion()),aimA:aimLimb(a,b),aimB:aimLimb(b,c)}));
 const arms=([
  [bones.UpperArm_L,bones.ForeArm_L,bones.Hand_L,1],
  [bones.UpperArm_R,bones.ForeArm_R,bones.Hand_R,-1]
 ] as const).map(([a,b,c,side])=>({a,b,c,side,aLen:W(a).distanceTo(W(b)),bLen:W(b).distanceTo(W(c)),aimA:aimLimb(a,b),aimB:aimLimb(b,c)}));
 const axis=(bone:T.Bone)=>v(1,0,0).applyQuaternion(bone.getWorldQuaternion(new T.Quaternion()).invert());
 const sa=axis(spine),ha=head instanceof T.Bone?axis(head):null;
 bones.Hips.position.copy(bones.Hips.parent!.worldToLocal(scene.localToWorld(v(0,.49,-.18))));
 spine.quaternion.multiply(new T.Quaternion().setFromAxisAngle(sa,.18));if(head instanceof T.Bone&&ha)head.quaternion.multiply(new T.Quaternion().setFromAxisAngle(ha,-.09));
 scene.updateWorldMatrix(true,true);
 for(const l of legs){
  const soleTarget=scene.localToWorld(v(l.side*.136,.360,.035)),target=soleTarget.clone().add(l.ankleFromSole),out={knee:new T.Vector3(),ankle:new T.Vector3(),limited:false};
  solveTwoSegments(W(l.a),target,v(l.side*.04,1,.65),l.thigh,l.shin,out);
  if(out.limited||!l.aimA(out.knee)||!l.aimB(out.ankle))return null;
  l.c.quaternion.copy(l.c.parent!.getWorldQuaternion(new T.Quaternion()).invert().multiply(l.q));scene.updateWorldMatrix(true,true);
  if(W(l.sole).distanceTo(soleTarget)>1e-4)return null;
 }
 // Hands rest against elevated knees; no impossible grip on the low tow rope.
 for(const a of arms){const target=scene.localToWorld(v(a.side*.26,.83,.09)),out={knee:new T.Vector3(),ankle:new T.Vector3(),limited:false};
  solveTwoSegments(W(a.a),target,v(a.side,.05,.35),a.aLen,a.bLen,out);
  if(out.limited||!a.aimA(out.knee)||!a.aimB(out.ankle))return null;
 }
 spine.add(capeAnchor);scene.updateWorldMatrix(true,true);return {capeAnchor,triangles:rig.triangles};
}
export function makeMassifRider(heroUrl:string|null,capeUrl:string|null){
 const group=new T.Group();group.name='massif-rider';
 const fallback=fallbackMassifActor('sled');group.add(fallback);
 let source:T.Object3D|null=null,anchor:T.Group|null=null,cape:T.Object3D|null=null,dead=false,wantsCape=false,loadingCape=false,attemptCape=false;
 async function tryCape(){
  if(!wantsCape||!anchor||!capeUrl||cape||loadingCape||attemptCape||dead)return;
  loadingCape=true;attemptCape=true;let scene:T.Object3D|undefined;
  try{scene=(await new GLTFLoader().loadAsync(capeUrl)).scene;const m=scene.getObjectByName('CapeDoublee');
   if(dead||!(m instanceof T.Mesh)||!(m.material instanceof T.MeshStandardMaterial)||!m.material.map){releaseStaticModel(scene);return;}
   cape=scene;anchor.add(scene);anchor.visible=wantsCape;
  }catch{if(scene&&cape!==scene)releaseStaticModel(scene);}finally{loadingCape=false;}
 }
 const ready=async()=>{
  if(!heroUrl)return;let scene:T.Object3D|undefined;
  try{scene=(await new GLTFLoader().loadAsync(heroUrl)).scene;if(dead){releaseStaticModel(scene);return;}
   const rig=poseMassifRider(scene);if(!rig){releaseStaticModel(scene);return;}
   source=scene;anchor=rig.capeAnchor;group.add(scene);fallback.visible=false;void tryCape();
  }catch{if(scene&&source!==scene)releaseStaticModel(scene);}
 };
 const promise=ready();
 return {group,ready:promise,status:()=>source?'blender' as const:'secours' as const,
  setCape(on:boolean){if(dead)return;wantsCape=on;if(anchor)anchor.visible=on&&!!cape;void tryCape();},
  get capeVisible(){return !!anchor?.visible;},
  dispose(){if(dead)return;dead=true;releaseStaticModel(fallback);if(source)releaseStaticModel(source);group.removeFromParent();group.clear();source=null;anchor=null;cape=null;}};
}
