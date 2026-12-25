import * as T from 'three';
import {GLTFLoader,type GLTF} from 'three/addons/loaders/GLTFLoader.js';
import {releaseStaticModel} from './detruire-maillage.ts';

type Panel=T.Mesh<T.BufferGeometry,T.MeshStandardMaterial>;
type Point=[number,number];
const identity=new T.Matrix4().elements;
const EPS=1e-5, VERTICES=1912, INDICES=3192;
const lo=[-1.385,-.22,-.195] as const,hi=[1.385,2.23,.265] as const;
const near=(a:number,b:number,tol=EPS)=>Number.isFinite(a)&&Math.abs(a-b)<=tol;
const isIdentity=(m:T.Matrix4)=>m.elements.every((v,i)=>near(v,identity[i]));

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

function floatAttribute(attr:unknown,size:number):attr is T.BufferAttribute{
  return attr instanceof T.BufferAttribute&&attr.array instanceof Float32Array&&!attr.normalized&&
    attr.itemSize===size&&attr.count===VERTICES&&attr.array.every(Number.isFinite);
}

/** Positive witnesses distinguish the solid sill, jambs, wings and two original
 * post soles from an outline-only object with coincident aggregate bounds.
 * These are geometry witnesses, not player/creature movement or shelter checks.
 */
function solidWitnesses(panel:Panel){
  const ray=new T.Raycaster(),direction=new T.Vector3(),origin=new T.Vector3();
  const hits=(x:number,y:number,z:number,dx:number,dy:number,dz:number)=>{
    origin.set(x,y,z);direction.set(dx,dy,dz);ray.set(origin,direction);ray.far=4;
    return ray.intersectObject(panel,false);
  };
  for(const zSign of [-1,1])for(const [x,y] of [[0,.4],[0,.8],[0,1.82],[-.57,1.30],[.57,1.30],[-.9,1.30],[.9,1.30]]){
    if(!hits(x,y,-2*zSign,0,0,zSign).length)return false;
  }
  for(const x of [-1.266,1.254]){
    const foot=hits(x,-1,.134,0,1,0)[0];
    if(!foot||!near(foot.point.y,-.22))return false;
  }
  return true;
}

export function selectFenetreRig(scene:T.Object3D):Panel|null{
  if(scene.children.length!==1)return null;
  const wall=scene.children[0];
  if(!(wall instanceof T.Mesh)||wall.name!=='WindowWallI'||wall.children.length||wall instanceof T.SkinnedMesh||
    wall instanceof T.InstancedMesh||wall.morphTargetInfluences?.length||!wall.visible||!scene.visible)return null;
  scene.updateWorldMatrix(true,true);
  if(!isIdentity(scene.matrixWorld)||!isIdentity(wall.matrix)||!isIdentity(wall.matrixWorld))return null;
  const g=wall.geometry,m=wall.material;
  if(!(g instanceof T.BufferGeometry)||!(m instanceof T.MeshStandardMaterial)||m.type!=='MeshStandardMaterial'||
    m.transparent||m.opacity!==1||m.alphaTest!==0||m.side!==T.FrontSide||!m.depthWrite||!m.depthTest||
    m.vertexColors||m.clippingPlanes?.length||!near(m.roughness,.93)||m.metalness!==0||
    m.color.r!==1||m.color.g!==1||m.color.b!==1||m.emissive.r!==0||m.emissive.g!==0||m.emissive.b!==0||
    !(m.map instanceof T.Texture)||m.map.colorSpace!==T.SRGBColorSpace||m.map.channel!==0||
    m.alphaMap||m.emissiveMap||m.normalMap||m.bumpMap||m.displacementMap||m.aoMap||m.lightMap||m.metalnessMap||m.roughnessMap||m.envMap)
    return null;
  const image=m.map.image as {width?:number;height?:number}|null;
  if(!image||image.width!==768||image.height!==768)return null;
  if(Object.keys(g.attributes).sort().join(',')!=='normal,position,uv'||
    Object.values(g.morphAttributes).some(a=>a.length)||g.groups.length||
    g.drawRange.start!==0||g.drawRange.count!==Infinity&&g.drawRange.count!==INDICES)return null;
  const p=g.getAttribute('position'),n=g.getAttribute('normal'),uv=g.getAttribute('uv'),ix=g.index;
  if(!floatAttribute(p,3)||!floatAttribute(n,3)||!floatAttribute(uv,2)||!ix||ix.itemSize!==1||
    ix.normalized||!(ix.array instanceof Uint16Array)||ix.count!==INDICES||
    !ix.array.every(i=>i<VERTICES)||!uv.array.every(v=>v>=0&&v<=1))return null;
  for(let i=0;i<n.count;i++){
    const length=Math.hypot(n.getX(i),n.getY(i),n.getZ(i));
    if(!near(length,1,.005))return null;
  }
  g.computeBoundingBox();
  const box=g.boundingBox;
  if(!box||!box.min.toArray().every((v,i)=>near(v,lo[i]))||!box.max.toArray().every((v,i)=>near(v,hi[i]))||
    !clearAperture(p,ix))return null;
  // Recompute the sphere instead of trusting a supplied volume when checking the solid witnesses.
  g.computeBoundingSphere();
  const panel=wall as Panel;
  return solidWitnesses(panel)?panel:null;
}

export function acceptFenetreModel(gltf:Pick<GLTF,'scene'|'scenes'|'animations'>){
  const panel=gltf.animations.length===0&&gltf.scenes.length===1&&gltf.scenes[0]===gltf.scene?
    selectFenetreRig(gltf.scene):null;
  if(!panel){
    // All rejected scene roots may share an atlas; release their resources once.
    const rejected=new T.Group();
    rejected.add(...new Set([gltf.scene,...gltf.scenes]));
    releaseStaticModel(rejected);
    throw Error('Fenêtre I : pivot, maillage, ouverture ou atlas hors contrat.');
  }
  let disposed=false;
  return {panel,dispose(){if(!disposed){disposed=true;releaseStaticModel(gltf.scene);}}};
}

export async function makeFenetre(url:string){
  return acceptFenetreModel(await new GLTFLoader().loadAsync(url));
}
