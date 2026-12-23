import {InstancedMesh,Mesh,MeshStandardMaterial,Object3D,SkinnedMesh} from 'three';
import {GLTFLoader} from 'three/addons/loaders/GLTFLoader.js';
import {releaseStaticModel} from './detruire-maillage.ts';
import {constructionDeadline} from './construction-blender.ts';

export const CARRELET_HAUT=-.23;
export const CARRELET_BAS=.35;
const zero=[0,0,0];
const seated=[0,.83,1.18] as const;
function neutral(node:Object3D,at:readonly number[]){
  return node.position.toArray().every((v,i)=>Math.abs(v-at[i])<1e-5)&&
    node.quaternion.toArray().every((v,i)=>Math.abs(v-(i===3?1:0))<1e-5)&&
    node.scale.toArray().every(v=>Math.abs(v-1)<1e-5);
}
function pick(parent:Object3D,name:string,at:readonly number[],count:number){
  const n=parent.children.find(n=>n.name===name);
  return n&&n.children.length===count&&neutral(n,at)?n:null;
}
function part(node:Object3D|null):MeshStandardMaterial|null{
  if(!(node instanceof Mesh)||node instanceof InstancedMesh||node instanceof SkinnedMesh)return null;
  const m=node.material;
  const p=node.geometry.getAttribute('position'),n=node.geometry.getAttribute('normal'),uv=node.geometry.getAttribute('uv');
  return m instanceof MeshStandardMaterial&&m.map&&!m.transparent&&m.opacity===1&&p?.itemSize===3
    &&n?.itemSize===3&&p.count===n.count&&uv?.itemSize===2&&uv.count===p.count?m:null;
}
export function selectCarreletRig(scene:Object3D){
  if(scene.children.length!==1)return null;
  const root=pick(scene,'CarreletRoot',zero,4);
  if(!root||root instanceof Mesh)return null;
  const bras=pick(root,'Bras',[0,1.61,2.04],1);
  const filet=bras&&pick(bras,'Filet',[0,0,2.78],0);
  const seat=pick(root,'PoseBloc',seated,0);
  const m=part(bras);
  if(!bras||!filet||!seat||seat instanceof Mesh||!m||
    part(filet)!==m||part(pick(root,'Bati',zero,0))!==m||part(pick(root,'Logement',zero,0))!==m)return null;
  return {bras,filet,seat};
}
function validWeight(scene:Object3D){
  const root=pick(scene,'ContrepoidsRoot',zero,1);
  return scene.children.length===1&&root&&!(root instanceof Mesh)&&!!part(pick(root,'Bloc',zero,0));
}
async function load(url:string,valid:(scene:Object3D)=>unknown,description:string){
  const {scene}=await new GLTFLoader().loadAsync(url);
  if(!valid(scene)){releaseStaticModel(scene);throw Error(description);}
  return scene;
}
export async function makeContrepoidsBlender(url:string){
  const scene=await load(url,validWeight,'Contrepoids : pivot, maillage ou atlas hors contrat.');
  let disposed=false;
  return {scene,dispose(){if(!disposed){disposed=true;releaseStaticModel(scene);}}};
}
export async function makeCarreletBlender(carreletUrl:string,contrepoidsUrl:string){
  const [rack,block]=await Promise.allSettled([
    constructionDeadline(async()=>{const scene=await load(carreletUrl,selectCarreletRig,'Carrelet : pivots, maillage ou atlas hors contrat.');return {scene,dispose:()=>releaseStaticModel(scene)};}),
    constructionDeadline(()=>makeContrepoidsBlender(contrepoidsUrl)),
  ]);
  if(rack.status==='rejected'){
    if(block.status==='fulfilled')block.value.dispose();
    throw rack.reason;
  }
  const scene=rack.value.scene;
  if(block.status==='rejected'){releaseStaticModel(scene);throw block.reason;}
  const rig=selectCarreletRig(scene)!;
  const weight=block.value.scene;
  // Hide before exposing the assembly. Mounted state and animated progress
  // are exclusively supplied by the caller; this view owns neither.
  weight.visible=false;rig.seat.add(weight);
  let disposed=false;
  const pose=(abaissement:number,mounted:boolean)=>{
    if(disposed)return;
    const t=Number.isFinite(abaissement)?Math.max(0,Math.min(1,abaissement)):0;
    const angle=CARRELET_HAUT+(CARRELET_BAS-CARRELET_HAUT)*t;
    rig.bras.rotation.x=angle;
    rig.filet.rotation.x=-angle;
    weight.position.y=-.09*(1-t);
    weight.visible=mounted;
  };
  pose(0,false);
  return {scene,pose,dispose(){
    if(!disposed){disposed=true;rig.seat.remove(weight);block.value.dispose();releaseStaticModel(scene);}
  }};
}
