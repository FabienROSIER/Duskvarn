/** Native-height alpine relief and physical shelters. No input, save or gameplay mutation. */
import * as T from 'three';
import {GLTFLoader} from 'three/addons/loaders/GLTFLoader.js';
import {releaseStaticModel} from './detruire-maillage.ts';
import {seaHeight} from './skiff-waterline.ts';
import type {MassifSite} from './massif-terrain.ts';
import type {dentIsland} from './dent-terrain.ts';
export type AlpineSite=MassifSite|ReturnType<typeof dentIsland>;
type Pt={x:number;z:number};type Sample=Pt&{y:number};type Detail='near'|'distant';
export const MASSIF_TILE_SIZE=24;
const shoreSize=512,altitudePad=65,hysteresis=5;
const colors={
 snow:new T.Color(0xdce9f7),packed:new T.Color(0x6683a6),stone:new T.Color(0x7d817c),
 face:new T.Color(0x454e56),shore:new T.Color(0x6a7268),lichen:new T.Color(0x948e68),
};
function slopeAt(site:AlpineSite,p:Pt){return {dx:(site.height({x:p.x+.3,z:p.z})-site.height({x:p.x-.3,z:p.z}))/.6,dz:(site.height({x:p.x,z:p.z+.3})-site.height({x:p.x,z:p.z-.3}))/.6};}
const gradePigment=(slope:number)=>1-.34*T.MathUtils.smoothstep(slope,.23,.8);
export function massifReliefContrast(site:AlpineSite,p:Pt){const {dx,dz}=slopeAt(site,p);return gradePigment(Math.hypot(dx,dz));}
function tone(site:AlpineSite,p:Sample,slope:number){
 const grain=.5+.5*Math.sin((p.x-site.center.x)*.91+p.y*.46)*Math.cos((p.z-site.center.z)*.71);
 const x=p.x-site.center.x,z=p.z-site.center.z;
 const coarse=.5+.5*Math.sin(x*.17+z*.13)*Math.cos(z*.18-x*.21);
 // Broken wind-packed bands over the actual relief, never a prescribed trail.
 const drift=.5+.5*Math.sin(x*.48+z*.31+1.6*Math.sin(x*.12-z*.23)+.55*Math.cos(z*.96+x*.66));
 const packed=T.MathUtils.clamp(.07+T.MathUtils.smoothstep(drift,.18,.89)*.62+coarse*.10+(slope-.25)*.12,0,.84);
 const bare=colors.stone.clone().lerp(colors.lichen,coarse*.24).lerp(colors.face,grain*.31);
 const snow=p.y>=site.snowline?colors.snow.clone().lerp(colors.packed,packed):bare;
 if(p.y<site.snowline)snow.lerp(colors.face,T.MathUtils.smoothstep(slope,.7,1.8)*.55);
 if(p.y<.6)snow.lerp(colors.shore,.45);
 return snow.multiplyScalar((.94+grain*.12)*(p.y>=site.snowline?gradePigment(slope):1));
}
function geometry(pos:number[],indices:number[],color?:number[],normal?:number[]){
 const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(pos,3));
 if(color)g.setAttribute('color',new T.Float32BufferAttribute(color,3));g.setIndex(indices);
 if(normal)g.setAttribute('normal',new T.Float32BufferAttribute(normal,3));else g.computeVertexNormals();
 if(pos.length){g.computeBoundingBox();g.computeBoundingSphere();}return g;
}
const terrainMaterial=()=>new T.MeshStandardMaterial({vertexColors:true,roughness:.98,flatShading:false});
/** Every vertex samples the same native height. Clip water on the native sea plane.
 * Distant cells keep *every* metre sample at tile boundaries, matching near edges. */
export function makeAlpineReliefTile(site:AlpineSite,x0:number,z0:number,detail:Detail,mat=terrainMaterial()){
 const step=detail==='near'?1:3,positions:number[]=[],color:number[]=[],indices:number[]=[],normals:number[]=[];
 const samples=new Map<string,Sample>(),vertexIndex=new Map<string,number>(),crossings=new Map<string,Sample>();
 function sample(x:number,z:number){const k=x+':'+z;let s=samples.get(k);if(!s){s={x,z,y:site.height({x,z})};samples.set(k,s);}return s;}
 function vertex(p:Sample){const key=p.x.toFixed(7)+':'+p.z.toFixed(7);let i=vertexIndex.get(key);if(i!==undefined)return i;
  i=positions.length/3;positions.push(p.x,p.y,p.z);const {dx,dz}=slopeAt(site,p),n=1/Math.hypot(dx,1,dz),c=tone(site,p,Math.hypot(dx,dz));
  normals.push(-dx*n,n,-dz*n);color.push(c.r,c.g,c.b);vertexIndex.set(key,i);return i;}
 const inside=(p:Sample)=>p.y>=seaHeight;
 function crossing(a:Sample,b:Sample){
  const aa=a.x+':'+a.z,bb=b.x+':'+b.z,key=aa<bb?aa+'|'+bb:bb+'|'+aa;const old=crossings.get(key);if(old)return old;
  let wet=inside(a)?b:a,dry=inside(a)?a:b;
  for(let i=0;i<16;i++){const m=sample((wet.x+dry.x)/2,(wet.z+dry.z)/2);if(inside(m))dry=m;else wet=m;}
  crossings.set(key,dry);return dry;
 }
 function triangle(a:Sample,b:Sample,c:Sample){
  const source=[a,b,c],cut:Sample[]=[];
  for(let i=0;i<3;i++){const p=source[i]!,q=source[(i+1)%3]!;if(inside(p))cut.push(p);if(inside(p)!==inside(q))cut.push(crossing(p,q));}
  if(cut.length>=3){const v=cut.map(vertex);indices.push(v[0]!,v[1]!,v[2]!);if(v.length===4)indices.push(v[0]!,v[2]!,v[3]!);}
 }
 for(let z=0;z<MASSIF_TILE_SIZE;z+=step)for(let x=0;x<MASSIF_TILE_SIZE;x+=step){
  const a=sample(x0+x,z0+z),b=sample(x0+x,z0+z+step),c=sample(x0+x+step,z0+z+step),d=sample(x0+x+step,z0+z);
  if(detail==='distant'&&(x===0||z===0||x+step===MASSIF_TILE_SIZE||z+step===MASSIF_TILE_SIZE)){
   const r:Sample[]=[],cs=[a,b,c,d],fine=[x===0,z+step===MASSIF_TILE_SIZE,x+step===MASSIF_TILE_SIZE,z===0];
   for(let j=0;j<4;j++){const p=cs[j]!,q=cs[(j+1)%4]!;r.push(p);
    if(fine[j])for(let n=1;n<step;n++)r.push(sample(p.x+(q.x-p.x)*n/step,p.z+(q.z-p.z)*n/step));}
   const middle=sample(x0+x+step/2,z0+z+step/2);
   for(let j=0;j<r.length;j++)triangle(middle,r[j]!,r[(j+1)%r.length]!);
  }else{triangle(a,b,d);triangle(b,c,d);}
 }
 const mesh=new T.Mesh(geometry(positions,indices,color,normals),mat);mesh.name='alpine-terrain-'+x0+':'+z0+'-'+detail;mesh.receiveShadow=true;return mesh;
}
/** Native elliptical radial shoreline, exactly dry/wet against seaHeight. */
export function massifShoreSamples(site:AlpineSite){
 return Array.from({length:shoreSize},(_,i)=>{
  const a=i/shoreSize*Math.PI*2-Math.PI,dx=Math.cos(a),dz=Math.sin(a);
  let lo=0,hi=1/Math.hypot(dx/site.rx,dz/site.rz);
  for(let j=0;j<23;j++){const r=(lo+hi)/2;if(site.height({x:site.center.x+r*dx,z:site.center.z+r*dz})>=seaHeight)lo=r;else hi=r;}
  return (lo+hi)/2;
 });
}
export function massifShoreBytes(site:AlpineSite){const data=new Uint8Array(shoreSize*4);massifShoreSamples(site).forEach((radius,i)=>{const q=Math.round(radius/160*65535);data[i*4]=q>>>8;data[i*4+1]=q&255;data[i*4+3]=255;});return data;}
/** Native plane local Y maps to world Z. Never create a second ocean, restore exact host scale. */
export function extendMassifSea(ocean:T.Object3D){const before=ocean.scale.clone();let restored=false;ocean.scale.y*=2.4;return ()=>{if(!restored){restored=true;ocean.scale.copy(before);}};}
function distanceToRect(p:Pt,x:number,z:number,size=MASSIF_TILE_SIZE){return Math.hypot(Math.max(0,x-p.x,p.x-x-size),Math.max(0,z-p.z,p.z-z-size));}
type Tile={x:number;z:number;detail:Detail;mesh:T.Mesh};
export function makeAlpineTerrainLayer(site:AlpineSite,prefix:string){
 const group=new T.Group();group.name=prefix+'-terrain-layer';const tiles=new Map<string,Tile>(),mat=terrainMaterial();let disposed=false;
 const clear=()=>{for(const t of tiles.values()){t.mesh.removeFromParent();t.mesh.geometry.dispose();}tiles.clear();group.visible=false;};
 function sync(p:Pt,reach=32){
  if(disposed)return;if(!Number.isFinite(p.x)||!Number.isFinite(p.z)){clear();return;}reach=Number.isFinite(reach)?Math.max(0,Math.min(90,reach)):32;
  group.visible=true;const wanted=new Map<string,{x:number;z:number;detail:Detail}>();
  for(let dz=Math.floor(-site.rz/MASSIF_TILE_SIZE)*MASSIF_TILE_SIZE;dz<site.rz;dz+=MASSIF_TILE_SIZE)
   for(let dx=Math.floor(-site.rx/MASSIF_TILE_SIZE)*MASSIF_TILE_SIZE;dx<site.rx;dx+=MASSIF_TILE_SIZE){
    const x=site.center.x+dx,z=site.center.z+dz;
    if(Math.hypot(Math.max(0,dx,-dx-MASSIF_TILE_SIZE)/site.rx,Math.max(0,dz,-dz-MASSIF_TILE_SIZE)/site.rz)>=1)continue;
    const key=x+':'+z,previous=tiles.get(key),dist=distanceToRect(p,x,z);
    if(dist>reach+altitudePad+(previous?hysteresis:0))continue;
    const detail:Detail=dist<=reach+3+(previous?.detail==='near'?hysteresis:0)?'near':'distant';
    wanted.set(key,{x,z,detail});
   }
  for(const [k,t] of tiles)if(wanted.get(k)?.detail!==t.detail){t.mesh.removeFromParent();t.mesh.geometry.dispose();tiles.delete(k);}
  for(const [k,d] of wanted)if(!tiles.has(k)){
   const mesh=makeAlpineReliefTile(site,d.x,d.z,d.detail,mat);mesh.name=prefix+'-'+mesh.name;group.add(mesh);tiles.set(k,{...d,mesh});
  }
 }
 return {group,sync,clear,count:()=>tiles.size,dispose(){if(disposed)return;disposed=true;clear();mat.dispose();group.removeFromParent();group.clear();}};
}
function rockSurface(site:AlpineSite,r:{x:number;z:number;r:number},mat:T.Material){
 const count=16,cx=site.center.x+r.x,cz=site.center.z+r.z,offset=.032,p=[cx,site.height({x:cx,z:cz})+offset,cz],ind:number[]=[];
 for(let ring=1;ring<=3;ring++)for(let i=0;i<count;i++){const a=i/count*Math.PI*2,x=cx+Math.cos(a)*r.r*ring/3,z=cz+Math.sin(a)*r.r*ring/3;p.push(x,site.height({x,z})+offset,z);}
 for(let i=0;i<count;i++){const j=(i+1)%count;ind.push(0,1+j,1+i);for(let ring=1;ring<=2;ring++){const a=1+(ring-1)*count+i,b=1+(ring-1)*count+j,c=1+ring*count+i,d=1+ring*count+j;ind.push(a,b,c,b,d,c);}}
 return new T.Mesh(geometry(p,ind),mat);
}
/** Blender landmarks, exact native walls and roof. The geological surface is part of native relief. */
type LandmarkOptions={refugeUrl?:string|null;markerUrl?:string|null};
type AssetStatus='loading'|'blender'|'missing'|'absent';
const REFUGE=new URL('./assets/refuge-alpin.glb',import.meta.url).href,MARKER=new URL('./assets/balise-cotiere.glb',import.meta.url).href;
function named(scene:T.Object3D,name:string):T.Mesh<T.BufferGeometry,T.Material>{
 const m=scene.getObjectByName(name);if(!(m instanceof T.Mesh)||Array.isArray(m.material)||!(m.material instanceof T.MeshStandardMaterial)||!m.material.map)throw Error('Modèle Blender incomplet : '+name);
 return m as T.Mesh<T.BufferGeometry,T.Material>;
}
function anchoredWall(unit:T.Mesh<T.BufferGeometry,T.Material>,site:AlpineSite,w:{x:number;z:number;hx:number;hz:number},top:number){
 const geo=unit.geometry.clone(),p=geo.getAttribute('position'),longX=w.hx>=w.hz;
 // Transform the original Blender mesh to the rectangle already defined by the engine.
 unit.geometry.computeBoundingBox();const b=unit.geometry.boundingBox!;if(Math.abs(b.min.y)>1e-5||Math.abs(b.max.y-1)>1e-5)throw Error('mur sans pied natif');
 for(let i=0;i<p.count;i++){
  const l=(p.getX(i)-b.min.x)/(b.max.x-b.min.x)*2-1,t=(p.getZ(i)-b.min.z)/(b.max.z-b.min.z)*2-1;
  const x=w.x+(longX?l:t)*w.hx,z=w.z+(longX?t:-l)*w.hz,ground=site.height({x,z});
  p.setXYZ(i,x,ground+(top-ground)*p.getY(i),z);
 }p.needsUpdate=true;geo.computeVertexNormals();geo.computeBoundingBox();geo.computeBoundingSphere();return new T.Mesh(geo,unit.material);
}
export function alpineDockMarkerPoint(site:AlpineSite){
 const dock=site.dock;
 const towardBerth=(dock.berth.z-dock.land.z)*.2;
 for(const dx of [-3,3,-2.5,2.5,-4,4])for(const dz of [towardBerth,.8,0,-.8]){
  const p={x:dock.land.x+dx,z:dock.land.z+dz},points=[p,...[-.27,.27].flatMap(x=>[-.27,.27].map(z=>({x:p.x+x,z:p.z+z})))];
  if(!points.every(q=>site.standable(q)))continue;
  const ys=points.map(site.height);if(Math.max(...ys)-Math.min(...ys)>.40)continue;
  return {...p,y:Math.min(...ys)};
 }return null;
}
export function makeAlpineLandmarks(site:AlpineSite,prefix:string,options:LandmarkOptions={}){
 const group=new T.Group();group.name=prefix+'-landmarks';
 const rockMat=new T.MeshStandardMaterial({color:0x424b52,roughness:1,flatShading:true,side:T.DoubleSide,polygonOffset:true,polygonOffsetFactor:-1,polygonOffsetUnits:-1});
 const roofs:T.Object3D[]=[],clonedWalls:T.BufferGeometry[]=[],rocks:T.BufferGeometry[]=[];let disposed=false,last:Pt|null=null,cover=false,source:T.Object3D|null=null,markerSource:T.Object3D|null=null;
 for(const [i,r] of site.rocks.entries()){const m=rockSurface(site,r,rockMat);m.name=prefix+'-rock-'+i;m.receiveShadow=true;rocks.push(m.geometry);group.add(m);}
 let refugeStatus:AssetStatus='loading',markerStatus:AssetStatus='loading';
 const sync=(p:Pt,covered:boolean)=>{if(disposed)return;last=p;cover=covered;for(let i=0;i<roofs.length;i++){const s=site.shelters[i]!,inside=Math.abs(p.x-s.center.x)<=s.halfX&&Math.abs(p.z-s.center.z)<=s.halfZ;roofs[i]!.visible=!(covered&&inside);}};
 const loader=new GLTFLoader(),refugeUrl=options.refugeUrl===undefined?REFUGE:options.refugeUrl,markerUrl=options.markerUrl===undefined?MARKER:options.markerUrl;
 const loadRefuge=async()=>{if(!refugeUrl){refugeStatus='missing';return;}let scene:T.Object3D|undefined;
  try{
   scene=(await loader.loadAsync(refugeUrl)).scene;if(disposed){releaseStaticModel(scene);return;}
   const unit=named(scene,'RefugeAlpinWallUnit'),roof=named(scene,'RefugeAlpinRoofUnit');
   roof.geometry.computeBoundingBox();const b=roof.geometry.boundingBox!;if(Math.abs(b.min.x+.5)>1e-5||Math.abs(b.min.z+.5)>1e-5||Math.abs(b.max.x-.5)>1e-5||Math.abs(b.max.z-.5)>1e-5||Math.abs(b.min.y)>1e-5)throw Error('toit différent');
   const parts=new T.Group();
   for(const [i,s] of site.shelters.entries()){
    for(const [j,w] of s.walls.entries()){const m=anchoredWall(unit,site,w,s.roofY);m.name=prefix+'-wall-'+i+'-'+j;m.castShadow=true;m.receiveShadow=true;clonedWalls.push(m.geometry);parts.add(m);}
    const cap=new T.Mesh(roof.geometry,roof.material);cap.name=prefix+'-roof-'+i;cap.position.set(s.center.x,s.roofY,s.center.z);cap.scale.set(s.halfX*2,1,s.halfZ*2);cap.castShadow=true;cap.receiveShadow=true;parts.add(cap);roofs.push(cap);
   }group.add(parts);source=scene;refugeStatus='blender';if(last)sync(last,cover);
  }catch{if(scene&&source!==scene)releaseStaticModel(scene);for(const g of clonedWalls.splice(0))g.dispose();roofs.length=0;refugeStatus='missing';}
 };
 const loadMarker=async()=>{const p=alpineDockMarkerPoint(site);if(!p){markerStatus='absent';return;}if(!markerUrl){markerStatus='missing';return;}let scene:T.Object3D|undefined;
  try{scene=(await loader.loadAsync(markerUrl)).scene;if(disposed){releaseStaticModel(scene);return;}const asset=named(scene,'BaliseCotiere');asset.geometry.computeBoundingBox();const b=asset.geometry.boundingBox!;if(b.min.y<-.001||b.max.y>2.601||b.max.x>.261||b.min.x<-.261)throw Error('balise hors gabarit');
   const m=new T.Mesh(asset.geometry,asset.material);m.name=prefix+'-dock-marker';m.position.set(p.x,p.y,p.z);m.rotation.y=site.dock.departHeading;group.add(m);markerSource=scene;markerStatus='blender';
  }catch{if(scene&&markerSource!==scene)releaseStaticModel(scene);markerStatus='missing';}
 };
 const ready=Promise.all([loadRefuge(),loadMarker()]).then(()=>{});
 return {group,ready,status:()=>({refuge:refugeStatus,marker:markerStatus}),sync,dispose(){if(disposed)return;disposed=true;for(const g of [...clonedWalls,...rocks])g.dispose();rockMat.dispose();if(source)releaseStaticModel(source);if(markerSource)releaseStaticModel(markerSource);group.removeFromParent();group.clear();}};
}
