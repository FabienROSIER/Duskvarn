import * as T from 'three';
import {aulnaieDigue,DIGUE_Z,VEILLEMER_PASSAGE,PONTON_AULNAIE} from './aulnaie.ts';
import {aiguillesService} from './aiguilles.ts';
import {shoalWorldHeight} from './shoal.ts';
import type {State} from './world.ts';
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
 function post(x:number,z:number,low:number,high:number,sx:number,sz:number,col=0x735b42){
  const a:V=[x-sx/2,high,z-sz/2],b:V=[x-sx/2,high,z+sz/2],c:V=[x+sx/2,high,z+sz/2],d:V=[x+sx/2,high,z-sz/2];
  const down=([x,,z]:V):V=>[x,low,z];
  quad(a,b,c,d,col);quad(d,c,down(c),down(d),col);quad(b,a,down(a),down(b),col);
  quad(a,d,down(d),down(a),col);quad(c,b,down(b),down(c),col);
 }
 function finish(name:string){
  const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(positions,3));
  g.setAttribute('color',new T.Float32BufferAttribute(colors,3));g.computeVertexNormals();g.computeBoundingBox();g.computeBoundingSphere();
  const mesh=new T.Mesh(g,new T.MeshStandardMaterial({vertexColors:true,roughness:.98}));mesh.name=name;mesh.receiveShadow=true;return mesh;
 }
 return {board,post,quad,finish};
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
function raised(seed:number){
 const {x,z,width}=VEILLEMER_PASSAGE,x0=x-width/2,x1=x+width/2,b=meshBuilder();
 const n=Math.ceil(width/.61),bottom=(x:number)=>Math.max(.024,shoalWorldHeight(seed,x,z))+.035;
 // Former box turned into a solid wall halfway under the shore. A real open
 // claie keeps its old top height (1.45 m), with slats rooted at the actual bank.
 for(let i=0;i<=n;i++){
  const at=x0+.08+(x1-x0-.16)*i/n,y=bottom(at);
  if(y<1.38)b.post(at,z,y,1.43,.11,.14,wood[i%wood.length]!);
  if(i===n)continue;
  const to=x0+.08+(x1-x0-.16)*(i+1)/n;
  // Upper and low bars with different depths prevent coplanar faces at joints.
  b.board(at,to,z-.075,z+.075,()=>1.45,0x805f42,.092);
  const aY=bottom(at)+.065,bY=bottom(to)+.065;
  b.quad([at,aY,z-.049],[to,bY,z-.049],[to,bY+.075,z-.049],[at,aY+.075,z-.049],0x72583d);
  b.quad([to,bY,z+.049],[at,aY,z+.049],[at,aY+.075,z+.049],[to,bY+.075,z+.049],0x72583d);
 }
 return b.finish('claie-relevee');
}
const pierTop=(z:number)=>.958-.19*(z-PONTON_AULNAIE.land.z)/(PONTON_AULNAIE.berth.z-PONTON_AULNAIE.land.z);
/** Local mooring marker on the actual built deck. Same original Blender lantern
 * already used at the old Goulet quay, scaled to a small dock lamp. No beacon
 * cone, added collision, map waypoint or guide. */
export function makeDockLantern(name:string,x:number,y:number,z:number){
 const group=new T.Group();group.name=name;group.position.set(x,y,z);
 const b=meshBuilder();
 b.post(0,0,0,1.34,.14,.14,0x765741);b.post(0,0,0,.14,.26,.26,0x554841);
 b.post(0,0,1.12,1.24,.39,.33,0x8e6e4a);
 for(const X of [-.17,.17])for(const Z of [-.13,.13])b.post(X,Z,1.24,1.65,.045,.045,0x70563f);
 b.post(0,0,1.62,1.73,.42,.34,0x506660);b.post(0,0,1.73,1.8,.12,.12,0x9b6b42);
 const frame=b.finish('Cadre de lanterne');
 const glass=new T.Mesh(new T.BoxGeometry(.30,.30,.25),new T.MeshBasicMaterial({color:0xe6b96d}));glass.position.y=1.42;
 group.add(frame,glass);let model:T.BufferGeometry|undefined;
 function useBlender(source?:T.BufferGeometry){
  if(!source||model===source||!source.hasAttribute('position')||!source.hasAttribute('color'))return;
  const g=source.clone();g.computeBoundingBox();const min=g.boundingBox!.min.y,scale=.62;
  g.scale(scale,scale,scale);g.translate(0,-min*scale,0);g.computeBoundingBox();g.computeBoundingSphere();
  frame.geometry.dispose();frame.geometry=g;
  glass.position.y=(2.23-min)*scale;glass.scale.set(.60*scale/.30,.52*scale/.30,.49*scale/.25);model=source;
 }
 function dispose(){frame.geometry.dispose();frame.material.dispose();glass.geometry.dispose();glass.material.dispose();group.removeFromParent();}
 return {group,useBlender,dispose};
}
function ponton(){
 const {land,berth}=PONTON_AULNAIE,b=meshBuilder(),n=12,dx=1.1;
 // The old fixed top .735 ran under the .93 bank. A gentle timber ramp
 // starts on the actual landing, then descends towards the same mooring.
 const top=pierTop;
 for(let i=0;i<n;i++){
  const a=land.z+(berth.z-land.z)*i/n,end=land.z+(berth.z-land.z)*(i+1)/n,c=end-(i===n-1?0:.023);
  b.board(land.x-dx,land.x+dx,a,c,top,wood[i%wood.length]!,.14);
  if(c<end)b.board(land.x-dx,land.x+dx,c,end,z=>top(z)-.004,seam,.136);
 }
 for(const z of [land.z+.28,land.z+1.85,berth.z-.35])for(const x of [land.x-.85,land.x+.85])
  b.post(x,z,-.15,top(z)-.025,.16,.16,0x72563d);
 return b.finish('ponton-veillemer');
}
export function makeGouletOuvrages(seed:number){
 const group=new T.Group();group.name='Goulet · ouvrages à emprises natives';
 const os=aulnaieDigue('oseraie'),ma=aulnaieDigue('mare'),v=VEILLEMER_PASSAGE,a=aiguillesService(seed).bridge;
 const oseraie=transverseDeck('digue-oseraie',os.from,os.to,DIGUE_Z-1.4,DIGUE_Z+1.4,.956);
 const mare=transverseDeck('digue-mare',ma.from,ma.to,DIGUE_Z-1.4,DIGUE_Z+1.4,.956);
 const claie=transverseDeck('claie-couchee',v.x-v.width/2,v.x+v.width/2,v.z-v.depth/2,v.z+v.depth/2,.978);
 const relevee=raised(seed),pier=ponton();
 const aiguilles=transverseDeck('pont-service-aiguilles',a.x-a.width/2,a.x+a.width/2,a.z-a.depth/2,a.z+a.depth/2,1.275);
 // The marker is set back 2.17m from the berth and beside the walking centre,
 // outside the actual skiff's length. Its foot is flush with the sloping deck.
 const lampZ=PONTON_AULNAIE.berth.z-2.17;
 const lamp=makeDockLantern('AmerAulnaie',PONTON_AULNAIE.land.x+.75,pierTop(lampZ),lampZ);
 group.add(oseraie,mare,claie,relevee,pier,aiguilles,lamp.group);
 function sync(s:Pick<State,'aulnaieDigue'|'veillemerPassage'|'veillemerPonton'|'aiguillesServiceOpen'>,lantern?:T.BufferGeometry){
  oseraie.visible=s.aulnaieDigue==='oseraie';mare.visible=s.aulnaieDigue==='mare';
  claie.visible=!!s.veillemerPassage&&!s.veillemerPonton;
  relevee.visible=!s.veillemerPassage&&!s.veillemerPonton;
  pier.visible=lamp.group.visible=!!s.veillemerPonton;if(pier.visible)lamp.useBlender(lantern);aiguilles.visible=!!s.aiguillesServiceOpen;
 }
 function dispose(){lamp.dispose();for(const o of [oseraie,mare,claie,relevee,pier,aiguilles]){o.geometry.dispose();o.material.dispose();}group.clear();group.removeFromParent();}
 sync({});return {group,sync,dispose};
}
