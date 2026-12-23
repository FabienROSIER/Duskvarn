/** M3-C offstage LAB renderer. Source ownership and input remain exclusively with the native owner. */
import * as T from 'three';
import {GLTFLoader} from 'three/addons/loaders/GLTFLoader.js';
import {releaseStaticModel} from './detruire-maillage.ts';
import {constructionDeadline} from './construction-blender.ts';
import {makeCanot} from './canot-blender.ts';
import {makeBlenderHero} from './heros-blender.ts';
import {makeHearth} from './foyer-blender.ts';
import {makeSkiff,animateSkiff} from './skiff-visual.ts';
import {skiffSlices,skiffWaterSpans,skiffWaterCount} from './skiff-waterline.ts';
import {presentationNativeDent} from './expedition-dent.ts';
import {massifIsland,initialMassifProfile,type MassifSite} from './massif-terrain.ts';
import {dentIsland} from './dent-terrain.ts';
import {presentationNativeMassif} from './expedition-massif.ts';
import {massifCampDraft,type MassifDraft} from './massif-app-camp.ts';
import {combeGeometry,nativeCampGeometry,nativeCampFireBurns} from './expedition-massif-camp.ts';
import {makeChantierNativeView,type ChantierUrls} from './massif-chantier-native-view.ts';
import {makeAlpineTerrainLayer} from './massif-native-terrain.ts';
import type {MassifAssetStatus} from './expedition-massif-owner.ts';
import type {ExpeditionSession} from './expedition-session.ts';
import islands from './assets/foyer-islands.json' with {type:'json'};
const ASSETS={
 refuges:[new URL('./assets/refuge-alpin.glb',import.meta.url).href,'5a14b21dea2fe2eef3d28ccaf4c2fd2ab769c4e1c3b410aa8ce4a6f6c3b43ff7'],
 balise:[new URL('./assets/balise-cotiere.glb',import.meta.url).href,'635708d0033cb6d0251cef7bd550ecfc4c847a31096e6b345ac8ba843f187453'],
 combe:[new URL('../art/massif-combe/CombeAlpine.glb',import.meta.url).href,'72b4e9848fe4017c8b8e29308d1da20a9e44cf04478780e034f7b851dc762610'],
 toit:[new URL('../art/abri-alpin-m3-prospectif/AbriAlpinM3.glb',import.meta.url).href,'caf49d290e9496037d396aeb69b673b479d551ead0d1085ceb58070060e7d4f7'],
 feu:[new URL('./assets/foyer.glb',import.meta.url).href,'6f3cdb52c9a6152f78d47d97d248cdbe5cb0c2e87bc6a148b7f6d8be4548669e'],
 hero:[new URL('./assets/naufrage.glb',import.meta.url).href,'89af1be18f078441acbfab88f2aad7cb42e09ae6d3a73249a36970ec61af5590'],
 canot:[new URL('./assets/canot.glb',import.meta.url).href,'455fd835b1e5ac5983b03d47f199eda2a598edb9679b986f29f668685ed002a7'],
} as const;
type Key=keyof typeof ASSETS;const keys=Object.keys(ASSETS) as Key[];
type Unit=T.Mesh<T.BufferGeometry,T.MeshStandardMaterial>;type StaticAsset={source:T.Object3D;parts:Map<string,Unit>;dispose():void};type Hero=Awaited<ReturnType<typeof makeBlenderHero>>;type Boat=Awaited<ReturnType<typeof makeCanot>>;type Fire=Awaited<ReturnType<typeof makeHearth>>;
const names={refuges:['RefugeAlpinWallUnit','RefugeAlpinRoofUnit'],balise:['BaliseCotiere'],combe:['PinAlpin','PinRampant','SoucheAlpine','GisementAlpin','GisementEpuise','FibreAlpine'],toit:['MassifRoofCloth','MassifRoofFrame','MassifRoofPostUnit']} as const;
const close=(a:number,b:number,e=.002)=>Number.isFinite(a)&&Math.abs(a-b)<=e;
const canonical=(a:ArrayBuffer)=>crypto.subtle.digest('SHA-256',a).then(b=>Array.from(new Uint8Array(b),n=>n.toString(16).padStart(2,'0')).join(''));
async function bytes(k:Key,url:string,n:number){const u=new URL(url,import.meta.url);if(n>1&&['http:','https:'].includes(u.protocol))u.searchParams.set('massifAttempt',String(n));const r=await fetch(u.href,{cache:'no-store'});if(!r.ok)throw Error('Modèle refusé : '+k);const b=await r.arrayBuffer();if(await canonical(b)!==ASSETS[k][1])throw Error('Octets GLB non attestés : '+k);return b;}
async function staticAsset(k:keyof typeof names,b:ArrayBuffer):Promise<StaticAsset>{
 const {scene}=await new GLTFLoader().parseAsync(b,'');try{scene.updateWorldMatrix(true,true);const parts=new Map<string,Unit>(),identity=new T.Matrix4().elements;
 scene.traverse(m=>{if(!(m instanceof T.Mesh))return;if(m instanceof T.SkinnedMesh||m instanceof T.InstancedMesh||!(m.material instanceof T.MeshStandardMaterial)||!m.material.map||parts.has(m.name)||!m.geometry.hasAttribute('normal')||!m.geometry.hasAttribute('uv')||m.matrixWorld.elements.some((v,i)=>!close(v,identity[i]!,1e-5)))throw Error('Unité Blender invalide : '+m.name);parts.set(m.name,m as Unit);});
 if(parts.size!==names[k].length||!names[k].every(n=>parts.has(n)))throw Error('Unités manquantes : '+k);
 const bounds=(n:string)=>{const a=parts.get(n)!;a.geometry.computeBoundingBox();return a.geometry.boundingBox!;};
 if(k==='refuges'){const w=bounds(names.refuges[0]),r=bounds(names.refuges[1]);if(!close(w.min.y,0)||!close(w.max.y,1)||!close(r.min.y,0)||!close(r.min.x,-.5)||!close(r.max.x,.5)||!close(r.min.z,-.5)||!close(r.max.z,.5))throw Error('Refuge hors gabarit');}
 if(k==='balise'){const a=bounds(names.balise[0]);if(a.min.y<-.001||a.max.y>2.601||a.max.x>.261||a.min.x<-.261)throw Error('Balise hors gabarit');}
 if(k==='toit'){const c=bounds(names.toit[0]),p=bounds(names.toit[2]);if(!close(c.min.x,-1.85)||!close(c.max.x,1.85)||!close(c.min.z,-1.34)||!close(c.max.z,1.34)||!close(p.min.y,0)||!close(p.max.y,1))throw Error('Toit hors gabarit');const pos=parts.get(names.toit[2])!.geometry.getAttribute('position');for(let i=0;i<pos.count;i++)if(Math.hypot(pos.getX(i),pos.getZ(i))>.111)throw Error('Appui hors gabarit');}
 return {source:scene,parts,dispose:()=>releaseStaticModel(scene)};
 }catch(e){releaseStaticModel(scene);throw e;}
}
const mesh=(unit:Unit,name:string,g=unit.geometry)=>{const m=new T.Mesh(g,unit.material);m.name=name;m.castShadow=m.receiveShadow=true;return m;};
function markerPoint(site:MassifSite){const dock=site.dock,toward=(dock.berth.z-dock.land.z)*.2;
 for(const dx of [-3,3,-2.5,2.5,-4,4])for(const dz of [toward,.8,0,-.8]){const p={x:dock.land.x+dx,z:dock.land.z+dz},points=[p,...[-.27,.27].flatMap(x=>[-.27,.27].map(z=>({x:p.x+x,z:p.z+z})))];if(!points.every(site.standable))continue;const ys=points.map(site.height);if(Math.max(...ys)-Math.min(...ys)<=.4)return {...p,y:Math.min(...ys)};}return null;}
type Options={urls?:Partial<Record<Key,string|null>>;timeout?:number;chantierUrls?:ChantierUrls};
export function makeMassifNativeScene(seed:number,{urls={},timeout=12000,chantierUrls}:Options={}){
 const profile=initialMassifProfile(seed),site=massifIsland(seed,profile),dent=dentIsland(seed),group=new T.Group();group.name='massif-native-lab';group.visible=false;
 const terrain=makeAlpineTerrainLayer(site,'massif'),dentTerrain=makeAlpineTerrainLayer(dent,'dent');group.add(terrain.group,dentTerrain.group);
 const status:MassifAssetStatus={seed,profile,hero:'attente',canot:'attente',refuges:'attente',balise:'attente',combe:'attente',toit:'attente',feu:'attente'};
 const staticModels=new Map<keyof typeof names,StaticAsset>(),ownedGeometries:T.BufferGeometry[]=[],roots=new Map<Key,T.Group>(),pending=new Map<Key,Promise<void>>(),attempts=new Map<Key,number>();
 let dead=false,hero:Hero|undefined,boat:Boat|undefined,fire:Fire|undefined,skiff:ReturnType<typeof makeSkiff>|undefined;
 let refugeWalls:Unit[]=[],wallOpaque:T.MeshStandardMaterial|undefined,wallVeil:T.MeshStandardMaterial|undefined;
 const wallRay=new T.Raycaster(),wallSight=new T.Vector3(),wallHits:T.Intersection[]=[];wallRay.near=.01;wallRay.far=6;
 let roofs:T.Mesh[]=[],roofGroup:T.Group|undefined,roofTop:T.Group|undefined,roofFeet:T.Mesh[]=[],hearth:T.Mesh|undefined,hearthLight:T.PointLight|undefined,flame:T.Mesh|undefined,lastPlayer:{x:number;z:number;t:number}|undefined;
 const ownedMaterials:T.Material[]=[];
 const combe=new Map<string,T.Mesh>();let fireKey='';
 const root=(k:Key)=>{const g=new T.Group();g.name='massif-'+k+'-actual';roots.set(k,g);group.add(g);return g;};
 let chantierRequired=false,chantier:ReturnType<typeof makeChantierNativeView>|undefined;
 let actorGround=(x:number,z:number)=>Math.max(site.height({x,z}),dent.height({x,z}));
 let gearRequired=false,gearReady=true,gearFailed=false,gearTicket=0,frameFault=false;
 const baseReady=()=>!dead&&keys.every(k=>status[k]==='blender')&&(!chantierRequired||chantier?.ready()===true);
 const ready=()=>baseReady()&&!frameFault&&(!gearRequired||gearReady);
 const snapshotStatus=()=>({...status,...(chantierRequired?{chantier:chantier?.ready()?'blender' as const:chantier&&Object.values(chantier.status()).includes('indisponible')?'indisponible' as const:'chargement' as const}:{}),hero:frameFault?'indisponible' as const:status.hero==='blender'&&gearRequired&&!gearReady?(gearFailed?'indisponible' as const:'chargement' as const):status.hero});
 function installStatic(k:keyof typeof names,a:StaticAsset){
  const g=new T.Group();g.name='massif-'+k+'-actual';const localGeometry:T.BufferGeometry[]=[];const localRoofs:T.Mesh[]=[];const localWalls:Unit[]=[];let localTop:T.Group|undefined,localFeet:T.Mesh[]=[];
  try{
   if(k==='refuges'){
    const unit=a.parts.get('RefugeAlpinWallUnit')!,cap=a.parts.get('RefugeAlpinRoofUnit')!;unit.geometry.computeBoundingBox();const b=unit.geometry.boundingBox!;
    for(const [i,s] of site.shelters.entries()){
     for(const [j,w] of s.walls.entries()){const geo=unit.geometry.clone();localGeometry.push(geo);const p=geo.getAttribute('position'),long=w.hx>=w.hz;
      for(let n=0;n<p.count;n++){const l=(p.getX(n)-b.min.x)/(b.max.x-b.min.x)*2-1,t=(p.getZ(n)-b.min.z)/(b.max.z-b.min.z)*2-1,x=w.x+(long?l:t)*w.hx,z=w.z+(long?t:-l)*w.hz,y=site.height({x,z});p.setXYZ(n,x,y+(s.roofY-y)*p.getY(n),z);}p.needsUpdate=true;geo.computeVertexNormals();geo.computeBoundingBox();geo.computeBoundingSphere();const m=mesh(unit,'massif-refuge-'+i+'-wall-'+j,geo);g.add(m);localWalls.push(m);}
     const m=mesh(cap,'massif-refuge-'+i+'-roof');m.position.set(s.center.x,s.roofY,s.center.z);m.scale.set(s.halfX*2,1,s.halfZ*2);g.add(m);localRoofs.push(m);
    }
   }else if(k==='balise'){const p=markerPoint(site);if(!p)throw Error('Balise sans ancrage natif');const m=mesh(a.parts.get('BaliseCotiere')!,'massif-marker');m.position.set(p.x,p.y,p.z);m.rotation.y=site.dock.departHeading;g.add(m);}
   else if(k==='toit'){
    localTop=new T.Group();localTop.name='massif-camp-top';localTop.add(mesh(a.parts.get('MassifRoofCloth')!,'massif-camp-cloth'),mesh(a.parts.get('MassifRoofFrame')!,'massif-camp-frame'));g.add(localTop);
    for(let i=0;i<4;i++){const m=mesh(a.parts.get('MassifRoofPostUnit')!,'massif-camp-post-'+i);localFeet.push(m);g.add(m);}g.visible=false;
   }else g.visible=false;
   // Commit complete units only. No fallback or scene child enters on a failed contract.
   staticModels.set(k,a);roots.set(k,g);ownedGeometries.push(...localGeometry);group.add(g);
   if(k==='refuges'){roofs=localRoofs;refugeWalls=localWalls;wallOpaque=a.parts.get('RefugeAlpinWallUnit')!.material;wallVeil=wallOpaque.clone();wallVeil.transparent=true;wallVeil.opacity=.28;wallVeil.side=T.FrontSide;wallVeil.depthWrite=false;wallVeil.forceSinglePass=true;ownedMaterials.push(wallVeil);}
   if(k==='toit'){roofGroup=g;roofTop=localTop;roofFeet=localFeet;}
  }catch(e){localGeometry.forEach(x=>x.dispose());g.clear();throw e;}
 }
 async function load(k:Key,attempt:number){
  const u=urls[k]===undefined?ASSETS[k][0]:urls[k];if(!u)throw Error('Modèle absent');const b=await bytes(k,u,attempt);
  if(k==='refuges'||k==='balise'||k==='combe'||k==='toit')return {kind:k,value:await staticAsset(k,b)} as const;
  const url=URL.createObjectURL(new Blob([b],{type:'model/gltf-binary'}));
  try{
   if(k==='hero'){const a=await makeBlenderHero(url,(x,z)=>actorGround(x,z));return {kind:k,value:a} as const;}
   if(k==='canot')return {kind:k,value:await makeCanot(url)} as const;
   return {kind:'feu',value:await makeHearth(url)} as const;
  }finally{URL.revokeObjectURL(url);}
 }
 type Loaded=Awaited<ReturnType<typeof load>>;
 function release(a:Loaded){if(a.kind==='hero'){a.value.disposeTools();releaseStaticModel(a.value.scene);}else a.value.dispose();}
 function mount(a:Loaded){if(a.kind==='hero'){hero=a.value;root(a.kind).add(hero.scene);hero.scene.visible=false;}
  else if(a.kind==='canot'){boat=a.value;skiff=makeSkiff();const parts=[boat.parts.hull,boat.parts.port,boat.parts.starboard],targets=[skiff.rooflessHull,...skiff.oars];for(let i=0;i<3;i++){targets[i]!.geometry.dispose();(targets[i]!.material as T.Material).dispose();targets[i]!.geometry=parts[i]!.geometry;targets[i]!.material=parts[i]!.material;}root(a.kind).add(skiff.group);}
  else if(a.kind==='feu'){fire=a.value;const p=fire.base.geometry.getAttribute('position');if(p.count!==islands.vertexCount||islands.assetSha256!==ASSETS.feu[1])throw Error('Foyer topologie incompatible');const g=root(a.kind);g.visible=false;hearth=mesh(fire.base,'massif-hearth',fire.base.geometry.clone());ownedGeometries.push(hearth.geometry);hearth.scale.setScalar(islands.scale);g.add(hearth);hearthLight=new T.PointLight(0xff9a44,1.6,6,2);hearthLight.name='massif-hearth-light-fx';hearthLight.position.y=.35;g.add(hearthLight);const fx=new T.ConeGeometry(.095,.28,7),fm=new T.MeshBasicMaterial({color:0xffae41,transparent:true,opacity:.75,depthWrite:false});flame=new T.Mesh(fx,fm);flame.name='massif-hearth-flame-fx';flame.position.y=.23;ownedGeometries.push(fx);ownedMaterials.push(fm);g.add(flame);}
  else installStatic(a.kind,a.value);
 }
 function request(retry=false){if(dead)return Promise.resolve();return Promise.all(keys.map(k=>{
  const running=pending.get(k);if(running)return running;if(status[k]==='blender'||status[k]==='indisponible'&&!retry)return Promise.resolve();status[k]='chargement';const n=(attempts.get(k)??0)+1;attempts.set(k,n);
  const p=constructionDeadline(async()=>{const a=await load(k,n);return {a,dispose:()=>release(a)};},timeout).then(w=>{if(dead){w.dispose();return;}try{mount(w.a);status[k]='blender';}catch(e){w.dispose();throw e;}}).catch(()=>{if(!dead)status[k]='indisponible';group.visible=false;}).finally(()=>pending.delete(k));pending.set(k,p);return p;
 })).then(async()=>{if(chantierRequired&&!dead){if(!chantier){chantier=makeChantierNativeView({urls:chantierUrls,timeout});group.add(chantier.group);}await chantier.request(retry);}});}
 /** Prepare the actual saved cape offstage before the owner can consent to this scene. Does not step the source. */
 async function prepareSession(s:ExpeditionSession,retry=false){
  if(dead||s.cloches.world.seed!==seed||s.massif?.profile!==profile)return false;
  chantierRequired=!!s.massifChantier;if(!chantierRequired&&chantier){chantier.dispose();chantier=undefined;}const candidate=presentationNativeMassif(s);actorGround=chantierRequired&&candidate?candidate.height:(x,z)=>Math.max(site.height({x,z}),dent.height({x,z}));
  const ticket=++gearTicket,w=s.cloches.world;gearRequired=!!w.atelier?.cape;gearReady=!gearRequired;gearFailed=false;frameFault=false;group.visible=false;
  await request(retry);if(dead||ticket!==gearTicket||!baseReady())return false;
  if(!gearRequired)return true;if(retry)hero!.retryCape();
  const v=presentationNativeMassif(s)??presentationNativeDent(s),p=v?.player??w.player,y=v?v.height(p.x,p.z):Math.max(site.height(p),dent.height(p));
  const deadline=performance.now()+timeout;
  while(!dead&&ticket===gearTicket&&performance.now()<deadline){
   hero!.scene.position.set(p.x,y,p.z);hero!.scene.rotation.y=p.a;
   hero!.update({x:p.x,y,z:p.z,heading:p.a,zone:'massif-prepare',dt:0,speed:0,reduced:true,armed:false,elapsed:w.t,equippedCape:true});
   if(hero!.capeVisible){gearReady=true;return true;}await new Promise<void>(r=>setTimeout(r,40));
  }
  if(ticket===gearTicket)gearFailed=true;return false;
 }
 const waterMatrix=new T.Matrix4(),waterSpans=Array.from({length:skiffWaterCount},()=>new T.Vector2());
 let nativeSlices:ReturnType<typeof skiffSlices>|undefined;
 function waterMask(){if(!group.visible||!skiff?.group.visible)return null;nativeSlices??=skiffSlices(skiff.rooflessHull.geometry);skiff.group.updateWorldMatrix(true,false);waterMatrix.copy(skiff.group.matrixWorld).invert();skiffWaterSpans(nativeSlices,skiff.group.matrixWorld,waterSpans);return {matrix:waterMatrix,spans:waterSpans,center:new T.Vector2(skiff.group.position.x,skiff.group.position.z)};}
 function sync(s:ExpeditionSession|null,dt=0,reduced=false,draft:MassifDraft|null=null){
  group.visible=false;if(dead||!ready()||!s||s.cloches.world.seed!==seed||s.massif?.profile!==profile||!!s.massifChantier!==chantierRequired)return false;
  const v=presentationNativeMassif(s);if(!v)return false;actorGround=chantierRequired?v.height:(x,z)=>Math.max(site.height({x,z}),dent.height({x,z}));if(chantierRequired&&!chantier?.sync(s))return false;
  terrain.sync(v.player,35);dentTerrain.sync(v.player,35);
  for(const [i,r] of roofs.entries()){const sh=site.shelters[i]!;r.visible=v.atSea||Math.abs(v.player.x-sh.center.x)>sh.halfX||Math.abs(v.player.z-sh.center.z)>sh.halfZ;}
  const resources=s.massifCamp?.nodes,base=staticModels.get('combe')!,cr=roots.get('combe')!;cr.visible=!!resources;
  const desired=resources?[...resources.map(n=>({id:n.id,x:n.x,z:n.z,name:n.kind==='bois'?(n.left>0?'PinAlpin':'SoucheAlpine'):n.kind==='pierre'?(n.left>0?'GisementAlpin':'GisementEpuise'):n.left>0?'FibreAlpine':null})),...combeGeometry(site).decorative.map(n=>({...n,name:'PinRampant'}))]:[];
  for(const item of desired){if(!item.name){const m=combe.get(item.id);if(m)m.visible=false;continue;}const unit=base.parts.get(item.name)!;let m=combe.get(item.id);if(!m){m=mesh(unit,item.id);combe.set(item.id,m);cr.add(m);}m.geometry=unit.geometry;m.material=unit.material;m.userData.assetUnit=item.name;m.visible=true;m.position.set(item.x,site.height(item),item.z);m.rotation.y=item.id==='combe-bois-2'?.8:item.id==='combe-pin-tordu'?-.5:0;}
  const camp=nativeCampGeometry(s);if(s.massifCamp?.nodes&&!camp)return false;
  const proposed=!v.atSea&&draft?massifCampDraft(s,ready(),draft.kind,draft.p,draft.a):null;
  const ghost=proposed?.ok?proposed.geometry:undefined;
  const roof=camp?.roof??(ghost&&'feet' in ghost?ghost:undefined);roofGroup!.visible=!!roof;roofGroup!.userData.preview=!!roof&&!camp?.roof;if(roof){roofTop!.position.set(roof.x,roof.underside,roof.z);roofTop!.rotation.y=roof.a;for(const [i,p] of roof.feet.entries()){const m=roofFeet[i]!;m.position.set(p.x,p.y,p.z);m.rotation.y=roof.a;m.scale.y=roof.underside-p.y;}}
  const f=camp?.fire??(ghost&&'radius' in ghost?ghost:undefined),fr=roots.get('feu')!;fr.visible=!!f;fr.userData.preview=!!f&&!camp?.fire;if(f&&hearth&&fire){fr.position.set(f.x,f.y,f.z);const key=JSON.stringify(f);if(key!==fireKey){const src=fire.base.geometry.getAttribute('position'),p=hearth.geometry.getAttribute('position'),height=(x:number,z:number)=>site.height({x:f.x+x,z:f.z+z})-f.y;
    for(const part of islands.parts){let delta=height(part.centerXZ[0]!*islands.scale,part.centerXZ[1]!*islands.scale);if(part.kind==='stone')delta=Math.min(delta,...part.baseVertices.map(i=>height(src.getX(i)*islands.scale,src.getZ(i)*islands.scale)-src.getY(i)*islands.scale))-.005;for(const i of part.vertices){const y=part.kind==='bed'?height(src.getX(i)*islands.scale,src.getZ(i)*islands.scale):delta;p.setXYZ(i,src.getX(i),src.getY(i)+y/islands.scale,src.getZ(i));}}
    p.needsUpdate=true;hearth.geometry.computeBoundingSphere();hearth.geometry.computeVertexNormals();fireKey=key;}hearthLight!.visible=!!camp?.fire&&nativeCampFireBurns(s);flame!.visible=hearthLight!.visible;flame!.scale.y=1+.09*Math.sin(s.cloches.world.t*4.3);}
  // Actor geometry and boat parts are true validated .126 assets. This stage is not hooked to any app input.
  const w=s.cloches.world,speed=lastPlayer&&w.t>lastPlayer.t?Math.min(4.7,Math.hypot(v.player.x-lastPlayer.x,v.player.z-lastPlayer.z)/(w.t-lastPlayer.t)):0;lastPlayer={x:v.player.x,z:v.player.z,t:w.t};skiff!.group.visible=true;skiff!.group.position.x=v.boat.x;skiff!.group.position.z=v.boat.z;skiff!.group.rotation.y=v.boat.heading;animateSkiff(skiff!,w.t,v.boat.speed,0,reduced);
  const p=v.player,y=v.atSea?skiff!.group.position.y:v.height(p.x,p.z);hero!.scene.visible=true;hero!.scene.position.set(p.x,y,p.z);hero!.scene.rotation.y=p.a;
  hero!.update({x:p.x,y,z:p.z,heading:p.a,zone:'massif-'+profile,dt,speed:v.atSea?v.boat.speed:speed,reduced,armed:false,elapsed:w.t,equippedCape:!!w.atelier?.cape,seat:v.atSea?skiff!.group:undefined,oars:v.atSea?skiff!.oars:undefined,stroke:skiff!.stroke});
  // A saved cape is not silently stripped. Until its real host loader has loaded it, the full scene stays hidden.
  if(w.atelier?.cape&&!hero!.capeVisible){gearRequired=true;gearReady=false;gearFailed=true;return false;}
  group.visible=true;return true;
 }
 /** Orthographic view ray from the actual avatar towards the camera. Only intervening authored walls are veiled. */
 function veilRefugeWalls(towardCamera:T.Vector3,player:T.Vector3|null){
  if(!wallOpaque||!wallVeil)return;
  const active=!!player&&group.visible&&Number.isFinite(towardCamera.lengthSq())&&towardCamera.lengthSq()>.0001;
  if(active)wallSight.copy(towardCamera).normalize();
  for(const wall of refugeWalls){let hit=false;
   // Intersections use the original double-sided geometry material, even on the frame after a front-only veil.
   wall.material=wallOpaque;
   // Actual static wall geometry uses world-space vertices. The sphere rejects remote refuges before raycasting.
   if(active&&player&&wall.visible&&wall.geometry.boundingSphere!.center.distanceToSquared(player)<100){
    for(const height of [.8,1.4]){wallRay.ray.origin.copy(player);wallRay.ray.origin.y+=height;wallRay.ray.direction.copy(wallSight);wallHits.length=0;wallRay.intersectObject(wall,false,wallHits);if(wallHits.length){hit=true;break;}}
   }
   wall.material=hit?wallVeil:wallOpaque;
  }
 }
 return {group,request,prepareSession,sync,ready,waterMask,veilRefugeWalls,status:snapshotStatus,visibleLandmarks(){
  if(!ready()||!group.visible)return [];
  const marker=roots.get('balise')?.getObjectByName('massif-marker');
  return [...site.shelters.map(s=>({x:s.center.x,z:s.center.z})),...(marker?.visible?[{x:marker.position.x,z:marker.position.z}]:[])];
 },previewStatus(){return roofGroup?.visible&&roofGroup.userData.preview?'toit':roots.get('feu')?.visible&&roots.get('feu')?.userData.preview?'feu':'aucun';},markFrameUnavailable(){frameFault=true;group.visible=false;},dispose(){if(dead)return;dead=true;group.visible=false;for(const k of keys)status[k]='indisponible';terrain.dispose();dentTerrain.dispose();chantier?.dispose();for(const a of staticModels.values())a.dispose();ownedGeometries.forEach(x=>x.dispose());ownedMaterials.forEach(x=>x.dispose());hero?.disposeTools();if(hero)releaseStaticModel(hero.scene);boat?.dispose();fire?.dispose();group.clear();group.removeFromParent();}};
}
