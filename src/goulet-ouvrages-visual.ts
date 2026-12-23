import * as T from 'three';
import {aulnaieDigue,DIGUE_Z,VEILLEMER_PASSAGE,PONTON_AULNAIE} from './aulnaie.ts';
import {aiguillesService} from './aiguilles.ts';
import {shoalWorldHeight} from './shoal.ts';
import type {State} from './world.ts';
import type {AulnaieModel} from './aulnaie-blender.ts';
type V=[number,number,number];
const wood=[0x9b7c54,0xb08d5f,0x92734f,0xaa895b,0x9f8052];
const edge=0x6a543e,seam=0x775e44;
function meshBuilder(){
 const positions:number[]=[],colors:number[]=[],t=new T.Color();
 function tri(a:V,b:V,c:V,col:number){
  t.setHex(col);for(const v of [a,b,c]){positions.push(...v);colors.push(t.r,t.g,t.b);}
 }
 function quad(a:V,b:V,c:V,d:V,col:number){tri(a,b,c,col);tri(a,c,d,col);}
 // Horizontal or sloping plank. Adjacent top boards share only an edge, not area.
 function board(x0:number,x1:number,z0:number,z1:number,top:(z:number)=>number,col:number,depth=.17){
  const a:V=[x0,top(z0),z0],b:V=[x0,top(z1),z1],c:V=[x1,top(z1),z1],d:V=[x1,top(z0),z0];
  const down=([x,y,z]:V):V=>[x,y-depth,z];
  quad(a,b,c,d,col);quad(d,c,down(c),down(d),edge);quad(b,a,down(a),down(b),edge);
  quad(a,d,down(d),down(a),edge);quad(c,b,down(b),down(c),edge);
 }
 function finish(name:string){
  const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(positions,3));
  g.setAttribute('color',new T.Float32BufferAttribute(colors,3));g.computeVertexNormals();g.computeBoundingBox();g.computeBoundingSphere();
  const mesh=new T.Mesh(g,new T.MeshStandardMaterial({vertexColors:true,roughness:.98}));mesh.name=name;mesh.receiveShadow=true;return mesh;
 }
 return {board,quad,finish};
}
/** Deck walking heights remain .93 / 1.25 in the engine. A few centimetres of
 * visible wearing surface above these heights prevent the exact coplanar land
 * plateaus from flickering. A second offset separates the 5cm deck overlap. */
function transverseDeck(name:string,x0:number,x1:number,z0:number,z1:number,y:number){
 const b=meshBuilder(),n=Math.ceil((x1-x0)/.56);
 for(let i=0;i<n;i++){
  const a=x0+(x1-x0)*i/n,end=x0+(x1-x0)*(i+1)/n,c=end-(i===n-1?0:.026);
  b.board(a,c,z0,z1,()=>y,wood[i%wood.length]!);
  if(c<end)b.board(c,end,z0,z1,()=>y-.004,seam,.166);
 }
 return b.finish(name);
}
const pierTop=(z:number)=>.958-.19*(z-PONTON_AULNAIE.land.z)/(PONTON_AULNAIE.berth.z-PONTON_AULNAIE.land.z);
/** Local mooring marker on the actual built deck. Same original Blender lantern
 * already used at the old Goulet quay, scaled to a small dock lamp. No beacon
 * cone, added collision, map waypoint or guide. */
export function makeDockLantern(name:string,x:number,y:number,z:number){
 const group=new T.Group();group.name=name;group.position.set(x,y,z);
 // The frame is borrowed from the authored Rivage model. The satin lens is
 // a separate authored GLB; neither a false box nor an invisible collider.
 let sourceFrame:T.BufferGeometry|undefined,sourceOptic:T.Mesh<T.BufferGeometry,T.MeshStandardMaterial>|undefined;
 let frame:T.Mesh<T.BufferGeometry,T.MeshStandardMaterial>|undefined,glass:T.Mesh<T.BufferGeometry,T.MeshStandardMaterial>|undefined;
 function detachOptique(){
  if(frame){frame.removeFromParent();frame.geometry.dispose();frame.material.dispose();frame=undefined;}
  if(glass){glass.removeFromParent();glass=undefined;}sourceFrame=undefined;sourceOptic=undefined;
 }
 function useBlender(source?:T.BufferGeometry,optic?:T.Mesh<T.BufferGeometry,T.MeshStandardMaterial>){
  if(!source||!optic||!source.hasAttribute('position')||!source.hasAttribute('color'))return false;
  if(sourceFrame===source&&sourceOptic===optic)return true;detachOptique();
  const g=source.clone();g.computeBoundingBox();const min=g.boundingBox!.min.y,scale=.62;
  g.scale(scale,scale,scale);g.translate(0,-min*scale,0);g.computeBoundingBox();g.computeBoundingSphere();
  frame=new T.Mesh(g,new T.MeshStandardMaterial({vertexColors:true,roughness:.98}));frame.name='Cadre de lanterne';frame.receiveShadow=true;
  glass=new T.Mesh(optic.geometry,optic.material);glass.name='OptiqueAmers';glass.position.y=(2.23-min)*scale;glass.scale.setScalar(scale);glass.raycast=()=>{};
  group.add(frame,glass);sourceFrame=source;sourceOptic=optic;return true;
 }
 function dispose(){detachOptique();group.removeFromParent();}
 return {group,useBlender,detachOptique,dispose};
}

export function makeGouletOuvrages(seed:number){
 const group=new T.Group();group.name='Goulet · ouvrages à emprises natives';
 const os=aulnaieDigue('oseraie'),ma=aulnaieDigue('mare'),v=VEILLEMER_PASSAGE,a=aiguillesService(seed).bridge;
 // Empty pose anchors before validation; there is no procedural substitute.
 const anchor=(name:string,x=0,y=0,z=0)=>{const g=new T.Group();g.name=name;g.position.set(x,y,z);return g;};
 const oseraie=anchor('digue-oseraie',(os.from+os.to)/2,.956,DIGUE_Z),mare=anchor('digue-mare',(ma.from+ma.to)/2,.956,DIGUE_Z),claie=anchor('claie-couchee',v.x,.978,v.z),relevee=anchor('claie-relevee'),pier=anchor('ponton-veillemer',PONTON_AULNAIE.land.x,.958,PONTON_AULNAIE.land.z);
 let attached:AulnaieModel|undefined;const borrowed:T.Mesh[]=[];
 function detachBlender(){for(const mesh of borrowed){mesh.removeFromParent();if(mesh instanceof T.InstancedMesh)mesh.dispose();}borrowed.length=0;attached=undefined;lamp.group.visible=false;lamp.detachOptique();}
 function useBlender(model:AulnaieModel){
  if(attached===model)return true;detachBlender();
  const part=(key:keyof AulnaieModel,parent:T.Group)=>{const source=model[key],m=new T.Mesh(source.geometry,source.material);m.name=key;m.receiveShadow=true;parent.add(m);borrowed.push(m);};
  part('DigueOseraie',oseraie);part('DigueMare',mare);part('ClaieCouchee',claie);part('PontonVeillemer',pier);
  // Actual posts follow the old bank sample and exact native span. The lower rail
  // is sheared in XY, not tilted through the ground; local Y remains vertical.
  const x0=v.x-v.width/2,x1=v.x+v.width/2,n=Math.ceil(v.width/.61),bottom=(x:number)=>Math.max(.024,shoalWorldHeight(seed,x,v.z))+.035;
  const xs=Array.from({length:n+1},(_,i)=>x0+.08+(x1-x0-.16)*i/n),postXs=xs.filter(x=>bottom(x)<1.38);
  const batch=(key:keyof AulnaieModel,count:number)=>{const source=model[key],m=new T.InstancedMesh(source.geometry,source.material,count);m.name=key;m.receiveShadow=true;relevee.add(m);borrowed.push(m);return m;};
  const posts=batch('ClaieMontantUnit',postXs.length),high=batch('ClaieLisseHauteUnit',n),low=batch('ClaieLisseBasseUnit',n),matrix=new T.Matrix4();
  postXs.forEach((x,i)=>{const y=bottom(x);matrix.makeScale(1,1.43-y,1).setPosition(x,y,v.z);posts.setMatrixAt(i,matrix);});
  for(let i=0;i<n;i++){const at=xs[i],to=xs[i+1],length=to-at,mid=(at+to)/2,ya=bottom(at)+.065,yb=bottom(to)+.065;
   matrix.makeScale(length,1,1).setPosition(mid,1.45,v.z);high.setMatrixAt(i,matrix);
   matrix.set(length,0,0,mid,yb-ya,1,0,(ya+yb)/2,0,0,1,v.z,0,0,0,1);low.setMatrixAt(i,matrix);
  }
  for(const m of [posts,high,low]){m.instanceMatrix.needsUpdate=true;m.computeBoundingBox();m.computeBoundingSphere();}
  attached=model;lamp.group.visible=pier.visible;return true;
 }
 const aiguilles=transverseDeck('pont-service-aiguilles',a.x-a.width/2,a.x+a.width/2,a.z-a.depth/2,a.z+a.depth/2,1.275);
 // The marker is set back 2.17m from the berth and beside the walking centre,
 // outside the actual skiff's length. Its foot is flush with the sloping deck.
 const lampZ=PONTON_AULNAIE.berth.z-2.17;
 const lamp=makeDockLantern('AmerAulnaie',PONTON_AULNAIE.land.x+.75,pierTop(lampZ),lampZ);
 group.add(oseraie,mare,claie,relevee,pier,aiguilles,lamp.group);
 function sync(s:Pick<State,'aulnaieDigue'|'veillemerPassage'|'veillemerPonton'|'aiguillesServiceOpen'>,lantern?:T.BufferGeometry,optic?:T.Mesh<T.BufferGeometry,T.MeshStandardMaterial>){
  oseraie.visible=s.aulnaieDigue==='oseraie';mare.visible=s.aulnaieDigue==='mare';
  claie.visible=!!s.veillemerPassage&&!s.veillemerPonton;
  relevee.visible=!s.veillemerPassage&&!s.veillemerPonton;
  pier.visible=!!s.veillemerPonton;lamp.group.visible=pier.visible&&!!attached;if(lamp.group.visible)lamp.useBlender(lantern,optic);aiguilles.visible=!!s.aiguillesServiceOpen;
  return {digue:oseraie.visible?'oseraie':mare.visible?'mare':'aucune',veillemer:pier.visible?'ponton':claie.visible?'couchee':'relevee'};
 }
 function dispose(){detachBlender();lamp.dispose();aiguilles.geometry.dispose();aiguilles.material.dispose();group.clear();group.removeFromParent();}
 sync({});return {group,sync,dispose,useBlender,detachBlender,modele:()=>attached?'blender':'attente'};
}
