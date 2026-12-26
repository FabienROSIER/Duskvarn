/** Native-height alpine relief only. No opaque object proxy or gameplay mutation. */
import * as T from 'three';
import {seaHeight} from './skiff-waterline.ts';
import type {MassifSite} from './massif-terrain.ts';
import type {dentIsland} from './dent-terrain.ts';
import {massifSurfacePigment,massifSurfaceSample} from './massif-surface-pigment.ts';
import {createMassifSurfaceMaterial,hasMassifSurface,attachMassifSurfaceWitness,MASSIF_SURFACE_PERIOD} from './massif-surface-material.ts';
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
 // The adjacent Dent preserves its original exact palette and boundaries.
 if('profile' in site)return massifSurfacePigment(site,p,slope);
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
 const step=detail==='near'?1:3,positions:number[]=[],color:number[]=[],indices:number[]=[],normals:number[]=[],uv:number[]=[],weights:number[]=[];
 const textured='profile'in site&&hasMassifSurface(mat);
 const samples=new Map<string,Sample>(),vertexIndex=new Map<string,number>(),crossings=new Map<string,Sample>();
 function sample(x:number,z:number){const k=x+':'+z;let s=samples.get(k);if(!s){s={x,z,y:site.height({x,z})};samples.set(k,s);}return s;}
 function vertex(p:Sample){const key=p.x.toFixed(7)+':'+p.z.toFixed(7);let i=vertexIndex.get(key);if(i!==undefined)return i;
  i=positions.length/3;positions.push(p.x,p.y,p.z);const {dx,dz}=slopeAt(site,p),slope=Math.hypot(dx,dz),n=1/Math.hypot(dx,1,dz),c=tone(site,p,slope);
  if(textured&&'profile'in site){const x=Math.fround(p.x),z=Math.fround(p.z),y=Math.fround(p.y),d=slopeAt(site,{x,z}),sample=massifSurfaceSample(site,{x,z,y},Math.hypot(d.dx,d.dz));uv.push((x-site.center.x)/MASSIF_SURFACE_PERIOD,(z-site.center.z)/MASSIF_SURFACE_PERIOD);weights.push(sample.cover,sample.shore);}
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
 const mesh=new T.Mesh(geometry(positions,indices,color,normals),mat);if(textured){mesh.geometry.setAttribute('massifUv',new T.Float32BufferAttribute(uv,2));mesh.geometry.setAttribute('massifWeights',new T.Float32BufferAttribute(weights,2));attachMassifSurfaceWitness(mesh,mat);}mesh.name='alpine-terrain-'+x0+':'+z0+'-'+detail;mesh.receiveShadow=true;return mesh;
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
type Tile={x:number;z:number;detail:Detail;mesh:T.Mesh;geometry:T.BufferGeometry};
export type AlpineTerrainTileStats=Readonly<{x:number;z:number;detail:Detail;vertices:number;triangles:number}>;
export function makeAlpineTerrainLayer(site:AlpineSite,prefix:string){
 const group=new T.Group();group.name=prefix+'-terrain-layer';const tiles=new Map<string,Tile>(),mat='profile'in site?createMassifSurfaceMaterial():terrainMaterial();let disposed=false;
 const clear=()=>{for(const t of tiles.values()){t.mesh.removeFromParent();t.geometry.dispose();}tiles.clear();group.visible=false;};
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
  for(const [k,t] of tiles)if(wanted.get(k)?.detail!==t.detail){t.mesh.removeFromParent();t.geometry.dispose();tiles.delete(k);}
  for(const [k,d] of wanted)if(!tiles.has(k)){
   const mesh=makeAlpineReliefTile(site,d.x,d.z,d.detail,mat);mesh.name=prefix+'-'+mesh.name;const geometry=mesh.geometry,name=mesh.name,before=group.children.slice();tiles.set(k,{...d,mesh,geometry});
   try{group.add(mesh);if(mesh.geometry!==geometry||mesh.material!==mat||mesh.name!==name||mesh.parent!==group||mesh.children.length||!group.visible||group.children.length!==before.length+1||before.some((o,i)=>group.children[i]!==o)||group.children.at(-1)!==mesh||mesh.position.lengthSq()!==0||mesh.quaternion.angleTo(new T.Quaternion())!==0||!mesh.scale.equals(new T.Vector3(1,1,1)))throw Error('Tuile alpine altérée pendant son montage');}
   catch(e){mesh.removeFromParent();geometry.dispose();tiles.delete(k);throw e;}
  }
 }
 // Scalar inventory from the private tile map only. This is not a claim.
 function inventory():readonly AlpineTerrainTileStats[]|null{
  if(disposed||!group.visible||group.children.length!==tiles.size)return null;
  const result:AlpineTerrainTileStats[]=[];
  for(const [k,t] of tiles){if(k!==t.x+':'+t.z||t.mesh.parent!==group||t.mesh.geometry!==t.geometry||t.mesh.material!==mat||!t.geometry.index)return null;
   result.push(Object.freeze({x:t.x,z:t.z,detail:t.detail,vertices:t.geometry.getAttribute('position').count,triangles:t.geometry.index.count/3}));}
  return Object.freeze(result.sort((a,b)=>a.x-b.x||a.z-b.z));
 }
 return {group,sync,clear,inventory,count:()=>tiles.size,dispose(){if(disposed)return;disposed=true;clear();mat.dispose();group.removeFromParent();group.clear();}};
}
