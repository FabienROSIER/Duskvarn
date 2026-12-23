/** Inherited worksite: exact historical Blender panels/kit and .126 workbench, no procedural proxy. */
import * as T from 'three';import {GLTFLoader} from 'three/addons/loaders/GLTFLoader.js';import {releaseStaticModel} from './detruire-maillage.ts';import {constructionDeadline} from './construction-blender.ts';import {selectWorkbench} from './etabli-modele.ts';import {nativeChantierGeometry} from './expedition-massif-camp.ts';import {presentationNativeMassif} from './expedition-massif.ts';import type {ExpeditionSession} from './expedition-session.ts';import type {AssiseGeometry} from './chantier-support-geometry.ts';
const kitNames=['TopUnit','PostUnit','StonePostUnit','BraceUnit','RampUnit'] as const;type UnitName=typeof kitNames[number];type Unit=T.Mesh<T.BufferGeometry,T.MeshStandardMaterial>;type P={x:number;y:number;z:number};
const near=(x:number,y:number)=>Math.abs(x-y)<=.002;
function units(scene:T.Object3D){const out={} as Record<UnitName,Unit>;const meshes:T.Mesh[]=[];scene.updateWorldMatrix(true,true);scene.traverse(o=>{if(o instanceof T.Mesh)meshes.push(o);});if(meshes.length!==kitNames.length)throw Error('Assises Blender : cinq unités requises.');const identity=new T.Matrix4().elements;
 const bounds:Record<UnitName,number[]>={TopUnit:[-1.1,-.10,-.85,1.1,0,.85],PostUnit:[-.11,0,-.11,.11,1,.11],StonePostUnit:[-.22,0,-.22,.22,1,.22],BraceUnit:[-.045,0,-.045,.045,1,.045],RampUnit:[-.45,-.055,0,.45,0,1.2]};
 for(const name of kitNames){const o=scene.getObjectByName(name);if(!(o instanceof T.Mesh)||Array.isArray(o.material)||!(o.material instanceof T.MeshStandardMaterial)||!o.material.map||o.matrixWorld.elements.some((n,i)=>!near(n,identity[i])))throw Error('Unité Blender invalide : '+name);const p=o.geometry.getAttribute('position');if(!p||!o.geometry.hasAttribute('normal')||!o.geometry.hasAttribute('uv'))throw Error('Attribut Blender absent : '+name);o.geometry.computeBoundingBox();const b=o.geometry.boundingBox!;if(![...b.min.toArray(),...b.max.toArray()].every((n,i)=>near(n,bounds[name][i])))throw Error('Gabarit Blender invalide : '+name);out[name]=o as Unit;}
 return out;
}
function part(u:Unit,name:string,ghost?:T.Material){const m=new T.Mesh(u.geometry,ghost??u.material);m.name=name;m.castShadow=!ghost;m.receiveShadow=!ghost;return m;}
function rampMesh(u:Unit,r:NonNullable<AssiseGeometry['ramp']>,name:string,ghost?:T.Material){const m=part(u,name,ghost),g=u.geometry.clone(),p=g.getAttribute('position'),n=g.getAttribute('normal'),shear=(r.endY-r.top)/1.2;for(let i=0;i<p.count;i++){p.setY(i,p.getY(i)+shear*p.getZ(i));const v=new T.Vector3(n.getX(i),n.getY(i),n.getZ(i)-shear*n.getY(i)).normalize();n.setXYZ(i,v.x,v.y,v.z);}p.needsUpdate=n.needsUpdate=true;g.computeBoundingBox();g.computeBoundingSphere();m.geometry=g;m.position.set(r.inner.x,r.top,r.inner.z);m.rotation.y=Math.atan2(r.outer.x-r.inner.x,r.outer.z-r.inner.z);return m;}

const panelNames=['OldPanelUnit','RepairPanelUnit'] as const;type PanelName=typeof panelNames[number];
function selectPanels(scene:T.Object3D){const result={} as Record<PanelName,Unit>,parts:T.Mesh[]=[];scene.updateWorldMatrix(true,true);scene.traverse(o=>{if(o instanceof T.Mesh)parts.push(o);});if(parts.length!==2)throw Error('Chantier Blender : deux panneaux requis.');const identity=new T.Matrix4().elements;for(const [i,name] of panelNames.entries()){
 const m=scene.getObjectByName(name);if(!(m instanceof T.Mesh)||Array.isArray(m.material)||!(m.material instanceof T.MeshStandardMaterial)||!m.material.map||m.matrixWorld.elements.some((x,j)=>Math.abs(x-identity[j])>.00001)||!m.geometry.hasAttribute('normal')||!m.geometry.hasAttribute('uv'))throw Error('Panneau Blender invalide : '+name);
 m.geometry.computeBoundingBox();const b=m.geometry.boundingBox!,hz=i===0?.2125:.85/6,target=[-1.1,-.1,-hz,1.1,0,hz];if(![...b.min.toArray(),...b.max.toArray()].every((x,j)=>Math.abs(x-target[j])<=.002))throw Error('Gabarit du panneau invalide : '+name);result[name]=m as Unit;
 }return result;
}

const V=(p:{x:number;y:number;z:number})=>new T.Vector3(p.x,p.y,p.z);
const ASSETS={panels:[new URL('./assets/ancien-chantier.glb',import.meta.url).href,'257f3c72647b3d95f85877d56564af1d4bd3e10ce4eb82bbc3020cb5ce1784c8'],kit:[new URL('./assets/assises-massif.glb',import.meta.url).href,'ba03935330ce19ca35f7b2e35dbb960cae8a34b3d86128a6e5338cddde2d2a7a'],bench:[new URL('./assets/etabli.glb',import.meta.url).href,'591b625ffbddbd1634c01c5aa5d55f2fd845bb0226c03a2edf83fc0d803c4f9d']} as const;
type Key=keyof typeof ASSETS;type Status='attente'|'chargement'|'blender'|'indisponible';type Asset={scene:T.Object3D;parts:Record<string,Unit>;dispose():void};
const keys=Object.keys(ASSETS) as Key[];
export type ChantierUrls=Partial<Record<Key,string|null>>;
export function makeChantierNativeView({urls={},timeout=12000}:{urls?:ChantierUrls;timeout?:number}={}){
 const group=new T.Group();group.name='massif-chantier';group.visible=false;
 const states:Record<Key,Status>={panels:'attente',kit:'attente',bench:'attente'},assets=new Map<Key,Asset>(),pending=new Map<Key,Promise<void>>(),attempts=new Map<Key,number>();
 let dead=false,key='',phase='',rampGeometry:T.BufferGeometry|undefined,added:T.Group|undefined;
 const ready=()=>!dead&&keys.every(k=>states[k]==='blender');
 const clear=()=>{group.clear();rampGeometry?.dispose();rampGeometry=undefined;added=undefined;key=phase='';group.visible=false;};
 const sub=(name:string)=>{const a=new T.Group();a.name=name;group.add(a);return a;};
 async function load(k:Key,n:number):Promise<Asset>{
  const raw=urls[k]===undefined?ASSETS[k][0]:urls[k];if(!raw)throw Error('Modèle absent');const u=new URL(raw,import.meta.url);if(n>1&&['http:','https:'].includes(u.protocol))u.searchParams.set('chantierAttempt',String(n));const response=await fetch(u,{cache:'no-store'});if(!response.ok)throw Error('Asset chantier indisponible');const b=await response.arrayBuffer(),hash=Array.from(new Uint8Array(await crypto.subtle.digest('SHA-256',b)),x=>x.toString(16).padStart(2,'0')).join('');if(hash!==ASSETS[k][1])throw Error('Octets GLB chantier non attestés');
  const {scene}=await new GLTFLoader().parseAsync(b,'');try{let parts:Record<string,Unit>;if(k==='panels')parts=selectPanels(scene);else if(k==='kit')parts=units(scene);else{const bench=selectWorkbench(scene);if(!bench)throw Error('Établi non conforme');parts={Workbench:bench};}return {scene,parts,dispose:()=>releaseStaticModel(scene)};}catch(e){releaseStaticModel(scene);throw e;}
 }
 function request(retry=false):Promise<void>{if(dead)return Promise.resolve();return Promise.all(keys.map(k=>{const running=pending.get(k);if(running)return running;if(states[k]==='blender'||states[k]==='indisponible'&&!retry)return Promise.resolve();states[k]='chargement';const n=(attempts.get(k)??0)+1;attempts.set(k,n);const p=constructionDeadline(()=>load(k,n),timeout).then(a=>{if(dead){a.dispose();return;}assets.set(k,a);states[k]='blender';}).catch(()=>{if(!dead)states[k]='indisponible';clear();}).finally(()=>pending.delete(k));pending.set(k,p);return p;})).then(()=>{});}
 function sync(s:ExpeditionSession|null){if(dead)return false;const g=s?.massifChantier&&presentationNativeMassif(s)&&nativeChantierGeometry(s);if(!s||!g||!ready()){clear();return false;}
  const a=g.full.assise,r=g.full.ramp!,next=[s.cloches.world.seed,s.massif?.profile].join('/'),panels=assets.get('panels')!.parts,kit=assets.get('kit')!.parts,bench=assets.get('bench')!.parts.Workbench!;
  if(next!==key){clear();const posts=sub('chantier-posts'),braces=sub('chantier-braces'),retained=sub('chantier-retained');added=sub('chantier-added');
   [...g.full.feet,...r.feet].forEach((p,i)=>{const m=part(kit.PostUnit!,'chantier-post-'+i);m.position.copy(V(p));m.scale.y=p.length;posts.add(m);});
   g.full.braces.forEach((b,i)=>{const m=part(kit.BraceUnit!,'chantier-brace-'+i),from=V(b.from),to=V(b.to);m.position.copy(from);m.quaternion.setFromUnitVectors(new T.Vector3(0,1,0),to.sub(from).normalize());m.scale.y=b.length;braces.add(m);});
   const ramp=rampMesh(kit.RampUnit!,r,'chantier-ramp');rampGeometry=ramp.geometry;group.add(ramp);
   g.retainedPlanks.forEach((p,i)=>{const m=part(panels.OldPanelUnit!,'chantier-old-panel-'+i);m.position.set(p.x,a.top,p.z);retained.add(m);});
   const anchor=sub('chantier-bench');anchor.position.set(g.bench.x,a.top,g.bench.z);anchor.rotation.y=g.bench.a;
   const m=part(bench,'chantier-bench-mesh'),box=bench.geometry.boundingBox!,size=box.getSize(new T.Vector3()),center=box.getCenter(new T.Vector3());m.scale.set(2.03/size.x,1,.83/size.z);m.position.set(-center.x*m.scale.x,-box.min.y,-center.z*m.scale.z);anchor.add(m);key=next;
  }
  const ph=s.massifChantier!.phase;if(phase!==ph){added!.clear();added!.visible=ph==='restaure';if(added!.visible)g.missingPlanks.forEach((p,i)=>{const m=part(panels.RepairPanelUnit!,'chantier-repair-panel-'+i);m.position.set(p.x,a.top,p.z);added!.add(m);});phase=ph;}group.visible=true;return true;
 }
 return {group,request,ready,status:()=>({...states}),sync,dispose(){if(dead)return;dead=true;clear();for(const a of assets.values())a.dispose();assets.clear();for(const k of keys)states[k]='indisponible';group.removeFromParent();}};
}
