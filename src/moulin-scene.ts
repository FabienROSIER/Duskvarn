import {Group,InstancedMesh,Matrix4,Mesh,type Object3D} from 'three';
import {moulinRetryUrl,moulinRotation,newMoulinAssetSlot,rackBoardPose} from './lab-moulin-visual.ts';
import {constructionGround,dist,type State} from './world.ts';
import type {MoulinParts} from './moulin-blender.ts';

type Pose={sawId:string;energy:number;rack:number};
const url=new URL('./assets/moulin-relais.glb',import.meta.url).href;
export function createMoulinScene(stage:Object3D,canvas:HTMLCanvasElement){
 const slot=newMoulinAssetSlot(async n=>(await import('./moulin-blender.ts')).makeMoulinBlender(moulinRetryUrl(url,n)));
 const frame=new Group(),head=new Group();stage.add(frame,head);
 frame.visible=head.visible=false;
 let rotor:Mesh|undefined,shaft:Mesh|undefined,pinion:Mesh|undefined,boards:InstancedMesh|undefined,
     owner:State|undefined,id='',energy=0,angle=0;
 function build(model:MoulinParts){
  const copy=(part:Mesh)=>new Mesh(part.geometry,part.material);
  rotor=copy(model.rotor);head.add(copy(model.head),rotor);
  shaft=copy(model.shaft);shaft.position.set(0,1.85,-.30);
  pinion=copy(model.pinion);pinion.position.set(0,1.55,-.328);
  boards=new InstancedMesh(model.board.geometry,model.board.material,12);boards.count=0;boards.frustumCulled=false;
  for(let i=0;i<12;i++)boards.setMatrixAt(i,new Matrix4().makeTranslation(...rackBoardPose(i)));
  frame.add(copy(model.frame),shaft,pinion,boards);
  frame.traverse(o=>{if(o instanceof Mesh){o.castShadow=true;o.receiveShadow=true;}});
  head.traverse(o=>{if(o instanceof Mesh)o.castShadow=true;});
 }
 function hide(){frame.visible=head.visible=false;delete canvas.dataset.moulinRack;delete canvas.dataset.moulinAngle;delete canvas.dataset.moulinEnergy;}
 function sync(s:State,pose:Pose|undefined,reduced:boolean){
  if(!pose){owner=undefined;hide();return;}
  if(s!==owner||pose.sawId!==id){owner=s;id=pose.sawId;energy=pose.energy;angle=0;}
  angle=moulinRotation(angle,energy,pose.energy,reduced);
  energy=pose.energy;
  const b=s.buildings.find(o=>o.id===pose.sawId&&o.kind==='scierie');
  const model=slot.model();
  if(!b||!model||dist(b,s.player)>42){hide();return;}
  if(!rotor)build(model);
  const y=constructionGround(s,b.x,b.z);
  frame.position.set(b.x,y,b.z);frame.rotation.y=b.a;
  head.position.set(b.x,y+2.55,b.z); // nord monde, pas de lacet scierie
  const safeAngle=reduced?0:angle;
  rotor!.rotation.z=safeAngle;shaft!.rotation.y=safeAngle;pinion!.rotation.z=-safeAngle;
  boards!.count=Math.max(0,Math.min(12,pose.rack));frame.visible=head.visible=true;
  canvas.dataset.moulinRack=String(boards!.count);canvas.dataset.moulinAngle=safeAngle.toFixed(5);canvas.dataset.moulinEnergy=energy.toFixed(3);
 }
 return {request:slot.request,status:slot.status,sync,hide,angle:()=>angle,dispose(){
  frame.removeFromParent();head.removeFromParent();boards?.dispose();slot.dispose();
 }};
}
