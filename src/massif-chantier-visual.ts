/** Inherited worksite: real Blender modules and native support geometry only. */
import * as T from 'three';
import {GLTFLoader} from 'three/addons/loaders/GLTFLoader.js';
import {releaseStaticModel} from './detruire-maillage.ts';
import {makeWorkbench} from './etabli-blender.ts';
import {selectAssisesUnits,cloneAssisesUnit,fitAssisesRamp,ASSISES_ASSET_DEADLINE} from './massif-assises-visual.ts';
import {massifChantierGeometry} from './ancien-chantier.ts';
import {presentationMassif,type MassifSession} from './massif.ts';
const PANELS=new URL('./assets/ancien-chantier.glb',import.meta.url).href,KIT=new URL('./assets/assises-massif.glb',import.meta.url).href,BENCH=new URL('./assets/etabli.glb',import.meta.url).href;
type Unit=T.Mesh<T.BufferGeometry,T.MeshStandardMaterial>;type Status='loading'|'blender'|'missing';
const names=['OldPanelUnit','RepairPanelUnit'] as const;type PanelName=typeof names[number];
function selectPanels(scene:T.Object3D){const result={} as Record<PanelName,Unit>,parts:T.Mesh[]=[];scene.updateWorldMatrix(true,true);scene.traverse(o=>{if(o instanceof T.Mesh)parts.push(o);});if(parts.length!==2)throw Error('Chantier Blender : deux panneaux requis.');const identity=new T.Matrix4().elements;for(const [i,name] of names.entries()){
 const m=scene.getObjectByName(name);if(!(m instanceof T.Mesh)||Array.isArray(m.material)||!(m.material instanceof T.MeshStandardMaterial)||!m.material.map||m.matrixWorld.elements.some((x,j)=>Math.abs(x-identity[j])>.00001)||!m.geometry.hasAttribute('normal')||!m.geometry.hasAttribute('uv'))throw Error('Panneau Blender invalide : '+name);
 m.geometry.computeBoundingBox();const b=m.geometry.boundingBox!,hz=i===0?.2125:.85/6,target=[-1.1,-.1,-hz,1.1,0,hz];if(![...b.min.toArray(),...b.max.toArray()].every((x,j)=>Math.abs(x-target[j])<=.002))throw Error('Gabarit du panneau invalide : '+name);result[name]=m as Unit;
 }return result;
}
const V=(p:{x:number;y:number;z:number})=>new T.Vector3(p.x,p.y,p.z);
export function makeMassifChantierView(panelUrl:string|null=PANELS,kitUrl:string|null=KIT,benchUrl:string|null=BENCH,options:{deadlineMs?:number;attempt?:number}={}){
 const request=(url:string|null)=>{if(!url||!options.attempt)return url;const u=new URL(url,import.meta.url);u.searchParams.set('chantierAttempt',String(options.attempt));return u.href;};panelUrl=request(panelUrl);kitUrl=request(kitUrl);benchUrl=request(benchUrl);
 const group=new T.Group();group.name='massif-chantier';group.visible=false;
 let dead=false,expired=false,panelSource:T.Object3D|undefined,kitSource:T.Object3D|undefined,panels:ReturnType<typeof selectPanels>|undefined,kit:ReturnType<typeof selectAssisesUnits>|undefined,bench:Awaited<ReturnType<typeof makeWorkbench>>|undefined;
 let status:{panels:Status;kit:Status;bench:Status}={panels:'loading',kit:'loading',bench:'loading'},last:MassifSession|null=null,key='',phase='',rampGeometry:T.BufferGeometry|undefined,added:T.Group|undefined;
 const usable=()=>!dead&&!expired&&!!panels&&!!kit&&!!bench&&Object.values(status).every(s=>s==='blender');
 const clear=()=>{group.clear();rampGeometry?.dispose();rampGeometry=undefined;added=undefined;key=phase='';group.visible=false;};
 const sub=(name:string)=>{const a=new T.Group();a.name=name;group.add(a);return a;};
 function sync(s:MassifSession|null){if(dead)return;last=s;const g=s?.chantier&&presentationMassif(s)&&massifChantierGeometry(s);if(!s||!g||!usable()){clear();return;}
  const a=g.full.assise,r=g.full.ramp!,next=[s.core.world.seed,s.massif?.profile].join('/');if(next!==key){clear();const posts=sub('chantier-posts'),braces=sub('chantier-braces'),retained=sub('chantier-retained');added=sub('chantier-added');
   [...g.full.feet,...r.feet].forEach((p,i)=>{const m=cloneAssisesUnit(kit!.PostUnit,'chantier-post-'+i);m.position.copy(V(p));m.scale.y=p.length;posts.add(m);});
   g.full.braces.forEach((b,i)=>{const m=cloneAssisesUnit(kit!.BraceUnit,'chantier-brace-'+i),from=V(b.from),to=V(b.to);m.position.copy(from);m.quaternion.setFromUnitVectors(new T.Vector3(0,1,0),to.sub(from).normalize());m.scale.y=b.length;braces.add(m);});
   const ramp=fitAssisesRamp(kit!.RampUnit,r,'chantier-ramp');rampGeometry=ramp.geometry;group.add(ramp);
   g.retainedPlanks.forEach((p,i)=>{const m=cloneAssisesUnit(panels!.OldPanelUnit,'chantier-old-panel-'+i);m.position.set(p.x,a.top,p.z);retained.add(m);});
   const anchor=sub('chantier-bench');anchor.position.set(g.bench.x,a.top,g.bench.z);anchor.rotation.y=g.bench.a;
   const m=cloneAssisesUnit(bench!.model,'chantier-bench-mesh'),box=bench!.model.geometry.boundingBox!,size=box.getSize(new T.Vector3()),center=box.getCenter(new T.Vector3());m.scale.set(2.03/size.x,1,.83/size.z);m.position.set(-center.x*m.scale.x,-box.min.y,-center.z*m.scale.z);anchor.add(m);key=next;
  }
  const ph=s.chantier!.phase;if(phase!==ph){added!.clear();added!.visible=ph==='restaure';if(added!.visible)g.missingPlanks.forEach((p,i)=>{const m=cloneAssisesUnit(panels!.RepairPanelUnit,'chantier-repair-panel-'+i);m.position.set(p.x,a.top,p.z);added!.add(m);});phase=ph;}group.visible=true;
 }
 async function loadPanels(){if(!panelUrl){status.panels='missing';return;}let scene:T.Object3D|undefined;try{scene=(await new GLTFLoader().loadAsync(panelUrl)).scene;if(dead||expired){releaseStaticModel(scene);return;}panels=selectPanels(scene);panelSource=scene;status.panels='blender';}catch{if(scene&&panelSource!==scene)releaseStaticModel(scene);if(!dead&&!expired)status.panels='missing';}}
 async function loadKit(){if(!kitUrl){status.kit='missing';return;}let scene:T.Object3D|undefined;try{scene=(await new GLTFLoader().loadAsync(kitUrl)).scene;if(dead||expired){releaseStaticModel(scene);return;}kit=selectAssisesUnits(scene);kitSource=scene;status.kit='blender';}catch{if(scene&&kitSource!==scene)releaseStaticModel(scene);if(!dead&&!expired)status.kit='missing';}}
 async function loadBench(){if(!benchUrl){status.bench='missing';return;}try{const b=await makeWorkbench(benchUrl);if(dead||expired){b.dispose();return;}bench=b;status.bench='blender';}catch{if(!dead&&!expired)status.bench='missing';}}
 let finish!:()=>void;const ready=new Promise<void>(r=>finish=r),timer=setTimeout(()=>{if(dead||expired)return;expired=true;for(const k of ['panels','kit','bench'] as const)if(status[k]==='loading')status[k]='missing';clear();finish();},options.deadlineMs??ASSISES_ASSET_DEADLINE);
 void Promise.all([loadPanels(),loadKit(),loadBench()]).then(()=>{clearTimeout(timer);if(!dead&&!expired)sync(last);finish();});
 return {group,ready,status:()=>({...status}),sync,dispose(){if(dead)return;dead=true;clearTimeout(timer);finish();clear();if(panelSource)releaseStaticModel(panelSource);if(kitSource)releaseStaticModel(kitSource);bench?.dispose();group.removeFromParent();last=null;}};
}
