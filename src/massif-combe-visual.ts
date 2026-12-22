/** Alpine harvest: authored Blender units only, one shared atlas/geometry per type. */
import * as T from 'three';
import {GLTFLoader} from 'three/addons/loaders/GLTFLoader.js';
import {releaseStaticModel} from './detruire-maillage.ts';
import {presentationMassif,type MassifSession} from './massif.ts';
const ASSET=new URL('../art/massif-combe/CombeAlpine.glb',import.meta.url).href,DEADLINE=12_000;
const bounds={PinAlpin:[3.201,1.65,.64],PinRampant:[1.301,.75,.64],SoucheAlpine:[.101,.52,0],GisementAlpin:[1.101,1.15,1.15],GisementEpuise:[.101,.69,0],FibreAlpine:[.451,.28,0]} as const;
type Name=keyof typeof bounds;type Unit=T.Mesh<T.BufferGeometry,T.MeshStandardMaterial>;type Status='loading'|'blender'|'missing';
type Frame=NonNullable<ReturnType<typeof presentationMassif>>['combe'];
function select(scene:T.Object3D){scene.updateWorldMatrix(true,true);const meshes:T.Mesh[]=[];scene.traverse(o=>{if(o instanceof T.Mesh)meshes.push(o);});if(meshes.length!==6)throw Error('Six unités Combe requises.');const result={} as Record<Name,Unit>,identity=new T.Matrix4().elements;let mat:T.Material|undefined;
 for(const [name,[height,radius]] of Object.entries(bounds) as [Name,readonly number[]][]){const m=scene.getObjectByName(name);if(!(m instanceof T.Mesh)||Array.isArray(m.material)||!(m.material instanceof T.MeshStandardMaterial)||!m.material.map||mat&&mat!==m.material||m.matrixWorld.elements.some((x,i)=>Math.abs(x-identity[i])>.00001)||!m.geometry.hasAttribute('normal')||!m.geometry.hasAttribute('uv'))throw Error('Unité Combe invalide : '+name);mat=m.material;const p=m.geometry.getAttribute('position');m.geometry.computeBoundingBox();const b=m.geometry.boundingBox!;if(b.min.y>0||b.max.y>height||b.max.y<=0)throw Error('Pivot Combe invalide.');for(let i=0;i<p.count;i++)if(Math.hypot(p.getX(i),p.getZ(i))>radius+.001)throw Error('Gabarit Combe invalide : '+name);result[name]=m as Unit;}return result;
}
export function makeMassifCombeView(assetUrl:string|null=ASSET,options:{deadlineMs?:number;attempt?:number}={}){
 if(assetUrl&&options.attempt){const u=new URL(assetUrl,import.meta.url);u.searchParams.set('combeAttempt',String(options.attempt));assetUrl=u.href;}
 const group=new T.Group();group.name='massif-combe';group.visible=false;
 let status:Status='loading',dead=false,expired=false,source:T.Object3D|undefined,templates:Record<Name,Unit>|undefined,last:MassifSession|null=null,lastFrame:Frame;
 const models=new Map<string,{mesh:Unit;name:Name|null}>();
 function clear(){group.visible=false;for(const m of models.values())m.mesh.removeFromParent();models.clear();}
 function sync(s:MassifSession|null,frame?:Frame){if(dead)return;last=s;lastFrame=frame;const c=frame??(s&&presentationMassif(s)?.combe);if(!s?.massif?.trip||!c||!templates||status!=='blender'){clear();return;}group.visible=true;
  const items:[{id:string;x:number;y:number;z:number},Name|null][]=[...c.resources.map(n=>[n,n.kind==='bois'?(n.left>0?'PinAlpin':'SoucheAlpine'):n.kind==='pierre'?(n.left>0?'GisementAlpin':'GisementEpuise'):n.left>0?'FibreAlpine':null] as [typeof n,Name|null]),...c.decorative.map(n=>[n,'PinRampant'] as [typeof n,Name])];
  for(const [n,name] of items){let item=models.get(n.id);if(!item){const u=templates[name??'FibreAlpine'],mesh=new T.Mesh(u.geometry,u.material);mesh.name=n.id;mesh.castShadow=true;mesh.receiveShadow=true;item={mesh,name:null};models.set(n.id,item);group.add(mesh);}if(item.name!==name){item.name=name;if(name)item.mesh.geometry=templates[name].geometry;}item.mesh.visible=!!name;item.mesh.position.set(n.x,n.y,n.z);item.mesh.rotation.y=n.id==='combe-bois-2'?.8:n.id==='combe-pin-tordu'?-.5:0;}
 }
 async function load(){if(!assetUrl){status='missing';return;}let scene:T.Object3D|undefined;try{scene=(await new GLTFLoader().loadAsync(assetUrl)).scene;if(dead||expired){releaseStaticModel(scene);return;}templates=select(scene);source=scene;status='blender';}catch{if(scene&&source!==scene)releaseStaticModel(scene);if(!dead&&!expired)status='missing';}}
 let finish!:()=>void;const ready=new Promise<void>(r=>finish=r),timer=setTimeout(()=>{if(dead||expired)return;expired=true;if(status==='loading')status='missing';clear();finish();},options.deadlineMs??DEADLINE);
 void load().then(()=>{clearTimeout(timer);if(!dead&&!expired)sync(last,lastFrame);finish();});
 return {group,ready,status:()=>status,model:(id:string)=>models.get(id)?.name??null,sync,dispose(){if(dead)return;dead=true;clearTimeout(timer);finish();clear();if(source)releaseStaticModel(source);group.removeFromParent();last=null;lastFrame=undefined;}};
}
