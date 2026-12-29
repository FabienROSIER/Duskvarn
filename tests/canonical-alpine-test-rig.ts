/** CPU witness uses real canonical hero/canot loaders and actual mesh refs.
 * Pose hook is not a GPU draw; actual makeRenderer is tested in separate browser harness. */
import * as T from 'three';import {readFileSync} from 'node:fs';import {makeBlenderHero,type HeroFrame} from '../src/heros-blender.ts';import {makeCanot} from '../src/canot-blender.ts';import {createCanonicalLabReader,type CanonicalLabAssetKey} from '../src/canonical-lab-assets.ts';
import {presentationNativeDent} from '../src/expedition-dent.ts';import {presentationNativeMassif} from '../src/expedition-massif.ts';import {canonicalAlpineProjection,type CanonicalAlpineProjection} from '../src/canonical-alpine-host.ts';import type {ExpeditionSession} from '../src/expedition-session.ts';
const files={hero:'naufrage.glb',boat:'canot.glb',axe:'hache.glb',upgrades:'heros-lisibilite-v2.glb',pic:'pic-carrier.glb',cape:'cape-doublee.glb'} as const;
export const canonicalDataUrls=Object.fromEntries(Object.entries(files).map(([k,v])=>[k,'data:model/gltf-binary;base64,'+readFileSync(new URL('../src/assets/'+v,import.meta.url)).toString('base64')])) as Record<CanonicalLabAssetKey,string>;
export async function canonicalTestRig(overrides:Partial<Record<CanonicalLabAssetKey,string|null>>={}){
 // Match the actual game reader's deadline. Tests of timeout behavior set an explicit shorter limit independently.
 const reader=createCanonicalLabReader({urls:{...canonicalDataUrls,...overrides}}),scene=new T.Scene(),actorCarrier=new T.Group(),boatGroup=new T.Group();scene.add(actorCarrier,boatGroup);
 let height:(x:number,z:number)=>number=()=>0;
 const hero=await makeBlenderHero(canonicalDataUrls.hero,(x,z)=>height(x,z),()=>{},()=>{},reader);actorCarrier.add(hero.scene);
 let boat:Awaited<ReturnType<typeof makeCanot>>|undefined;try{boat=await makeCanot(canonicalDataUrls.boat,reader);}catch{}
 const boatMeshes={hull:new T.Mesh(),port:new T.Mesh(),starboard:new T.Mesh()};for(const k of ['hull','port','starboard'] as const){const m=boatMeshes[k];if(boat){m.geometry.dispose();(m.material as T.Material).dispose();m.geometry=boat.parts[k].geometry;m.material=boat.parts[k].material;}boatGroup.add(m);}
 let witnessCount=0;
 function draw(s:ExpeditionSession,_v:CanonicalAlpineProjection,dt:number,_group:T.Object3D):HeroFrame|null{
  const v=canonicalAlpineProjection(s);if(!v||!boat)return null;height=v.height;const p=v.player,w=s.cloches.world,y=v.height(p.x,p.z);boatGroup.position.set(v.boat.x,.1,v.boat.z);boatGroup.rotation.y=v.boat.heading;actorCarrier.position.set(p.x,v.atSea?boatGroup.position.y+.1:y+.032,p.z);actorCarrier.rotation.y=p.a;scene.updateMatrixWorld(true);
  const frame:HeroFrame={x:p.x,y,z:p.z,heading:p.a,zone:'ordinary'in v?'goulet':s.massif?.trip?'massif':'dent',dt,speed:0,reduced:true,elapsed:w.t,armed:!!w.axe,lame:w.atelier?.lame,axe2:w.atelier?.axe2,pick2:w.atelier?.pick2,jacket2:w.atelier?.jacket2,equippedPic:w.atelier?.pic,equippedCape:w.atelier?.cape,seat:v.atSea?boatGroup:undefined,oars:v.atSea?[boatMeshes.port,boatMeshes.starboard]:undefined};
  hero.update(frame);witnessCount++;return frame;
 }
 return {reader,scene,actorCarrier,boatGroup,boatMeshes,hero:()=>hero,boat:()=>boat,requestModels:()=>{},draw,witnessCount:()=>witnessCount,disposeDisplay:()=>{},dispose(){hero.disposeTools();reader.dispose(hero.scene);boat?.dispose();scene.clear();}};
}
