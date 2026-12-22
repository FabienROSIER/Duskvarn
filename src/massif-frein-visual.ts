/** Real Blender snow anchor; poses follow the last applied native contact, not input. */
import * as T from 'three';
import {GLTFLoader} from 'three/addons/loaders/GLTFLoader.js';
import {releaseStaticModel} from './detruire-maillage.ts';
import {massifAnchorVisual} from './massif-frein.ts';
import {presentationMassif,type MassifSession} from './massif.ts';
import type {AnchorMethod,AnchorContact} from './massif-frein-geometry.ts';
const ASSET=new URL('../art/massif-frein/FreinMassif.glb',import.meta.url).href,DEADLINE=12_000;
type Unit=T.Mesh<T.BufferGeometry,T.MeshStandardMaterial>;type Status='loading'|'blender'|'missing';type Roots={sled:T.Group;carriedSled:T.Group};type Pose='absent'|'stowed'|'deployed';
const names=['SabotBois','SabotFer','FreinAttaches','FreinCordeUnit'] as const;type Name=typeof names[number];
function selectUnits(scene:T.Object3D){const result={} as Record<Name,Unit>,parts:T.Mesh[]=[];scene.updateWorldMatrix(true,true);scene.traverse(o=>{if(o instanceof T.Mesh)parts.push(o);});if(parts.length!==4)throw Error('Griffe Blender : quatre unités requises.');const identity=new T.Matrix4().elements;let material:T.Material|undefined;
 for(const name of names){const m=scene.getObjectByName(name);if(!(m instanceof T.Mesh)||Array.isArray(m.material)||!(m.material instanceof T.MeshStandardMaterial)||!m.material.map||m.matrixWorld.elements.some((x,i)=>Math.abs(x-identity[i])>.00001)||!m.geometry.hasAttribute('normal')||!m.geometry.hasAttribute('uv')||material&&m.material!==material)throw Error('Unité griffe invalide : '+name);material=m.material;m.geometry.computeBoundingBox();const b=m.geometry.boundingBox!,p=m.geometry.getAttribute('position');if(name.startsWith('Sabot')){if(![b.min.x+.1,b.max.x-.1,b.min.z+.12,b.max.z-.12,b.min.y].every(x=>Math.abs(x)<.00001)||b.max.y>.075||b.max.y<=0)throw Error('Sabot hors gabarit');for(const x of [-.1,.1])for(const z of [-.12,.12]){let found=false;for(let i=0;i<p.count;i++)if(Math.hypot(p.getX(i)-x,p.getY(i),p.getZ(i)-z)<.000005){found=true;break;}if(!found)throw Error('Coin de contact absent');}}
 else if(name==='FreinAttaches'){if(b.min.x<-.360166||b.max.x>.360166||b.min.y<0||b.max.y>.3565||b.min.z<-.53108||b.max.z>.545334)throw Error('Attaches hors luge');}
 else {if(Math.abs(b.min.y)>.00001||Math.abs(b.max.y-1)>.00001)throw Error('Corde non unitaire');for(let i=0;i<p.count;i++)if(Math.hypot(p.getX(i),p.getZ(i))>.010001)throw Error('Corde hors rayon');}result[name]=m as Unit;}return result;
}
const clone=(u:Unit,name:string,g=u.geometry)=>{const m=new T.Mesh(g,u.material);m.name=name;m.castShadow=true;m.receiveShadow=true;return m;};
type Pad={mesh:Unit;positions:Float32Array;normals:Float32Array;warped:boolean};
const makePad=(u:Unit):Pad=>{const mesh=clone(u,'massif-anchor-pad',u.geometry.clone());return {mesh,positions:new Float32Array(mesh.geometry.getAttribute('position').array),normals:new Float32Array(mesh.geometry.getAttribute('normal').array),warped:false};};
function reset(p:Pad){if(!p.warped)return;const a=p.mesh.geometry.getAttribute('position'),n=p.mesh.geometry.getAttribute('normal');(a.array as Float32Array).set(p.positions);(n.array as Float32Array).set(p.normals);a.needsUpdate=n.needsUpdate=true;p.mesh.geometry.computeBoundingBox();p.mesh.geometry.computeBoundingSphere();p.warped=false;}
function contactPose(p:Pad,c:AnchorContact){
 const [a,b,d,e]=c.contacts,centreX=(a.x+b.x+d.x+e.x)/4,centreZ=(a.z+b.z+d.z+e.z)/4,h=(a.y+b.y+d.y+e.y)/4,yaw=Math.atan2(d.x+e.x-a.x-b.x,d.z+e.z-a.z-b.z);
 const shift=(x:number,z:number)=>{const u=(x+.1)/.2,v=(z+.12)/.24;return (1-v)*((1-u)*a.y+u*b.y)+v*((1-u)*d.y+u*e.y)-h;};
 const arr=p.mesh.geometry.getAttribute('position');for(let i=0;i<arr.count;i++){const j=i*3,x=p.positions[j],y=p.positions[j+1],z=p.positions[j+2];arr.setXYZ(i,x,y+shift(x,z),z);}arr.needsUpdate=true;p.mesh.geometry.computeVertexNormals();p.mesh.geometry.computeBoundingBox();p.mesh.geometry.computeBoundingSphere();p.warped=true;p.mesh.position.set(centreX,h,centreZ);p.mesh.rotation.set(0,yaw,0);
 return shift;
}
export function makeMassifAnchorView(assetUrl:string|null=ASSET,options:{deadlineMs?:number;attempt?:number}={}){
 if(assetUrl&&options.attempt){const u=new URL(assetUrl,import.meta.url);u.searchParams.set('anchorAttempt',String(options.attempt));assetUrl=u.href;}
 const group=new T.Group();group.name='massif-anchor-world';group.visible=false;
 let status:Status='loading',dead=false,expired=false,source:T.Object3D|undefined,templates:ReturnType<typeof selectUnits>|undefined,pads:Record<AnchorMethod,Pad>|undefined,attaches:Unit|undefined,links:Unit[]=[],active:Pad|undefined,last:MassifSession|null=null,lastRoots:Roots|undefined,state:Pose='absent';
 function clear(){active?.mesh.removeFromParent();attaches?.removeFromParent();for(const line of links)line.visible=false;group.visible=false;active=undefined;state='absent';}
 function sync(s:MassifSession|null,roots?:Roots){if(dead)return;last=s;lastRoots=roots;const p=s&&massifAnchorVisual(s),d=s&&presentationMassif(s);if(!p||!d||!roots||!pads||!attaches||status!=='blender'||d.atSea){clear();return;}
  const parent=d.mode==='riding'?roots.sled:d.mode==='walking'&&s.sled?.mode==='carried'?roots.carriedSled:null;if(!parent){clear();return;}
  const pad=pads[p.method];if(active!==pad){active?.mesh.removeFromParent();active=pad;}if(attaches.parent!==parent)parent.add(attaches);group.visible=true;
  const c=d.mode==='riding'&&p.contact?.engaged&&p.contact.contacts.length===4?p.contact:null;let shift:(x:number,z:number)=>number=()=>0;
  if(c){if(pad.mesh.parent!==group)group.add(pad.mesh);shift=contactPose(pad,c);state='deployed';}
  else {if(pad.mesh.parent!==parent)parent.add(pad.mesh);reset(pad);pad.mesh.position.set(0,.145,-.521);pad.mesh.rotation.set(Math.PI/2,0,0);state='stowed';}
  parent.updateWorldMatrix(true,true);group.updateWorldMatrix(true,true);pad.mesh.updateWorldMatrix(true,true);
  for(const [i,x] of [-.072,.072].entries()){const line=links[i],a=group.worldToLocal(parent.localToWorld(new T.Vector3(x,.302,-.418))),b=group.worldToLocal(pad.mesh.localToWorld(new T.Vector3(x,.049+shift(x,0),0))),delta=b.clone().sub(a);line.visible=true;line.position.copy(a);line.quaternion.setFromUnitVectors(new T.Vector3(0,1,0),delta.clone().normalize());line.scale.set(1,delta.length(),1);}
 }
 async function load(){if(!assetUrl){status='missing';return;}let scene:T.Object3D|undefined;try{scene=(await new GLTFLoader().loadAsync(assetUrl)).scene;if(dead||expired){releaseStaticModel(scene);return;}templates=selectUnits(scene);source=scene;pads={bois:makePad(templates.SabotBois),fer:makePad(templates.SabotFer)};attaches=clone(templates.FreinAttaches,'massif-anchor-attaches');links=[0,1].map(i=>clone(templates!.FreinCordeUnit,'massif-anchor-link-'+i));for(const line of links){line.visible=false;group.add(line);}status='blender';}catch{if(scene&&source!==scene)releaseStaticModel(scene);if(!dead&&!expired)status='missing';}}
 let finish!:()=>void;const ready=new Promise<void>(r=>finish=r),timer=setTimeout(()=>{if(dead||expired)return;expired=true;if(status==='loading')status='missing';clear();finish();},options.deadlineMs??DEADLINE);
 void load().then(()=>{clearTimeout(timer);if(!dead&&!expired)sync(last,lastRoots);finish();});
 return {group,ready,status:()=>status,pose:()=>state,model:()=>active?.mesh,sync,dispose(){if(dead)return;dead=true;clearTimeout(timer);finish();clear();if(pads){pads.bois.mesh.geometry.dispose();pads.fer.mesh.geometry.dispose();}if(source)releaseStaticModel(source);group.clear();group.removeFromParent();last=null;lastRoots=undefined;}};
}
