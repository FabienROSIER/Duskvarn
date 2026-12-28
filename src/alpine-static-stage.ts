/** Read-only snapshot admission for historical alpine Blender geometry. No scene renderer,
 * player, boat, game owner installation, payment, storage, RAF, or route activation. */
import * as T from 'three';
import {dentIsland} from './dent-terrain.ts';
import {massifIsland,type MassifSite} from './massif-terrain.ts';
import {presentationNativeDent} from './expedition-dent.ts';
import {presentationNativeAlpineOrdinary,presentationNativeAlpineBorrowable} from './alpine-ordinary-projection.ts';
import {presentationNativeMassif} from './expedition-massif.ts';
import {nativeCampGeometry,combeGeometry,nativeChantierGeometry} from './expedition-massif-camp.ts';
import {makeAlpineTerrainLayer,type AlpineTerrainTileStats} from './massif-native-terrain.ts';
import {massifMaterialCurrent,massifSurfaceMeshCurrent} from './massif-surface-material.ts';
import {presentedStageCurrent,type CanonicalAlpineClaim} from './canonical-alpine-host.ts';
import {saveExpedition} from './expedition-save.ts';
import {readIssuedIdentifiedMassifOffstageRaw,type IdentifiedMassifTransferStaticBinding} from './adventure-massif-preparation.ts';
import {readIssuedIdentifiedDentOffstageRaw,type IdentifiedDentTransferBinding} from './adventure-dent-preparation.ts';
import {identityOf,saveIdentifiedExpedition} from './adventure-codec.ts';
import type {ExpeditionCodecProvider} from './expedition-j6-codec.ts';
import type {ExpeditionSession} from './expedition-session.ts';
import {createAlpineAssetSlot,isAuthenticAlpineAsset,type AlpineAssetKey,type AlpineUnit,type AuthenticatedAlpineAsset} from './alpine-assets.ts';
import manifest from './alpine-assets.contract.json' with {type:'json'};
import islands from './assets/foyer-islands.json' with {type:'json'};
type Site=ReturnType<typeof dentIsland>;
const RINGS=40,SEG=80;
/** Native relief only. Rock pigment lies on the same height vertices:
 * no raised procedural boulder or opaque proxy outside exact terrain.
 */
function relief(site:Site){
 const xyz:number[]=[],rgb:number[]=[],idx:number[]=[];
 const c=new T.Color(),snow=new T.Color(0xdde8e6),cliff=new T.Color(0x596e76),coast=new T.Color(0x84928a);
 const vertex=(x:number,z:number)=>{
  const y=site.height({x,z}),slope=Math.hypot(site.height({x:x+.18,z})-site.height({x:x-.18,z}),site.height({x,z:z+.18})-site.height({x,z:z-.18}))/.36;
  const rock=site.rocks.some(r=>Math.hypot(x-site.center.x-r.x,z-site.center.z-r.z)<=r.r);
  c.copy(coast).lerp(cliff,T.MathUtils.clamp(slope*.8+(rock?.48:0),0,.92)).lerp(snow,T.MathUtils.clamp((y-site.snowline+.2)*1.3,0,1)*(1-T.MathUtils.clamp(slope*.32+(rock?.45:0),0,.9)));
  c.multiplyScalar(.94+.06*Math.cos(x*2.3+z*1.1));
  xyz.push(x,y,z);rgb.push(c.r,c.g,c.b);
 };
 vertex(site.center.x,site.center.z);
 for(let r=1;r<=RINGS;r++)for(let i=0;i<SEG;i++){const a=i/SEG*Math.PI*2,k=r/RINGS;vertex(site.center.x+site.rx*k*Math.cos(a),site.center.z+site.rz*k*Math.sin(a));}
 for(let i=0;i<SEG;i++)idx.push(0,1+(i+1)%SEG,1+i);
 for(let r=1;r<RINGS;r++)for(let i=0;i<SEG;i++){const a=1+(r-1)*SEG+i,b=1+(r-1)*SEG+(i+1)%SEG,c=a+SEG,d=b+SEG;idx.push(a,b,c,b,d,c);}
 const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(xyz,3));g.setAttribute('color',new T.Float32BufferAttribute(rgb,3));g.setIndex(idx);g.computeVertexNormals();g.computeBoundingSphere();
 const mesh=new T.Mesh(g,new T.MeshStandardMaterial({vertexColors:true,roughness:.98}));mesh.name='dent-relief-native';mesh.receiveShadow=true;return mesh;
}
function dentMarkerPoint(site:Site){
 const p={x:site.dock.land.x-3,z:site.dock.land.z+1.64},points=[p,...[-.27,.27].flatMap(x=>[-.27,.27].map(z=>({x:p.x+x,z:p.z+z})))];
 if(!points.every(site.standable))return null;
 const y=points.map(site.height);if(Math.max(...y)-Math.min(...y)>.4)return null;
 return {...p,y:Math.min(...y)};
}
function markerPoint(site:MassifSite){const dock=site.dock,toward=(dock.berth.z-dock.land.z)*.2;
 for(const dx of [-3,3,-2.5,2.5,-4,4])for(const dz of [toward,.8,0,-.8]){const p={x:dock.land.x+dx,z:dock.land.z+dz},points=[p,...[-.27,.27].flatMap(x=>[-.27,.27].map(z=>({x:p.x+x,z:p.z+z})))];if(!points.every(site.standable))continue;const ys=points.map(site.height);if(Math.max(...ys)-Math.min(...ys)<=.4)return {...p,y:Math.min(...ys)};}return null;}
type Subject={owner:object;epoch:object;session:ExpeditionSession};
type Context=Subject&{zone:'dent'|'massif'|'goulet';seed:number;profile:string|null;keys:AlpineAssetKey[];pose:string;parentPath:T.Object3D[];parentMatrix:number[]};
type Snapshot=Context&{raw:string};
type Projection=NonNullable<ReturnType<typeof presentationNativeMassif>|ReturnType<typeof presentationNativeDent>|ReturnType<typeof presentationNativeAlpineBorrowable>>;
type Slot=ReturnType<typeof createAlpineAssetSlot>;
type Rendered={group:T.Group;release():void;sync(session:ExpeditionSession,v:Projection):boolean;massifTerrainStats():readonly AlpineTerrainTileStats[]|null};
type TerrainReceipt=Readonly<object>;
type TerrainStats=Readonly<{zone:'massif';seed:number;profile:string;revision:number;tiles:readonly AlpineTerrainTileStats[]}>;
export type AlpineLiveLease=Readonly<{current(deep?:boolean):boolean;sync():boolean;frameToken():object|null;terrainReceipt(claim:CanonicalAlpineClaim):TerrainReceipt|null;terrainStats(receipt:TerrainReceipt):TerrainStats|null;dispose():void}>;
type Receipt=Readonly<{zone:'dent'|'massif'|'goulet';seed:number}>;
const sameNumbers=(a:ArrayLike<number>,b:ArrayLike<number>)=>a.length===b.length&&Array.prototype.every.call(a,(v:number,i:number)=>v===b[i]);
const sameObjects=<K>(a:K[],b:K[])=>a.length===b.length&&a.every((v,i)=>v===b[i]);
const lineage=(p:T.Object3D)=>{const a:T.Object3D[]=[];for(let n:T.Object3D|null=p;n;n=n.parent)a.push(n);return a;};
const from=(p:{x:number;y:number;z:number})=>new T.Vector3(p.x,p.y,p.z);
function build(s:Snapshot,assets:Map<AlpineAssetKey,AuthenticatedAlpineAsset>):Rendered{
 const group=new T.Group();group.name='alpine-static-stage';group.visible=false;
 const cleanups:(()=>void)[]=[],updates:((session:ExpeditionSession,v:Exclude<Projection,{ordinary:true}>)=>boolean)[]=[];
 const own=(g:T.BufferGeometry)=>{cleanups.push(()=>g.dispose());return g;};
 const attach=(parent:T.Object3D,o:T.Object3D)=>{const before=parent.children.slice(),name=o.name,pose=localPose(o);parent.add(o);if(o.name!==name||o.parent!==parent||o.children.length||!sameObjects(parent.children,[...before,o])||!sameNumbers(localPose(o),pose)||!o.visible)throw Error('Objet alpin altéré pendant son montage');};
 const root=(name:string,parent:T.Object3D=group)=>{const a=new T.Group();a.name=name;attach(parent,a);return a;};
 const unit=(k:AlpineAssetKey,n:string)=>{const u=assets.get(k)?.part(n);if(!u)throw Error('Unité alpin absente '+k+'/'+n);return u;};
 const part=(k:AlpineAssetKey,n:string,name:string,parent:T.Object3D=group,geo?:T.BufferGeometry)=>{const u=unit(k,n),m=new T.Mesh(geo??u.geometry,u.material);m.name=name;m.userData.assetUnit=n;m.castShadow=m.receiveShadow=true;const sourceGeometry=m.geometry;attach(parent,m);if(m.geometry!==sourceGeometry||m.material!==u.material||m.userData.assetUnit!==n)throw Error('Unité Blender substituée pendant son montage');return m;};
 const release=()=>{group.visible=false;group.removeFromParent();group.clear();for(const dispose of cleanups.splice(0))dispose();};
 // This neutral stage represents ordinary-world ownership only. The actual
 // native ordinary renderer draws its existing world and assets.
 if(s.zone==='goulet'){if(!presentationNativeAlpineBorrowable(s.session))throw Error('Trajet dormant invalide');group.name='alpine-ordinary-owner';return {group,release,massifTerrainStats:()=>null,sync:()=>false};}
 let massifTerrain:ReturnType<typeof makeAlpineTerrainLayer>|undefined;
 const dent=dentIsland(s.seed),v=s.zone==='massif'?presentationNativeMassif(s.session):presentationNativeDent(s.session);
 if(!v)throw Error('Aucun trajet natif');
 const visible=(m:T.Object3D,want:boolean)=>{if(m.visible===want)return false;m.visible=want;return true;};
 const terrainLayer=(site:Site|MassifSite,prefix:string)=>{const terrain=makeAlpineTerrainLayer(site,prefix);group.add(terrain.group);cleanups.push(()=>terrain.dispose());terrain.sync(v.player,35);
  const cell=(p:{x:number;z:number})=>Math.floor(p.x/2)+':'+Math.floor(p.z/2);let last=cell(v.player);
  updates.push((_,next)=>{const k=cell(next.player);if(k===last)return false;last=k;const before=terrain.group.children.slice();terrain.sync(next.player,35);return !sameObjects(before,terrain.group.children);});return terrain;};
 const wall=(k:'dent'|'refuges',n:string,name:string,parent:T.Object3D,site:Site|MassifSite,w:{x:number;z:number;hx:number;hz:number},roofY:number)=>{
  const u=unit(k,n),geo=own(u.geometry.clone()),p=geo.getAttribute('position'),b=u.geometry.boundingBox!,long=w.hx>=w.hz;
  for(let i=0;i<p.count;i++){const l=(p.getX(i)-b.min.x)/(b.max.x-b.min.x)*2-1,t=(p.getZ(i)-b.min.z)/(b.max.z-b.min.z)*2-1,x=w.x+(long?l:t)*w.hx,z=w.z+(long?t:-l)*w.hz,y=site.height({x,z});p.setXYZ(i,x,y+(roofY-y)*p.getY(i),z);}p.needsUpdate=true;geo.computeVertexNormals();geo.computeBoundingBox();geo.computeBoundingSphere();part(k,n,name,parent,geo);
 };
 try{
  if(s.zone==='dent'){const t=relief(dent),geo=own(t.geometry),mat=t.material;cleanups.push(()=>mat.dispose());attach(group,t);if(t.geometry!==geo||t.material!==mat)throw Error('Relief Dent substitué');}else{
   terrainLayer(dent,'dent');
  }
  const landmarks=root('dent-landmarks-blender'),sh=dent.shelter;
  sh.walls.forEach((w,i)=>wall('dent','DentWallUnit','dent-wall-'+i,landmarks,dent,w,sh.roofY));
  const top=part('dent','DentRoofUnit','dent-roof',landmarks);top.position.set(sh.center.x,sh.roofY,sh.center.z);top.scale.set(sh.halfX*2,1,sh.halfZ*2);top.visible=v.atSea||!(Math.abs(v.player.x-sh.center.x)<=sh.halfX&&Math.abs(v.player.z-sh.center.z)<=sh.halfZ);
  const marker=dentMarkerPoint(dent);if(!marker)throw Error('Amer Dent sans ancrage natif');const mark=part('dent','DentCoastMarker','dent-amer',landmarks);mark.position.set(marker.x,marker.y,marker.z);mark.rotation.y=dent.dock.departHeading;mark.visible=!!s.session.dent?.seen;
  updates.push((session,next)=>{const a=visible(top,next.atSea||!(Math.abs(next.player.x-sh.center.x)<=sh.halfX&&Math.abs(next.player.z-sh.center.z)<=sh.halfZ));return visible(mark,!!session.dent?.seen)||a;});
  if(s.zone==='massif'){
   const site=massifIsland(s.seed,s.session.massif!.profile);massifTerrain=terrainLayer(site,'massif');
   const land=root('massif-refuges-actual');
   for(const [i,sh] of site.shelters.entries()){sh.walls.forEach((w,j)=>wall('refuges','RefugeAlpinWallUnit','massif-refuge-'+i+'-wall-'+j,land,site,w,sh.roofY));
    const r=part('refuges','RefugeAlpinRoofUnit','massif-refuge-'+i+'-roof',land);r.position.set(sh.center.x,sh.roofY,sh.center.z);r.scale.set(sh.halfX*2,1,sh.halfZ*2);r.visible=v.atSea||Math.abs(v.player.x-sh.center.x)>sh.halfX||Math.abs(v.player.z-sh.center.z)>sh.halfZ;updates.push((_,next)=>visible(r,next.atSea||Math.abs(next.player.x-sh.center.x)>sh.halfX||Math.abs(next.player.z-sh.center.z)>sh.halfZ));}
   const point=markerPoint(site);if(!point)throw Error('Balise sans ancrage natif');const balise=part('balise','BaliseCotiere','massif-marker');balise.position.set(point.x,point.y,point.z);balise.rotation.y=site.dock.departHeading;
   let resourceRoot:T.Group|undefined,resourceKey='',roofKey='',fireKey='';const resourceMeshes=new Map<string,T.Mesh>();
   function syncCamp(session:ExpeditionSession){let changed=false;const resources=session.massifCamp?.nodes;
    if(!resources){if(resourceRoot||roofKey||fireKey)throw Error('Camp acquis disparu');return false;}
    const desired=[...resources.map(n=>({id:n.id,x:n.x,z:n.z,name:n.kind==='bois'?(n.left>0?'PinAlpin':'SoucheAlpine'):n.kind==='pierre'?(n.left>0?'GisementAlpin':'GisementEpuise'):n.left>0?'FibreAlpine':null})),...combeGeometry(site).decorative.map(n=>({...n,name:'PinRampant'}))];
    const nextKey=JSON.stringify(desired);if(nextKey!==resourceKey){
     const cr=resourceRoot??(resourceRoot=root('massif-combe-actual'));const keep=new Set(desired.filter(n=>!!n.name).map(n=>n.id));
     for(const [id,m] of resourceMeshes)if(!keep.has(id)){m.removeFromParent();resourceMeshes.delete(id);}
     for(const n of desired){if(!n.name)continue;const u=unit('combe',n.name);let m=resourceMeshes.get(n.id);if(!m){m=part('combe',n.name,n.id,cr);resourceMeshes.set(n.id,m);}else if(m.geometry!==u.geometry||m.material!==u.material){m.geometry=u.geometry;m.material=u.material;m.userData.assetUnit=n.name;}
      m.position.set(n.x,site.height(n),n.z);m.rotation.y=n.id==='combe-bois-2'?.8:n.id==='combe-pin-tordu'?-.5:0;}
     resourceKey=nextKey;changed=true;
    }
    const camp=nativeCampGeometry(session);if(!camp)throw Error('Camp natif invalide');
    const nextRoof=camp.roof?JSON.stringify(camp.roof):'',nextFire=camp.fire?JSON.stringify(camp.fire):'';
    // Native paid placements are immutable; a disappearance or move is not a
    // normal animation or resource update. Never silently remount a forged camp.
    if(roofKey&&roofKey!==nextRoof||fireKey&&fireKey!==nextFire)throw Error('Placement acquis modifié');
    if(camp.roof&&!roofKey){const r=camp.roof,rr=root('massif-roof-root'),top=root('massif-camp-top',rr);part('toit','MassifRoofCloth','massif-camp-cloth',top);part('toit','MassifRoofFrame','massif-camp-frame',top);top.position.set(r.x,r.underside,r.z);top.rotation.y=r.a;
     if(r.feet.length!==4)throw Error('Quatre appuis attendus');r.feet.forEach((p,i)=>{const m=part('toit','MassifRoofPostUnit','massif-camp-post-'+i,rr);m.position.set(p.x,p.y,p.z);m.rotation.y=r.a;m.scale.y=r.underside-p.y;});roofKey=nextRoof;changed=true;}
    if(camp.fire&&!fireKey){const f=camp.fire,fr=root('massif-fire-root'),u=unit('feu','Hearth'),src=u.geometry.getAttribute('position');if(src.count!==islands.vertexCount||islands.assetSha256!==manifest.feu.sha256)throw Error('Topologie du foyer incompatible');
     const geo=own(u.geometry.clone()),hearth=part('feu','Hearth','massif-hearth',fr,geo),p=geo.getAttribute('position'),height=(x:number,z:number)=>site.height({x:f.x+x,z:f.z+z})-f.y;hearth.scale.setScalar(islands.scale);fr.position.set(f.x,f.y,f.z);
     for(const island of islands.parts){let delta=height(island.centerXZ[0]!*islands.scale,island.centerXZ[1]!*islands.scale);if(island.kind==='stone')delta=Math.min(delta,...island.baseVertices.map(i=>height(src.getX(i)*islands.scale,src.getZ(i)*islands.scale)-src.getY(i)*islands.scale))-.005;
      for(const i of island.vertices){const y=island.kind==='bed'?height(src.getX(i)*islands.scale,src.getZ(i)*islands.scale):delta;p.setXYZ(i,src.getX(i),src.getY(i)+y/islands.scale,src.getZ(i));}}
     p.needsUpdate=true;geo.computeBoundingBox();geo.computeBoundingSphere();geo.computeVertexNormals();fireKey=nextFire;changed=true;}
    return changed;
   }
   syncCamp(s.session);updates.push(session=>syncCamp(session));
   if(s.session.massifChantier){const g=nativeChantierGeometry(s.session);if(!g||!g.full.ramp)throw Error('Chantier natif invalide');const chr=root('massif-chantier'),a=g.full.assise,r=g.full.ramp;
    [...g.full.feet,...r.feet].forEach((p,i)=>{const m=part('kit','PostUnit','chantier-post-'+i,chr);m.position.copy(from(p));m.scale.y=p.length;});
    g.full.braces.forEach((b,i)=>{const m=part('kit','BraceUnit','chantier-brace-'+i,chr),start=from(b.from);m.position.copy(start);m.quaternion.setFromUnitVectors(new T.Vector3(0,1,0),from(b.to).sub(start).normalize());m.scale.y=b.length;});
    const geo=own(unit('kit','RampUnit').geometry.clone()),pos=geo.getAttribute('position'),nor=geo.getAttribute('normal'),shear=(r.endY-r.top)/1.2;
    for(let i=0;i<pos.count;i++){pos.setY(i,pos.getY(i)+shear*pos.getZ(i));const n=new T.Vector3(nor.getX(i),nor.getY(i),nor.getZ(i)-shear*nor.getY(i)).normalize();nor.setXYZ(i,n.x,n.y,n.z);}pos.needsUpdate=nor.needsUpdate=true;geo.computeBoundingBox();geo.computeBoundingSphere();
    const ramp=part('kit','RampUnit','chantier-ramp',chr,geo);ramp.position.set(r.inner.x,r.top,r.inner.z);ramp.rotation.y=Math.atan2(r.outer.x-r.inner.x,r.outer.z-r.inner.z);
    g.retainedPlanks.forEach((p,i)=>{const m=part('panels','OldPanelUnit','chantier-old-panel-'+i,chr);m.position.set(p.x,a.top,p.z);});
    let repaired=false;const repair=(session:ExpeditionSession)=>{const phase=session.massifChantier?.phase;if(!phase||repaired&&phase!=='restaure')throw Error('Phase chantier retirée');if(phase!=='restaure'||repaired)return false;g.missingPlanks.forEach((p,i)=>{const m=part('panels','RepairPanelUnit','chantier-repair-panel-'+i,chr);m.position.set(p.x,a.top,p.z);});repaired=true;return true;};repair(s.session);updates.push(session=>repair(session));
    const anchor=root('chantier-bench',chr);anchor.position.set(g.bench.x,a.top,g.bench.z);anchor.rotation.y=g.bench.a;
    const bench=part('bench','Workbench','chantier-bench-mesh',anchor),box=bench.geometry.boundingBox!,size=box.getSize(new T.Vector3()),center=box.getCenter(new T.Vector3());bench.scale.set(2.03/size.x,1,.83/size.z);bench.position.set(-center.x*bench.scale.x,-box.min.y,-center.z*bench.scale.z);
   }
  }
  return {group,release,massifTerrainStats:()=>massifTerrain?.inventory()??null,sync(session,v){if('ordinary'in v)throw Error('Trajet incompatible');let changed=false;for(const update of updates)if(update(session,v))changed=true;return changed;}};
 }catch(e){release();throw e;}
}
function context(parent:T.Object3D,current:()=>Subject|null):{identity:Context;projection:Projection}|null{try{
 const o=current();if(!o||!o.owner||!o.epoch)return null;const s=o.session,m=presentationNativeMassif(s),d=m?null:presentationNativeDent(s),ordinary=!m&&!d?presentationNativeAlpineBorrowable(s):null,v=m??d??ordinary;if(!v)return null;
 const keys:AlpineAssetKey[]=ordinary?[]:m?['dent','refuges','balise']:['dent'];if(m&&s.massifCamp)keys.push('combe','toit','feu');if(m&&s.massifChantier)keys.push('panels','kit','bench');
 parent.updateWorldMatrix(true,false);const parentMatrix=parent.matrixWorld.toArray(),height=v.height(v.player.x,v.player.z);
 if(![v.player.x,v.player.z,v.player.a,v.boat.x,v.boat.z,v.boat.heading,v.boat.speed,height,s.cloches.world.t].every(Number.isFinite)||!('ordinary'in v)&&!v.atSea&&!v.site.standable(v.player)||!sameNumbers(parentMatrix,new T.Matrix4().elements))return null;
 const pose=JSON.stringify([v.player,v.boat,v.atSea,height]);
 return {identity:{...o,zone:ordinary?'goulet':m?'massif':'dent',seed:s.cloches.world.seed,profile:s.massif?.profile??null,keys,pose,parentPath:lineage(parent),parentMatrix},projection:v};
 }catch{return null;}}
function capture(parent:T.Object3D,current:()=>Subject|null,serialize:(s:ExpeditionSession)=>string):Snapshot|null{try{const c=context(parent,current);return c?{...c.identity,raw:serialize(c.identity.session)}:null;}catch{return null;}}
const sameOwner=(a:Context,b:Context)=>a.owner===b.owner&&a.epoch===b.epoch&&a.session===b.session&&a.zone===b.zone&&a.seed===b.seed&&a.profile===b.profile&&sameObjects(a.keys,b.keys);
const sameParent=(a:Context,b:Context)=>sameObjects(a.parentPath,b.parentPath)&&sameNumbers(a.parentMatrix,b.parentMatrix);
const exact=(a:Snapshot,b:Snapshot)=>sameOwner(a,b)&&a.raw===b.raw&&a.pose===b.pose&&sameParent(a,b);
function stamp(c:Context,rev:number){const s=c.session,w=s.cloches.world;return JSON.stringify([rev,c.pose,w.t,w.player,w.bag,w.axe,w.atelier,s.dent,s.massif,s.massifCamp,s.massifChantier,s.moulin,s.cloches.seen,s.cloches.arpentage,s.cloches.ferrage]);}
const structuralKey=(c:Context)=>JSON.stringify([c.session.dent?.seen,c.session.massif?.seen,c.session.massifCamp,c.session.massifChantier]);
function visualKey(c:Context,v:Projection){
 if('ordinary'in v)return JSON.stringify(['ordinary',c.session.cloches.world.region]);
 const s=c.session,p=v.player,inside=(sh:{center:{x:number;z:number};halfX:number;halfZ:number})=>!v.atSea&&Math.abs(p.x-sh.center.x)<=sh.halfX&&Math.abs(p.z-sh.center.z)<=sh.halfZ;
 const dent='dent'in v?v.dent:v.site;
 return JSON.stringify([inside(dent.shelter),s.dent?.seen,c.zone==='massif'?[Math.floor(p.x/2),Math.floor(p.z/2),v.site.shelters.map(inside),s.massifCamp?.nodes?.map(n=>[n.id,n.kind,n.left>0,n.x,n.z]),s.massifCamp?.roof,s.massifCamp?.fire,s.massifChantier?.phase]:null]);
}
const localPose=(o:T.Object3D)=>[...o.position.toArray(),...o.quaternion.toArray(),...o.scale.toArray(),...o.matrix.toArray()];
function stageMaterialSignature(m:T.Material){return m instanceof T.MeshStandardMaterial?JSON.stringify([m.color.toArray(),m.emissive.toArray(),m.roughness,m.metalness,m.opacity,m.transparent,m.side,m.vertexColors,m.depthWrite,m.depthTest,m.visible]):JSON.stringify([m.opacity,m.transparent,m.side,m.visible]);}
function shapeSignature(g:T.BufferGeometry){return JSON.stringify([Object.keys(g.attributes).sort(),g.groups,g.drawRange]);}
const attrVersion=(a:T.BufferAttribute|T.InterleavedBufferAttribute)=>a instanceof T.InterleavedBufferAttribute?a.data.version:a.version;
// Exactly the same numeric equality as sameNumbers on dense vertex arrays.
// Keep every length/value check; never reuse evidence across a callback.
function sameIndexedVertexNumbers(a:ArrayLike<number>,b:ArrayLike<number>){if(a.length!==b.length)return false;for(let i=0;i<a.length;i++)if(a[i]!==b[i])return false;return true;}
function recordScene(root:T.Group,indexed=false){
 const records:{o:T.Object3D;parent:T.Object3D|null;children:T.Object3D[];pose:number[];visible:boolean;name:string;unit:unknown;flags:boolean[];layers:number;geometry?:T.BufferGeometry;material?:T.Material|T.Material[];attrs?:[string,T.BufferAttribute|T.InterleavedBufferAttribute,number[],number][]}[]=[];
 root.traverse(o=>{o.updateMatrix();const r:typeof records[number]={o,parent:o.parent,children:o.children.slice(),pose:localPose(o),visible:o.visible,name:o.name,unit:o.userData.assetUnit,flags:[o.matrixAutoUpdate,o.matrixWorldAutoUpdate,o.castShadow,o.receiveShadow,o.frustumCulled],layers:o.layers.mask};if(o instanceof T.Mesh){r.geometry=o.geometry;r.material=o.material;}records.push(r);});
 // Vertex data of the same shared geometry is captured only once.
 const geometries=new Map<T.BufferGeometry,{attrs:[string,T.BufferAttribute|T.InterleavedBufferAttribute,number[],number][];shape:string}>(),materials=new Map<T.Material,string>();
 for(const r of records){for(const m of Array.isArray(r.material)?r.material:r.material?[r.material]:[])if(!materials.has(m))materials.set(m,stageMaterialSignature(m));const g=r.geometry;if(!g||geometries.has(g))continue;const attrs=Object.entries(g.attributes).map(([name,a])=>[name,a,Array.from(a.array),attrVersion(a)] as [string,T.BufferAttribute|T.InterleavedBufferAttribute,number[],number]);if(g.index)attrs.push(['$index',g.index,Array.from(g.index.array),attrVersion(g.index)]);geometries.set(g,{attrs,shape:shapeSignature(g)});}
 return (parent:T.Object3D,shown:boolean,deep=true)=>{
  if(root.parent!==(shown?parent:null)||root.visible!==shown)return false;
  for(const r of records){const o=r.o;if(!sameObjects([o.matrixAutoUpdate,o.matrixWorldAutoUpdate,o.castShadow,o.receiveShadow,o.frustumCulled],r.flags)||o.layers.mask!==r.layers)return false;o.updateMatrix();if(o!==root&&(o.parent!==r.parent||o.visible!==r.visible)||o.name!==r.name||o.userData.assetUnit!==r.unit||!sameObjects(o.children,r.children)||!sameNumbers(localPose(o),r.pose))return false;
   if(r.geometry&&(!(o instanceof T.Mesh)||o.geometry!==r.geometry||o.material!==r.material||!massifSurfaceMeshCurrent(o)))return false;}
  for(const [g,{attrs,shape}] of geometries)if(shapeSignature(g)!==shape||attrs.some(([name,a,values,ver])=>(name==='$index'?g.index:g.getAttribute(name))!==a||attrVersion(a)!==ver||a.array.length!==values.length||deep&&!(indexed&&ArrayBuffer.isView(a.array)?sameIndexedVertexNumbers(a.array,values):sameNumbers(a.array,values))))return false;
  for(const [m,sig] of materials)if(stageMaterialSignature(m)!==sig||!massifMaterialCurrent(m,deep))return false;
  return true;
 };
}
type Admission={receipt:Receipt;snapshot:Snapshot;assets:Map<AlpineAssetKey,AuthenticatedAlpineAsset>;generations:Map<AlpineAssetKey,object>;check:ReturnType<typeof recordScene>};
type Live={admission:Admission;revision:()=>number;lastRevision:number;lastTime:number;stamp:string;visualKey:string;structure:string;frame:object;deepFrame:boolean;check:ReturnType<typeof recordScene>};
type StageOptions={urls?:Partial<Record<AlpineAssetKey,string|null>>;timeout?:number};
const identifiedStaticChecks=new WeakMap<object,(receipt:unknown)=>boolean>();
const identifiedMassifStaticChecks=new WeakMap<object,(receipt:unknown)=>boolean>();
export function identifiedMassifStaticReceiptCurrent(stage:unknown,receipt:unknown){try{return !!stage&&typeof stage==='object'&&identifiedMassifStaticChecks.get(stage)?.(receipt)===true;}catch{return false;}}
/** Internal offstage geometry/receipt evidence, no source callback/codec and no
 * admission authority. Only the exact identified stage and receipt qualify. */
export function identifiedDentStaticReceiptCurrent(stage:unknown,receipt:unknown){try{return !!stage&&typeof stage==='object'&&identifiedStaticChecks.get(stage)?.(receipt)===true;}catch{return false;}}
const identifiedLiveChecks=new WeakMap<object,(stage:unknown,frame:object,deep:boolean)=>'movement'|'deep'|null>();
/** Exact issued native live geometry/frame evidence, without source or codec
 * callbacks. Never grants authority to a target by itself. */
export function identifiedDentLiveFrameCurrent(stage:unknown,lease:AlpineLiveLease,frame:object){try{return !!identifiedLiveChecks.get(lease)?.(stage,frame,true);}catch{return false;}}
/** Actual shallow movement frame only; deep marks a real native stage visual/
 * structural transition. The mounted owner must use deep before publishing it. */
export function identifiedDentLiveMovementFrameCurrent(stage:unknown,lease:AlpineLiveLease,frame:object){try{return identifiedLiveChecks.get(lease)?.(stage,frame,false)??null;}catch{return null;}}
export function createExpeditionStaticStage(parent:T.Object3D,current:()=>Subject|null,options:StageOptions={}){return createStaticStage(parent,current,saveExpedition,options);}
/** Explicit identified Dent serializer; no fallback to historical codecs. A
 * static stage/receipt is still not a persistence or actual game owner. */
export function createIdentifiedDentStaticStage(parent:T.Object3D,current:()=>Subject|null,codec:ExpeditionCodecProvider,options:StageOptions={},binding?:IdentifiedDentTransferBinding){
 return createStaticStage(parent,current,s=>{if(identityOf(s)?.stage!=='dent')throw Error('Étape Dent identifiée requise.');return saveIdentifiedExpedition(s,codec);},options,true,binding);
}
/** Separate exact opt-in stage, without historical fallback or mount authority. */
export function createIdentifiedMassifStaticStage(parent:T.Object3D,current:()=>Subject|null,codec:ExpeditionCodecProvider,options:StageOptions={},binding?:IdentifiedMassifTransferStaticBinding){
 return createStaticStage(parent,current,s=>{if(identityOf(s)?.stage!=='massif')throw Error('Étape Massif identifiée requise.');return saveIdentifiedExpedition(s,codec);},options,true,binding,true);
}
function createStaticStage(parent:T.Object3D,current:()=>Subject|null,serializeNative:(s:ExpeditionSession)=>string,{urls={},timeout=12000}:StageOptions,identified=false,binding?:IdentifiedDentTransferBinding|IdentifiedMassifTransferStaticBinding,identifiedMassif=false){
 let dead=false,identity:Snapshot|null=null,slots=new Map<AlpineAssetKey,Slot>(),view:Rendered|null=null,admission:Admission|null=null,live:Live|null=null,shown=false,everMounted=false,ticket=0;
 function serialize(s:ExpeditionSession){
  if(!dead&&!live&&!everMounted&&binding){const raw=identifiedMassif?readIssuedIdentifiedMassifOffstageRaw(binding,stage,parent,s):readIssuedIdentifiedDentOffstageRaw(binding,stage,parent,s);if(raw===null)throw Error(identifiedMassif?'Préparation Massif identifiée périmée.':'Préparation Dent identifiée périmée.');return raw;}
  return serializeNative(s);
 }
 function hide(){if(view){view.group.visible=false;view.group.removeFromParent();}shown=false;}
 function clear(){hide();view?.release();view=null;admission=null;live=null;}
 function retire(){clear();for(const x of slots.values())x.dispose();slots.clear();identity=null;}
 const assetCurrent=(a:Admission,deep:boolean)=>a.snapshot.keys.every(k=>{const x=slots.get(k),asset=a.assets.get(k);return x?.generation()===a.generations.get(k)&&(!deep||x?.value()===asset)&&isAuthenticAlpineAsset(asset,k,deep);});
 function valid(receipt:Receipt){if(live)return false;const a=admission,s=!dead&&capture(parent,current,serialize);if(!a)return false;if(!s||!sameOwner(a.snapshot,s)){retire();return false;}if(!exact(a.snapshot,s)){clear();return false;}if(a.receipt!==receipt){hide();return false;}const ok=!!(view&&assetCurrent(a,true)&&a.check(parent,shown));if(!ok)clear();return ok;}
 async function prepare(retry=false):Promise<Receipt|null>{
  if(live)return null;const n=++ticket;clear();const s=!dead&&capture(parent,current,serialize);if(!s){retire();return null;}
  if(!identity||!sameOwner(identity,s)){retire();identity=s;for(const k of s.keys)slots.set(k,createAlpineAssetSlot(k,{url:urls[k],timeout}));}
  const assets=new Map<AlpineAssetKey,AuthenticatedAlpineAsset>();await Promise.all(s.keys.map(async k=>{const a=await slots.get(k)!.request(retry);if(a)assets.set(k,a);}));
  if(dead||n!==ticket){console.log('[native-gate-trace] static negative dead/ticket',dead,n===ticket);return null;}const now=capture(parent,current,serialize);if(!now||!exact(s,now)){console.log('[native-gate-trace] static negative exact snapshot',!!now);retire();return null;}
  if(s.keys.some(k=>!isAuthenticAlpineAsset(assets.get(k),k))){console.log('[native-gate-trace] static negative asset evidence',s.keys.filter(k=>!isAuthenticAlpineAsset(assets.get(k),k)));return null;}
  try{const actual=build(s,assets);view=actual;const receipt=Object.freeze({zone:s.zone,seed:s.seed});admission={receipt,snapshot:s,assets,generations:new Map(s.keys.map(k=>[k,slots.get(k)!.generation()])),check:recordScene(actual.group,identifiedMassif)};return valid(receipt)?receipt:(clear(),null);}catch{clear();return null;}
 }
 function show(receipt:Receipt){if(!valid(receipt)||!view)return false;if(!shown){everMounted=true;parent.add(view.group);view.group.visible=true;shown=true;}return true;}
 function inspect(l:Live,deep=false,retireInvalid=true){if(dead||live!==l||!view)return null;try{const rev=l.revision(),c=context(parent,current);if(live!==l||!view)return null;if(!c||!sameOwner(l.admission.snapshot,c.identity)||!sameParent(l.admission.snapshot,c.identity)||!Number.isSafeInteger(rev)||rev<l.lastRevision||c.identity.session.cloches.world.t<l.lastTime||!shown||!assetCurrent(l.admission,deep)||!l.check(parent,true,deep)){if(retireInvalid)retire();return null;}return {c,rev,stamp:stamp(c.identity,rev),visualKey:visualKey(c.identity,c.projection),structure:structuralKey(c.identity)};}catch{if(retireInvalid&&live===l)retire();return null;}}
 function acquireLive(receipt:Receipt,revision:()=>number):AlpineLiveLease|null{
  // Reject a wrong old token without consuming or hiding the valid admission.
  if(live||!admission||admission.receipt!==receipt||!shown||!valid(receipt)||!view)return null;
  const a=admission,initialView=view;
  try{const rev=revision(),c=context(parent,current);if(admission!==a||view!==initialView||live)return null;if(!c||!Number.isSafeInteger(rev)||rev<1||!a||!valid(receipt)){if(admission===a)retire();return null;}
   const l:Live={admission:a,revision,lastRevision:rev,lastTime:c.identity.session.cloches.world.t,stamp:stamp(c.identity,rev),visualKey:visualKey(c.identity,c.projection),structure:structuralKey(c.identity),frame:Object.freeze({}),deepFrame:true,check:a.check};live=l;admission=null;
   function fresh(deep=false){const now=inspect(l,deep);if(!now||now.stamp!==l.stamp)return false;if(deep)try{serialize(now.c.identity.session);}catch{retire();return false;}return true;}
   function sync(){const now=inspect(l);if(!now||!view)return false;if(now.stamp===l.stamp)return true;try{
    // An authorized graph update must not bless a previously tampered buffer.
    // Deep validation is reserved for actual geometry/visibility transitions.
    const visualChanged=now.visualKey!==l.visualKey,structuralChanged=now.structure!==l.structure;
    if(structuralChanged)serialize(now.c.identity.session); // actual codec only on native structural transitions, never movement/idle frames
    if((visualChanged||identified&&structuralChanged)&&(!assetCurrent(l.admission,true)||!l.check(parent,true,true))){retire();return false;}
    const actualView=view,changed=actualView.sync(now.c.identity.session,now.c.projection);
    if(live!==l||view!==actualView)return false;
    if(changed&&!visualChanged){retire();return false;}
    if(changed)l.check=recordScene(actualView.group,identifiedMassif);
    // Geometry attachment is synchronous but may dispatch scene listeners;
    // revalidate actual owner/parent/revision after every visual transition.
    if(visualChanged){const after=inspect(l);if(!after||after.rev!==now.rev||after.stamp!==now.stamp||after.visualKey!==now.visualKey){if(live===l)retire();return false;}}
    l.frame=Object.freeze({});l.deepFrame=visualChanged||structuralChanged;l.stamp=now.stamp;l.visualKey=now.visualKey;l.structure=now.structure;l.lastRevision=now.rev;l.lastTime=now.c.identity.session.cloches.world.t;return true;
   }catch{if(live===l)retire();return false;}}
   const terrainReceipts=new WeakMap<TerrainReceipt,{claim:CanonicalAlpineClaim;frame:object;nonce:object}>();
   function readTerrain(claim:CanonicalAlpineClaim,frame:object,expectedNonce?:object):{stats:TerrainStats;nonce:object}|null{try{
    const now=inspect(l,true,false),actualView=view;
    if(!now||!actualView||now.stamp!==l.stamp||frame!==l.frame||now.c.identity.zone!=='massif'||now.c.projection.atSea||!now.c.identity.profile)return null;
    const nonce=presentedStageCurrent(claim,actualView.group,frame,now.c.identity);if(!nonce||expectedNonce&&expectedNonce!==nonce)return null;
    const tiles=actualView.massifTerrainStats(),after=inspect(l,true,false);
    if(!tiles||!after||live!==l||view!==actualView||l.frame!==frame||after.rev!==now.rev||after.stamp!==now.stamp||presentedStageCurrent(claim,actualView.group,frame,after.c.identity)!==nonce)return null;
    return {nonce,stats:Object.freeze({zone:'massif',seed:now.c.identity.seed,profile:now.c.identity.profile,revision:now.rev,tiles})};
   }catch{return null;}}
   function terrainReceipt(claim:CanonicalAlpineClaim){const frame=l.frame,read=readTerrain(claim,frame);if(!read)return null;const receipt=Object.freeze({});terrainReceipts.set(receipt,{claim,frame,nonce:read.nonce});return receipt;}
   function terrainStats(receipt:TerrainReceipt){const evidence=terrainReceipts.get(receipt);return evidence?readTerrain(evidence.claim,evidence.frame,evidence.nonce)?.stats??null:null;}
   const actualLease=Object.freeze({current:fresh,sync,frameToken:()=>fresh()?l.frame:null,terrainReceipt,terrainStats,dispose(){if(live===l)retire();}});
   if(identified)identifiedLiveChecks.set(actualLease,(expected,frame,deep)=>{try{
    if(expected!==stage||dead||live!==l||!view||!shown||frame!==l.frame)return null;
    parent.updateWorldMatrix(true,false);return sameObjects(a.snapshot.parentPath,lineage(parent))&&sameNumbers(a.snapshot.parentMatrix,parent.matrixWorld.elements)&&assetCurrent(a,deep)&&l.check(parent,true,deep)?(l.deepFrame?'deep':'movement'):null;
   }catch{return null;}});
   return actualLease;
  }catch{if(admission===a||live?.admission===a)retire();return null;}
 }
 const stage={prepare,valid,show,acquireLive,hide,group:()=>view?.group??null,required:()=>identity?.keys.slice()??[],status:()=>Object.fromEntries([...slots].map(([k,x])=>[k,x.status()])),dispose(){if(dead)return;dead=true;++ticket;retire();}};
 if(identified)(identifiedMassif?identifiedMassifStaticChecks:identifiedStaticChecks).set(stage,receipt=>{try{const a=admission;if(dead||live||shown||everMounted||!a||a.receipt!==receipt||!view||view.group.parent!==null||view.group.visible)return false;parent.updateWorldMatrix(true,false);return sameObjects(a.snapshot.parentPath,lineage(parent))&&sameNumbers(a.snapshot.parentMatrix,parent.matrixWorld.elements)&&assetCurrent(a,true)&&a.check(parent,false);}catch{return false;}});
 return stage;
}
