import * as T from 'three';
import {GLTFLoader} from 'three/addons/loaders/GLTFLoader.js';
import {releaseStaticModel} from './detruire-maillage.ts';
import {massifCampGeometry,massifCampFireBurns} from './massif-camp.ts';
import {presentationMassif,type MassifSession} from './massif.ts';
import islands from './assets/foyer-islands.json' with {type:'json'};
type G=NonNullable<ReturnType<typeof massifCampGeometry>>;
type Roof=NonNullable<G['roof']>;
type Fire=NonNullable<G['fire']>;
export type MassifCampPreview={kind:'toit';geometry:Roof}|{kind:'feu';geometry:Fire};
const clothMat=()=>new T.MeshStandardMaterial({color:0xb49967,side:T.DoubleSide,roughness:.94});
const woodMat=()=>new T.MeshStandardMaterial({color:0x61452d,roughness:1});
const mesh=(g:T.BufferGeometry,m:T.Material,name='')=>{const x=new T.Mesh(g,m);x.name=name;return x;};
const makeFallbackRoof=()=>{
 const g=new T.Group(),geo=new T.BufferGeometry(),pts:number[]=[],tri:number[]=[];
 for(let i=0;i<5;i++)for(let j=0;j<3;j++){const x=-1.85+i*.925,z=-1.34+j*1.34;pts.push(x,.14+.48*(1-Math.abs(z)/1.34)-.055*(1-Math.abs(x)/1.85),z);}
 for(let i=0;i<4;i++)for(let j=0;j<2;j++){const k=i*3+j;tri.push(k,k+1,k+3,k+3,k+1,k+4);}
 geo.setAttribute('position',new T.Float32BufferAttribute(pts,3));geo.setIndex(tri);geo.computeVertexNormals();
 const cloth=mesh(geo,clothMat(),'MassifRoofCloth'),frame=mesh(new T.BoxGeometry(3.45,.12,.12),woodMat(),'MassifRoofFrame');frame.geometry.translate(0,.06,0);
 // combine perimeter beams into single geometry, matching real footprint.
 const vertices:number[]=[],indices:number[]=[];
 for(const [x,z,w,d] of [[0,-1.24,3.54,.12],[0,1.24,3.54,.12],[-1.70,0,.12,2.48],[1.70,0,.12,2.48]]){
  const b=new T.BoxGeometry(w,.12,d);b.translate(x,.06,z);const p=b.getAttribute('position'),off=vertices.length/3;for(let i=0;i<p.count;i++)vertices.push(p.getX(i),p.getY(i),p.getZ(i));for(const v of b.index!.array)indices.push(off+v);b.dispose();
 }
 frame.geometry.dispose();frame.geometry=new T.BufferGeometry();frame.geometry.setAttribute('position',new T.Float32BufferAttribute(vertices,3));frame.geometry.setIndex(indices);frame.geometry.computeVertexNormals();
 const unit=mesh(new T.CylinderGeometry(.098,.108,1,7),woodMat(),'MassifRoofPostUnit');unit.geometry.translate(0,.5,0);g.add(cloth,frame,unit);return g;
};
function roofParts(g:T.Object3D){const nodes=['MassifRoofCloth','MassifRoofFrame','MassifRoofPostUnit'].map(n=>g.getObjectByName(n));if(!nodes.every(x=>x instanceof T.Mesh&&!Array.isArray(x.material)))throw Error('abri incomplet');return nodes as T.Mesh<T.BufferGeometry,T.Material>[];}
const ghostMat=()=>new T.MeshBasicMaterial({color:0x70d69b,opacity:.43,transparent:true,depthWrite:false,side:T.DoubleSide});
function roofVisual(parent:T.Group,name:string,src:T.Object3D,ghost:boolean,gm:T.Material){
 const [cloth,frame,unit]=roofParts(src),root=new T.Group(),top=new T.Group(),mat=ghost?gm:cloth.material.clone();
 root.name=name;top.name=name+'-top';const c=mesh(cloth.geometry,mat,name+'-cloth');top.add(c,mesh(frame.geometry,ghost?gm:frame.material));root.add(top);
 const feet=Array.from({length:4},(_,i)=>mesh(unit.geometry,ghost?gm:unit.material,name+'-foot-'+i));root.add(...feet);parent.add(root);root.visible=false;
 return {root,top,cloth:c,feet,free(){root.removeFromParent();if(!ghost)mat.dispose();}};
}
type RoofView=ReturnType<typeof roofVisual>;
function poseRoof(v:RoofView,r:Roof|undefined,veil=false){v.root.visible=!!r;if(!r)return;v.top.position.set(r.x,r.underside,r.z);v.top.rotation.y=r.a;
 for(const [i,p] of r.feet.entries()){const m=v.feet[i];m.position.set(p.x,p.y,p.z);m.rotation.y=r.a;m.scale.y=r.underside-p.y;}
 const mat=v.cloth.material;if(mat instanceof T.MeshStandardMaterial){if(mat.transparent!==veil){mat.transparent=veil;mat.opacity=veil?.31:1;mat.depthWrite=!veil;mat.forceSinglePass=true;mat.needsUpdate=true;}}v.cloth.castShadow=!veil;
}
function fallbackHearth(){
 const group=new T.Group(),stone=new T.MeshStandardMaterial({color:0x6d7069}),log=woodMat(),bed=new T.MeshStandardMaterial({color:0x352c28});
 for(let i=0;i<9;i++){const a=i*2*Math.PI/9,m=mesh(new T.DodecahedronGeometry(.118,0),stone);m.position.set(.347*Math.cos(a),.075,.347*Math.sin(a));group.add(m);}
 for(let i=0;i<3;i++){const m=mesh(new T.BoxGeometry(.37,.064,.071),log);m.rotation.y=i*Math.PI/3;m.position.y=.052+i*.032;group.add(m);}
 const b=mesh(new T.CylinderGeometry(.25,.25,.035,12),bed);b.position.y=.009;group.add(b);return group;
}
type HearthView=ReturnType<typeof hearthVisual>;
function hearthVisual(parent:T.Group,name:string,source:T.Object3D|null,ghost:boolean,gm:T.Material){
 const root=new T.Group(),flame=new T.Group();root.name=name;flame.name=name.replace('-fire','')+'-flame';root.add(flame);parent.add(root);
 const materials:T.Material[]=[],geometries:T.BufferGeometry[]=[];
 const a=mesh(new T.ConeGeometry(.14,.37,6),new T.MeshBasicMaterial({color:0xe98e37})),b=mesh(new T.ConeGeometry(.075,.24,6),new T.MeshBasicMaterial({color:0xffd66a}));a.position.y=.27;b.position.y=.23;flame.add(a,b);
 for(const m of [a,b]){materials.push(m.material);geometries.push(m.geometry);}
 let hearth:T.Mesh|null=null,base:T.BufferAttribute|null=null,fb:T.Group|null=null;
 if(source){const m=source.getObjectByName('Hearth') as T.Mesh;hearth=mesh(m.geometry.clone(),ghost?gm:m.material as T.Material);base=m.geometry.getAttribute('position') as T.BufferAttribute;geometries.push(hearth.geometry);hearth.scale.setScalar(islands.scale);root.add(hearth);}
 else {fb=fallbackHearth();root.add(fb);if(ghost){fb.traverse(o=>{if(o instanceof T.Mesh){materials.push(o.material);o.material=gm;geometries.push(o.geometry);}});}}
 root.visible=false;flame.visible=false;
 return {root,flame,hearth,base,fb,free(){root.removeFromParent();for(const g of new Set(geometries))g.dispose();for(const m of new Set(materials))m.dispose();if(fb&&!ghost)releaseStaticModel(fb);}};
}
function poseFire(v:HearthView,g:Fire|undefined,height:(p:{x:number,z:number})=>number,burns:boolean){
 v.root.visible=!!g;v.flame.visible=!!g&&burns;if(!g)return;
 v.root.position.set(g.x,g.y,g.z);
 const h=(x:number,z:number)=>height({x:g.x+x,z:g.z+z})-g.y;
 if(v.hearth&&v.base){
  const base=v.base,p=v.hearth.geometry.getAttribute('position'),scale=islands.scale;
  for(const part of islands.parts){
   let delta=h(part.centerXZ[0]*scale,part.centerXZ[1]*scale);
   if(part.kind==='stone')delta=Math.min(delta,...part.baseVertices.map(i=>h(base.getX(i)*scale,base.getZ(i)*scale)-base.getY(i)*scale))-.005;
   for(const i of part.vertices){const y=part.kind==='bed'?h(base.getX(i)*scale,base.getZ(i)*scale):delta;p.setXYZ(i,base.getX(i),base.getY(i)+y/scale,base.getZ(i));}
  }p.needsUpdate=true;v.hearth.geometry.computeBoundingSphere();v.hearth.geometry.computeVertexNormals();
 }
 if(v.fb)for(const m of v.fb.children){if(!(m instanceof T.Mesh))continue;const off=m.userData.initialY??(m.userData.initialY=m.position.y);if(m.geometry.type==='DodecahedronGeometry'){const p=m.geometry.getAttribute('position');let y=off+h(m.position.x,m.position.z);for(let i=0;i<p.count;i++)if(p.getY(i)<-.07)y=Math.min(y,h(m.position.x+p.getX(i),m.position.z+p.getZ(i))-p.getY(i)-.005);m.position.y=y;}else m.position.y=off+h(m.position.x,m.position.z);}
}
export function makeMassifCampView(roofUrl:string|null=new URL('./assets/abri-alpin.glb',import.meta.url).href,fireUrl:string|null=new URL('./assets/foyer.glb',import.meta.url).href){
 const group=new T.Group(),gm=ghostMat();group.name='massif-camp';group.visible=false;
 let roofSrc:T.Object3D=makeFallbackRoof(),fireSrc:T.Object3D|null=null,disposed=false,roofKind:'secours'|'blender'='secours';
 let roof=roofVisual(group,'massif-camp-roof',roofSrc,false,gm),ghostRoof=roofVisual(group,'massif-ghost-roof',roofSrc,true,gm),fire=hearthVisual(group,'massif-camp-fire',null,false,gm),ghostFire=hearthVisual(group,'massif-ghost-fire',null,true,gm);
 let last:MassifSession|null=null,lastPreview:MassifCampPreview|null=null,cache:string|null=null;
 const sync=(s:MassifSession|null,preview:MassifCampPreview|null=null,aimFire=false)=>{
  if(disposed)return;last=s;lastPreview=preview;const d=s&&presentationMassif(s);
  group.visible=!!d; if(!d||!s){roof.root.visible=fire.root.visible=ghostRoof.root.visible=ghostFire.root.visible=false;cache=null;return;}
  const g=massifCampGeometry(s),r=g?.roof,p=d.player;
  const dx=p.x-(r?.x??0),dz=p.z-(r?.z??0),a=r?.a??0;
  const veil=!!r&&!d.atSea&&(aimFire||Math.abs(dx*Math.cos(a)-dz*Math.sin(a))<=r.halfX&&Math.abs(dx*Math.sin(a)+dz*Math.cos(a))<=r.halfZ&&d.site.height(p)+1.9<=r.underside);
  poseRoof(roof,r,veil);const key=JSON.stringify([s.core.world.seed,s.massif?.profile,d.mode,g?.fire,preview?.kind==='feu'?preview.geometry:null]);
  if(key!==cache){poseFire(fire,g?.fire,d.site.height,massifCampFireBurns(s));poseFire(ghostFire,d.mode==='walking'&&preview?.kind==='feu'?preview.geometry:undefined,d.site.height,false);cache=key;}
  fire.root.visible=!!g?.fire;fire.flame.visible=massifCampFireBurns(s);
  ghostFire.root.visible=d.mode==='walking'&&preview?.kind==='feu';ghostFire.flame.visible=false;
  poseRoof(ghostRoof,d.mode==='walking'&&preview?.kind==='toit'?preview.geometry:undefined);
 };
 const loader=new GLTFLoader();
 const ready=Promise.all([
  roofUrl?loader.loadAsync(roofUrl).then(({scene})=>{try{roofParts(scene);if(disposed){releaseStaticModel(scene);return;}roof.free();ghostRoof.free();releaseStaticModel(roofSrc);roofSrc=scene;roofKind='blender';roof=roofVisual(group,'massif-camp-roof',roofSrc,false,gm);ghostRoof=roofVisual(group,'massif-ghost-roof',roofSrc,true,gm);cache=null;sync(last,lastPreview);}catch{releaseStaticModel(scene);}}).catch(()=>{}):null,
  fireUrl?loader.loadAsync(fireUrl).then(async({scene})=>{try{
   const m=scene.getObjectByName('Hearth');if(!(m instanceof T.Mesh)||Array.isArray(m.material))throw Error('foyer absent');
   const p=m.geometry.getAttribute('position');if(p.count!==islands.vertexCount||!(p.array instanceof Float32Array))throw Error('foyer incompatible');
   const hash=Array.from(new Uint8Array(await crypto.subtle.digest('SHA-256',new Uint8Array(p.array.buffer,p.array.byteOffset,p.array.byteLength))),v=>v.toString(16).padStart(2,'0')).join('');if(hash!=='5242ec6833c96b6be1f08c00dcd4486c2c9f1bb7c3c4f15ec92a06abfa2c1038')throw Error('foyer différent');
   if(disposed){releaseStaticModel(scene);return;}fire.free();ghostFire.free();fireSrc=scene;fire=hearthVisual(group,'massif-camp-fire',scene,false,gm);ghostFire=hearthVisual(group,'massif-ghost-fire',scene,true,gm);cache=null;sync(last,lastPreview);
  }catch{releaseStaticModel(scene);}}).catch(()=>{}):null
 ]).then(()=>{});
 return {group,ready,status:()=>({roof:roofKind,fire:fireSrc?'blender' as const:'secours' as const}),sync,dispose(){if(disposed)return;disposed=true;roof.free();ghostRoof.free();fire.free();ghostFire.free();releaseStaticModel(roofSrc);if(fireSrc)releaseStaticModel(fireSrc);gm.dispose();group.clear();group.removeFromParent();last=null;lastPreview=null;}};
}
