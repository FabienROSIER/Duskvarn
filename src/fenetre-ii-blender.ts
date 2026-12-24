import * as T from 'three';
import {GLTFLoader,type GLTF} from 'three/addons/loaders/GLTFLoader.js';
import {releaseStaticModel} from './detruire-maillage.ts';

type Panel=T.Mesh<T.BufferGeometry,T.MeshStandardMaterial>;
type Point=[number,number];
const identity=new T.Matrix4().elements;
const EPS=1e-5;

const near=(a:number,b:number,tol=EPS)=>Number.isFinite(a)&&Math.abs(a-b)<=tol;
const isIdentity=(m:T.Matrix4)=>m.elements.every((v,i)=>near(v,identity[i]));
const sameMatrix=(a:T.Matrix4,b:T.Matrix4)=>a.elements.every((v,i)=>near(v,b.elements[i]));
const neutralTransform=(o:T.Object3D)=>o.position.lengthSq()===0&&o.scale.x===1&&o.scale.y===1&&o.scale.z===1&&
  o.quaternion.x===0&&o.quaternion.y===0&&o.quaternion.z===0&&Math.abs(o.quaternion.w)===1;

function clip(poly:Point[],axis:0|1,bound:number,sign:number):Point[]{
  if(!poly.length)return [];
  const out:Point[]=[];
  let previous=poly[poly.length-1],prevInside=sign*(previous[axis]-bound)>=0;
  for(const p of poly){
    const inside=sign*(p[axis]-bound)>=0;
    if(inside!==prevInside){
      const t=(bound-previous[axis])/(p[axis]-previous[axis]);
      out.push([previous[0]+t*(p[0]-previous[0]),previous[1]+t*(p[1]-previous[1])]);
    }
    if(inside)out.push(p);
    previous=p;prevInside=inside;
  }
  return out;
}

/** The authored opening is a straight, empty 1.00 × .90 m prism through the full depth.
 * An envelope-only test would accept a plugged aperture. Reject even an edge-on
 * triangle inside the inset rectangle (zero projected area is not enough).
 * Executed only when accepting the single static mesh, not per frame.
 */
function clearAperture(p:T.BufferAttribute,index:T.BufferAttribute){
  const left=-.5+EPS,right=.5-EPS,bottom=.86+EPS,top=1.76-EPS;
  for(let i=0;i<index.count;i+=3){
    const a=index.getX(i),b=index.getX(i+1),c=index.getX(i+2);
    const x0=p.getX(a),x1=p.getX(b),x2=p.getX(c),y0=p.getY(a),y1=p.getY(b),y2=p.getY(c);
    if(Math.max(x0,x1,x2)<left||Math.min(x0,x1,x2)>right||Math.max(y0,y1,y2)<bottom||Math.min(y0,y1,y2)>top)continue;
    let poly:Point[]=[[x0,y0],[x1,y1],[x2,y2]];
    poly=clip(poly,0,left,1);poly=clip(poly,0,right,-1);
    poly=clip(poly,1,bottom,1);poly=clip(poly,1,top,-1);
    if(poly.length)return false;
  }
  return true;
}


const names=['WindowWallII_Frame','WindowWallII_ShutterLeft','WindowWallII_ShutterRight'] as const;
const counts=[{v:2440,i:4056,lo:[-1.385,-.22,-.195],hi:[1.385,2.23,.265]},
 {v:216,i:324,lo:[-1.10,.85,.1375],hi:[-.52,1.77,.185]},
 {v:216,i:324,lo:[.52,.85,.1975],hi:[1.10,1.77,.245]}] as const;
export type WindowIIState='open'|'closed';
export type FenetreIIRig={frame:Panel,left:Panel,right:Panel};
const parts=(r:FenetreIIRig)=>[r.frame,r.left,r.right] as const;
const shift=(state:WindowIIState)=>state==='closed'?[0,.55,-.55] as const:[0,0,0] as const;

function floatAttribute(attr:unknown,size:number,count:number):attr is T.BufferAttribute{
 return attr instanceof T.BufferAttribute&&attr.array instanceof Float32Array&&!attr.normalized&&
   attr.itemSize===size&&attr.count===count&&attr.array.every(Number.isFinite);
}
function validPart(wall:T.Object3D,i:number):wall is Panel{
 if(!(wall instanceof T.Mesh)||wall.name!==names[i]||wall.children.length||wall instanceof T.SkinnedMesh||
    wall instanceof T.InstancedMesh||wall.morphTargetInfluences?.length||!wall.visible||
    !neutralTransform(wall)||!isIdentity(wall.matrix)||!isIdentity(wall.matrixWorld))return false;
 const g=wall.geometry,m=wall.material,expected=counts[i];
  if(!(g instanceof T.BufferGeometry)||!(m instanceof T.MeshStandardMaterial)||m.type!=='MeshStandardMaterial'||
    !m.visible||!m.colorWrite||m.alphaHash||m.blending!==T.NormalBlending||m.transparent||m.opacity!==1||m.alphaTest!==0||m.side!==T.FrontSide||!m.depthWrite||!m.depthTest||
    m.vertexColors||m.clippingPlanes?.length||!near(m.roughness,.93)||m.metalness!==0||
    m.color.r!==1||m.color.g!==1||m.color.b!==1||m.emissive.r!==0||m.emissive.g!==0||m.emissive.b!==0||
    !(m.map instanceof T.Texture)||m.map.colorSpace!==T.SRGBColorSpace||m.map.channel!==0||m.map.offset.lengthSq()!==0||m.map.center.lengthSq()!==0||m.map.rotation!==0||m.map.repeat.x!==1||m.map.repeat.y!==1||
    m.alphaMap||m.emissiveMap||m.normalMap||m.bumpMap||m.displacementMap||m.aoMap||m.lightMap||m.metalnessMap||m.roughnessMap||m.envMap)
    return false;
  const image=m.map.image as {width?:number;height?:number}|null;
  if(!image||image.width!==768||image.height!==768)return false;

 if(Object.keys(g.attributes).sort().join(',')!=='normal,position,uv'||
    Object.values(g.morphAttributes).some(a=>a.length)||g.groups.length||
    g.drawRange.start!==0||g.drawRange.count!==Infinity&&g.drawRange.count!==expected.i)return false;
 const p=g.getAttribute('position'),n=g.getAttribute('normal'),uv=g.getAttribute('uv'),ix=g.index;
 if(!floatAttribute(p,3,expected.v)||!floatAttribute(n,3,expected.v)||!floatAttribute(uv,2,expected.v)||!ix||ix.itemSize!==1||
    ix.normalized||!(ix.array instanceof Uint16Array)||ix.count!==expected.i||
    !ix.array.every(i=>i<expected.v)||!uv.array.every(v=>v>=0&&v<=1))return false;
 for(let j=0;j<n.count;j++)if(!near(Math.hypot(n.getX(j),n.getY(j),n.getZ(j)),1,.005))return false;
 g.computeBoundingBox();const box=g.boundingBox;
 if(!box||!box.min.toArray().every((v,j)=>near(v,expected.lo[j]))||!box.max.toArray().every((v,j)=>near(v,expected.hi[j]))||
    !clearAperture(p,ix))return false;
 g.computeBoundingSphere();return true;
}
type Box=[number,number,number,number,number,number];
function sweptTriangles(o:Panel,dx:number):Box[]{
 const g=o.geometry,p=g.getAttribute('position'),ix=g.index!,result:Box[]=[];
 for(let i=0;i<ix.count;i+=3){
  const a=ix.getX(i),b=ix.getX(i+1),c=ix.getX(i+2);
  result.push([Math.min(p.getX(a),p.getX(b),p.getX(c))+Math.min(0,dx),Math.min(p.getY(a),p.getY(b),p.getY(c)),Math.min(p.getZ(a),p.getZ(b),p.getZ(c)),
   Math.max(p.getX(a),p.getX(b),p.getX(c))+Math.max(0,dx),Math.max(p.getY(a),p.getY(b),p.getY(c)),Math.max(p.getZ(a),p.getZ(b),p.getZ(c))]);
 }
 return result;
}
const disjoint=(a:Box,b:Box)=>a[3]<b[0]-EPS||b[3]<a[0]-EPS||a[4]<b[1]-EPS||b[4]<a[1]-EPS||a[5]<b[2]-EPS||b[5]<a[2]-EPS;
/** Conservative continuous swept triangle boxes, including independent leaf travel. */
function freeTravel(r:FenetreIIRig){
 const f=sweptTriangles(r.frame,0),l=sweptTriangles(r.left,.55),rr=sweptTriangles(r.right,-.55);
 for(const [a,b] of [[f,l],[f,rr],[l,rr]])for(const x of a)for(const y of b)if(!disjoint(x,y))return false;
 return true;
}
function rayWitnesses(r:FenetreIIRig){
 const ray=new T.Raycaster(),a=new T.Vector3(),b=new T.Vector3();
 const trace=(objects:Panel[],p:number[],q:number[])=>{
  a.set(p[0],p[1],p[2]);b.set(q[0],q[1],q[2]);
  const dir=b.clone().sub(a);ray.far=dir.length();ray.set(a,dir.normalize());return ray.intersectObjects(objects,false);
 };
 for(const x of [-1.266,1.254]){
  const foot=trace([r.frame],[x,-1,.134],[x,.10,.134])[0];if(!foot||!near(foot.point.y,-.22))return false;
 }
 for(const [x,z,back] of [[-.75,.130,.1375],[.75,.190,.1975]]){
  const hit=trace([r.frame],[x,1.3,.4],[x,1.3,-.4])[0];if(!hit||!near(hit.point.z,z)||!near(back-hit.point.z,.0075))return false;
 }
 for(const zSign of [-1,1])for(const [x,y] of [[0,.4],[0,.8],[0,1.82],[-.57,1.3],[.57,1.3],[-.9,1.3],[.9,1.3]])
  if(!trace([r.frame],[x,y,-2*zSign],[x,y,2*zSign]).length)return false;
 // Cloned actual geometry/material: acceptance never mutates the asset's rest transforms.
 const root=createWindowIIMount(r,'open'),objects=root.children as Panel[];
 for(const state of ['open','closed'] as const){
  applyWindowIIState(root,state);root.updateMatrixWorld(true);
  for(const angle of [0,15,-15,30,-30,45,-45,54.55,-54.55])for(const x of [-.499,-.25,-.031,-.03,-.001,0,.001,.03,.031,.25,.499])for(const y of [.861,1.15,1.3,1.55,1.759]){
   const dx=Math.tan(angle*Math.PI/180),p=[x+dx*(-2-.185),y,-2],q=[x+dx*(2-.185),y,2];
   if(state==='open'&&![-.195,.265].every(z=>Math.abs(x+dx*(z-.185))<.4999))continue;
   for(const [from,to] of [[p,q],[q,p]])if(Boolean(trace(objects,from,to).length)!==(state==='closed'))return false;
  }
 }
 return true;
}
export function selectFenetreIIRig(scene:T.Object3D):FenetreIIRig|null{
 if(!scene.visible||scene.parent||scene.children.length!==3||!neutralTransform(scene))return null;
 scene.updateWorldMatrix(true,true);if(!isIdentity(scene.matrixWorld))return null;
 const found=names.map(name=>scene.children.find(o=>o.name===name));
 if(found.some((o,i)=>!o||!validPart(o,i)))return null;
 const [frame,left,right]=found as Panel[];
 if(frame.material!==left.material||frame.material!==right.material||new Set([frame.geometry,left.geometry,right.geometry]).size!==3)return null;
 const r={frame,left,right};
 return freeTravel(r)&&rayWitnesses(r)?r:null;
}
export function acceptFenetreIIModel(gltf:Pick<GLTF,'scene'|'scenes'|'animations'>){
 let rig:FenetreIIRig|null=null;
 try{if(gltf.animations.length===0&&gltf.scenes.length===1&&gltf.scenes[0]===gltf.scene)rig=selectFenetreIIRig(gltf.scene);}catch{/* rejection and release below */}
 if(!rig){
  const rejected=new T.Group();rejected.add(...new Set([gltf.scene,...gltf.scenes]));releaseStaticModel(rejected);
  throw Error('Fenêtre II : cadre, volets, course, ouverture ou atlas hors contrat.');
 }
 let disposed=false;
 return {rig,dispose(){if(!disposed){disposed=true;releaseStaticModel(gltf.scene);}}};
}
export async function makeFenetreII(url:string){return acceptFenetreIIModel(await new GLTFLoader().loadAsync(url));}

/** Each instance owns independent transforms; validated mesh geometry/material stay shared. */
export function createWindowIIMount(rig:FenetreIIRig,state:WindowIIState,ownerId?:string){
 const root=new T.Group();root.userData.windowIIId=ownerId;root.add(...parts(rig).map(p=>{const m=new T.Mesh(p.geometry,p.material);m.name=p.name;return m;}));
 applyWindowIIState(root,state);return root;
}
export function applyWindowIIState(root:T.Group,state:WindowIIState){
 if(state!=='open'&&state!=='closed'||root.children.length!==3||
    root.children.some((o,i)=>!(o instanceof T.Mesh)||o.name!==names[i]))throw Error('Fenêtre II : instance ou état incorrect.');
 const dx=shift(state);root.children.forEach((o,i)=>{o.position.set(dx[i],0,0);o.updateMatrix();});
}
type Pose={id:string;x:number;y:number;z:number;a:number;windowShutters:WindowIIState};
const exactVector=(v:T.Vector3,x:number,y:number,z:number)=>near(v.x,x)&&near(v.y,y)&&near(v.z,z);
const normalScale=(o:T.Object3D)=>exactVector(o.scale,1,1,1);
export function mountedWindowIIRig(stage:T.Object3D,root:T.Group,rig:FenetreIIRig,pose:Pose){
 if((pose.windowShutters!=='open'&&pose.windowShutters!=='closed')||!stage.visible||!root.visible||root.parent!==stage||
    root.children.length!==3||root.userData.windowIIId!==pose.id||!normalScale(root)||!exactVector(root.position,pose.x,pose.y,pose.z)||
    !near(root.rotation.x,0)||!near(root.rotation.y,-pose.a)||!near(root.rotation.z,0))return false;
 root.updateWorldMatrix(true,true);
 const local=new T.Matrix4().makeRotationY(-pose.a).setPosition(pose.x,pose.y,pose.z);
 const world=new T.Matrix4().multiplyMatrices(stage.matrixWorld,local);
 if(!sameMatrix(root.matrix,local)||!sameMatrix(root.matrixWorld,world))return false;
 const dx=shift(pose.windowShutters);
 return parts(rig).every((expected,i)=>{
  const m=root.children[i],partLocal=new T.Matrix4().makeTranslation(dx[i],0,0);
  const partWorld=new T.Matrix4().multiplyMatrices(world,partLocal);
  return m instanceof T.Mesh&&m.name===names[i]&&m.visible&&m.parent===root&&!m.children.length&&
   m.geometry===expected.geometry&&m.material===expected.material&&expected.material.visible&&exactVector(m.position,dx[i],0,0)&&normalScale(m)&&
   near(m.rotation.x,0)&&near(m.rotation.y,0)&&near(m.rotation.z,0)&&sameMatrix(m.matrix,partLocal)&&sameMatrix(m.matrixWorld,partWorld);
 });
}
type KeyState={seed:number;region:string;cite?:{ouvrage?:unknown}|null;buildings:readonly {id:string;kind:string;x:number;z:number;a:number;windowShutters?:WindowIIState}[]};
export function windowIIMountKey(s:KeyState){
 const poses=s.buildings.filter(b=>b.kind==='fenetre'&&b.windowShutters!==undefined).map(b=>[b.id,b.x,b.z,b.a,b.windowShutters]);
 return poses.length?JSON.stringify([s.seed,s.region,s.cite?.ouvrage??null,poses]):'';
}
