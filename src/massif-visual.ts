/** Independent LAB101 Massif scene. Read-only native poses; host owns camera, input, ocean and save. */
import * as T from 'three';
import {GLTFLoader} from 'three/addons/loaders/GLTFLoader.js';
import {makeMassifRider,fallbackMassifActor} from './massif-rider.ts';
import {makeAlpineTerrainLayer,makeAlpineLandmarks,extendMassifSea,massifShoreSamples,massifShoreBytes,type AlpineSite} from './massif-visual-terrain.ts';
import {presentationMassif,type MassifSession} from './massif.ts';
import type {MassifSite} from './massif-terrain.ts';
import type {dentIsland} from './dent-terrain.ts';
import {makeSkiff,animateSkiff} from './skiff-visual.ts';
import {makeCanot} from './canot-blender.ts';
import {skiffSlices,skiffWaterSpans,skiffWaterCount} from './skiff-waterline.ts';
import {makeBlenderHero} from './heros-blender.ts';
import {releaseStaticModel} from './detruire-maillage.ts';
export {extendMassifSea,massifShoreSamples,massifShoreBytes};
export type MassifVisualOptions={sledUrl?:string|null;heroUrl?:string|null;boatUrl?:string|null;capeUrl?:string|null;
 /** Host can retain its established walking/rowing/canot actor; only independent terrain and real sled rendered. */
 externalActors?:boolean;refugeUrl?:string|null;markerUrl?:string|null};
export type MassifVisualFrameOptions={elapsed?:number;dt?:number;reduced?:boolean;reach?:number};
const DEFAULTS={
 sledUrl:new URL('./assets/traineau-alpin.glb',import.meta.url).href,
 heroUrl:new URL('./assets/naufrage.glb',import.meta.url).href,
 boatUrl:new URL('./assets/canot.glb',import.meta.url).href,
 capeUrl:new URL('./assets/cape-doublee.glb',import.meta.url).href,
};
const asUrl=(a:string|null|undefined,b:string)=>a===undefined?b:a;
const v=(x:number,y:number,z:number)=>new T.Vector3(x,y,z);
const close=(a:number,b:number,e=.002)=>Math.abs(a-b)<e;
/** Orthogonal support basis fitted to the real four-contact slope. Raise exactly enough
 * that none of the rendered runner supports/flat rail samples penetrate native ground.
 * Heading projection is unchanged, and the engine's collision pose is never altered. */
export function massifSledSupport(site:MassifSite,p:{x:number;z:number;a:number}){
 const c=Math.cos(p.a),s=Math.sin(p.a),h=(x:number,z:number)=>site.height({x:p.x+x*c+z*s,z:p.z-x*s+z*c});
 const forwardSlope=(h(-.32,.45)+h(.32,.45)-h(-.32,-.45)-h(.32,-.45))/1.8;
 const crossSlope=(h(.32,-.45)+h(.32,.45)-h(-.32,-.45)-h(-.32,.45))/1.28;
 const forward=v(s,forwardSlope,c).normalize(),right0=v(c,crossSlope,-s),up=forward.clone().cross(right0).normalize(),right=up.clone().cross(forward).normalize();
 const q=new T.Quaternion().setFromRotationMatrix(new T.Matrix4().makeBasis(right,up,forward));
 let y=-Infinity;
 for(const x of [-.32,.32])for(const z of [-.45,-.28,0,.28,.40,.45]){
  const local=v(x,0,z).applyQuaternion(q);y=Math.max(y,site.height({x:p.x+local.x,z:p.z+local.z})-local.y);
 }
 return {position:v(p.x,y+.006,p.z),quaternion:q};
}
function fallbackSled(){
 const scene=new T.Group();scene.name='massif-sled-secours';
 const wood=new T.MeshStandardMaterial({color:0x805237,roughness:.96}),deck=new T.MeshStandardMaterial({color:0xbc8951,roughness:.94});
 const proue=new T.MeshStandardMaterial({color:0xc46c37,roughness:.94}),rope=new T.MeshStandardMaterial({color:0xc4ac75,roughness:1});
 function beam(a:T.Vector3,b:T.Vector3,r:number,m:T.Material){const o=new T.Mesh(new T.CylinderGeometry(r,r,a.distanceTo(b),6,1),m);o.position.copy(a).lerp(b,.5);o.quaternion.setFromUnitVectors(v(0,1,0),b.clone().sub(a).normalize());scene.add(o);}
 function box(w:number,h:number,l:number,x:number,y:number,z:number,m:T.Material){const o=new T.Mesh(new T.BoxGeometry(w,h,l),m);o.position.set(x,y,z);scene.add(o);}
 for(const x of [-.32,.32]){
  beam(v(x,.035,-.49),v(x,.035,.40),.033,wood);beam(v(x,.035,.40),v(x,.17,.51),.031,proue);
  for(const z of [-.24,.21])beam(v(x,.06,z),v(x*.92,.29,z),.044,wood);
 }
 for(const z of [-.24,.21])beam(v(-.35,.265,z),v(.35,.265,z),.036,wood);
 for(const x of [-.184,0,.184])box(.171,.052,.69,x,.326,-.077,deck);
 box(.57,.055,.083,0,.329,.290,proue);
 beam(v(-.32,.17,.49),v(0,.255,.45),.012,rope);beam(v(0,.255,.45),v(.32,.17,.49),.012,rope);
 return scene;
}
function validSled(scene:T.Object3D){
 if(scene.children.length!==1)return false;
 const m=scene.getObjectByName('Traineau');if(!(m instanceof T.Mesh)||Array.isArray(m.material)||!(m.material instanceof T.MeshStandardMaterial)||!m.material.map)return false;
 scene.updateWorldMatrix(true,true);const id=new T.Matrix4().elements;
 if(m.matrixWorld.elements.some((x,i)=>!close(x,id[i]!,1e-6)))return false;
 const g=m.geometry,p=g.getAttribute('position');if(!p||p.count!==3358||g.index?.count!==1798*3)return false;
 g.computeBoundingBox();const {min,max}=g.boundingBox!;
 return close(min.x,-.3601657)&&close(max.x,.3601657)&&close(min.y,0)&&close(max.y,.3565)&&close(min.z,-.5310785)&&close(max.z,.5453339);
}
export function makeMassifStage(site:MassifSite,dent:ReturnType<typeof dentIsland>,options:MassifVisualOptions={}){
 const group=new T.Group();group.name='massif-stage';group.visible=false;
 const terrain=makeAlpineTerrainLayer(site,'massif'),dterrain=makeAlpineTerrainLayer(dent,'dent'),landmarks=makeAlpineLandmarks(site,'massif',options),dlandmarks=makeAlpineLandmarks(dent,'dent',options);
 group.add(terrain.group,dterrain.group,landmarks.group,dlandmarks.group);
 const skiff=makeSkiff(),boat=skiff.group;boat.name='massif-boat';boat.visible=false;group.add(boat);
 const originalBoatGeometries=[skiff.rooflessHull.geometry,...skiff.oars.map(o=>o.geometry)];
 const walker=new T.Group(),rower=new T.Group(),sled=new T.Group(),carryMount=new T.Group(),carriedSled=new T.Group(),sledBody=new T.Group();
 walker.name='massif-walker';rower.name='massif-rower';sled.name='massif-sled';carriedSled.name='massif-carried-sled';sledBody.name='massif-sled-model';
 walker.visible=rower.visible=sled.visible=carriedSled.visible=carryMount.visible=false;carryMount.name='massif-carry-mount';group.add(walker,rower,sled,carryMount);sled.add(sledBody);
 const walkFallback=fallbackMassifActor('walk'),rowFallback=fallbackMassifActor('row');walker.add(walkFallback);rower.add(rowFallback);carryMount.add(carriedSled);
 carriedSled.position.set(0,.92,-.42);carriedSled.rotation.x=-Math.PI/2;
 const sledFallback=fallbackSled();let sledLoaded:T.Object3D|null=null;
 sledBody.add(sledFallback.clone(true));carriedSled.add(sledFallback.clone(true));
 const riderView=makeMassifRider(asUrl(options.heroUrl,DEFAULTS.heroUrl),asUrl(options.capeUrl,DEFAULTS.capeUrl)),rider=riderView.group;sled.add(rider);rider.visible=false;
 let regular:Awaited<ReturnType<typeof makeBlenderHero>>|null=null,canot:Awaited<ReturnType<typeof makeCanot>>|null=null,dead=false;
 let last:MassifSession|null=null,lastOptions:MassifVisualFrameOptions={},lastPlayer:{x:number;z:number;elapsed:number}|null=null;
 const focus=v(0,0,0),spans=Array.from({length:skiffWaterCount},()=>new T.Vector2()),local=new T.Matrix4();
 let hullGeometry=skiff.rooflessHull.geometry,slices=skiffSlices(hullGeometry);
 function status(){return {sled:sledLoaded?'blender' as const:'secours' as const,rider:riderView.status(),boat:canot?'blender' as const:'secours' as const,hero:regular?'blender' as const:'secours' as const,cape:riderView.capeVisible,landmarks:landmarks.status(),dentLandmarks:dlandmarks.status()};}
 function clear(){terrain.clear();dterrain.clear();group.visible=false;boat.visible=walker.visible=rower.visible=sled.visible=rider.visible=carriedSled.visible=carryMount.visible=false;landmarks.group.visible=dlandmarks.group.visible=false;lastPlayer=null;}
 function sync(s:MassifSession|null,opts:MassifVisualFrameOptions={}){
  if(dead)return;last=s;lastOptions=opts;const d=s&&presentationMassif(s);if(!s||!d){clear();return;}
  // A stage is tied to one saved seed/profile. Caller must reconstruct if that identity changes.
  if(d.site.profile!==site.profile||!close(d.site.center.x,site.center.x,.0001)||!close(d.site.center.z,site.center.z,.0001)){clear();return;}
  group.visible=true;landmarks.group.visible=dlandmarks.group.visible=true;
  const elapsed=Number.isFinite(opts.elapsed)?opts.elapsed!:s.core.world.t,reduced=!!opts.reduced,reach=opts.reach??36;
  terrain.sync(d.player,reach);dterrain.sync(d.player,reach);landmarks.sync(d.player,!d.atSea&&d.exposure.covered);dlandmarks.sync(d.player,false);
  const external=!!options.externalActors,walking=d.mode==='walking',rowing=d.mode==='sailing',riding=d.mode==='riding';
  boat.visible=!external;walker.visible=!external&&walking;rower.visible=!external&&rowing;sled.visible=rider.visible=riding;
  carriedSled.visible=carryMount.visible=walking&&s.sled?.mode==='carried';
  boat.position.x=d.boat.x;boat.position.z=d.boat.z;boat.rotation.y=d.boat.heading;
  if(!external)animateSkiff(skiff,elapsed,d.boat.speed,0,reduced);
  if(hullGeometry!==skiff.rooflessHull.geometry){hullGeometry=skiff.rooflessHull.geometry;slices=skiffSlices(hullGeometry);}
  const h=d.site.height(d.player);
  walker.position.set(d.player.x,h+.032,d.player.z);walker.rotation.y=d.player.a;carryMount.position.copy(walker.position);carryMount.rotation.y=d.player.a;
  rower.position.set(d.boat.x,boat.position.y+.10,d.boat.z);rower.rotation.y=d.boat.heading;
  if(riding){const pose=massifSledSupport(d.site,d.player);sled.position.copy(pose.position);sled.quaternion.copy(pose.quaternion);riderView.setCape(!!s.core.world.atelier?.cape);}
  focus.set(d.player.x,riding?sled.position.y+.64:d.atSea?.55:h+.39,d.player.z);
  const rawDt=opts.dt??(lastPlayer?elapsed-lastPlayer.elapsed:0),dt=Number.isFinite(rawDt)?T.MathUtils.clamp(rawDt,0,.1):0;
  let speed=0;if(walking&&lastPlayer&&dt>.001){const dist=Math.hypot(d.player.x-lastPlayer.x,d.player.z-lastPlayer.z);if(dist<1.6)speed=Math.min(4.7,dist/dt);}
  lastPlayer={x:d.player.x,z:d.player.z,elapsed};
  if(regular&&!external){
   const parent=rowing?rower:walker;if(regular.scene.parent!==parent)parent.add(regular.scene);
   walkFallback.visible=rowFallback.visible=false;regular.scene.visible=!riding;
   group.updateWorldMatrix(true,true);
   regular.update({x:d.player.x,y:d.atSea?rower.position.y:walker.position.y,z:d.player.z,heading:d.player.a,zone:'massif-'+site.profile,
    dt,speed:rowing?d.boat.speed:speed,reduced,armed:false,elapsed,equippedCape:!!s.core.world.atelier?.cape,
    seat:rowing?boat:undefined,oars:rowing?skiff.oars:undefined,stroke:rowing?skiff.stroke:0});
  }else if(!external){walkFallback.visible=true;rowFallback.visible=true;}
 }
 const sledUrl=asUrl(options.sledUrl,DEFAULTS.sledUrl),heroUrl=asUrl(options.heroUrl,DEFAULTS.heroUrl),boatUrl=asUrl(options.boatUrl,DEFAULTS.boatUrl);
 async function loadSled(){
  if(!sledUrl)return;let scene:T.Object3D|undefined;
  try{scene=(await new GLTFLoader().loadAsync(sledUrl)).scene;if(dead||!validSled(scene)){releaseStaticModel(scene);return;}
   sledLoaded=scene;sledBody.clear();carriedSled.clear();sledBody.add(scene.clone(true));carriedSled.add(scene.clone(true));sync(last,lastOptions);
  }catch{if(scene&&scene!==sledLoaded)releaseStaticModel(scene);}
 }
 async function loadBoat(){
  if(!boatUrl||options.externalActors)return;
  try{const asset=await makeCanot(boatUrl);if(dead){asset.dispose();return;}canot=asset;
   const {hull,port,starboard}=asset.parts;skiff.rooflessHull.geometry=hull.geometry;skiff.rooflessHull.material=hull.material;
   skiff.oars[0]!.geometry=port.geometry;skiff.oars[0]!.material=port.material;skiff.oars[1]!.geometry=starboard.geometry;skiff.oars[1]!.material=starboard.material;sync(last,lastOptions);
  }catch{/* fallback is already visible and at real boat pose */}
 }
 async function loadRegular(){
  // Same URL was checked on the actual rider rig first; malformed assets never enter the old hero loader.
  await riderView.ready;if(dead||options.externalActors||!heroUrl||riderView.status()!=='blender')return;
  try{const a=await makeBlenderHero(heroUrl,(x,z)=>site.height({x,z}),new T.Group());if(dead){a.disposeTools();releaseStaticModel(a.scene);return;}
   regular=a;walker.add(a.scene);sync(last,lastOptions);
  }catch{/* regular hero fallback remains */}
 }
 const ready=Promise.all([riderView.ready,loadSled(),loadBoat(),loadRegular(),landmarks.ready,dlandmarks.ready]).then(()=>{});
 function waterMask(){
  if(!group.visible||!boat.visible)return null;
  boat.updateWorldMatrix(true,false);local.copy(boat.matrixWorld).invert();skiffWaterSpans(slices,boat.matrixWorld,spans);
  return {matrix:local,spans,center:new T.Vector2(boat.position.x,boat.position.z)};
 }
 function dispose(){if(dead)return;dead=true;clear();
  terrain.dispose();dterrain.dispose();landmarks.dispose();dlandmarks.dispose();riderView.dispose();
  if(regular){regular.disposeTools();releaseStaticModel(regular.scene);regular.scene.removeFromParent();}
  releaseStaticModel(walkFallback);releaseStaticModel(rowFallback);
  releaseStaticModel(sledFallback);if(sledLoaded)releaseStaticModel(sledLoaded);
  // makeSkiff uses a process-shared clay material; only our own original geometries are released.
  for(const g of originalBoatGeometries)g.dispose();canot?.dispose();
  group.removeFromParent();group.clear();last=null;
 }
 return {group,boat,walker,rower,sled,rider,carriedSled,ready,status,sync,waterMask,
  cameraTarget:()=>focus.clone(),stats:()=>({tiles:terrain.count()+dterrain.count()}),dispose};
}
