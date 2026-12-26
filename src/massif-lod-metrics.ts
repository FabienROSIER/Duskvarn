/** M0 prospective CPU measurements, no runtime caller or stage authority.
 * An explicit sweep copies the camera; no loop, timer, mutation or WebGL.
 * World grid samples and coarse first-hit screen samples are different metrics. */
import * as T from 'three';
import type {MassifSite} from './massif-terrain.ts';
import {makeAlpineReliefTile,MASSIF_TILE_SIZE} from './massif-native-terrain.ts';
import {selectMassifOverviewLod} from './massif-lod-selector.ts';
type Tile=Readonly<{x:number;z:number;detail:string;mesh:T.Mesh;geometry:T.BufferGeometry}>;
type CameraReceipt=Readonly<{projection:readonly number[];inverse:readonly number[];width:number;height:number}>;
type Metrics=Readonly<{x:number;z:number;box:readonly number[];distantTriangles:number;nearTriangles:number;p95:number;nearP95:number;nearMax:number;maxSlope:number;rupture:boolean;samples:number;common:number;mismatch:number}>;
type Covered=Metrics&Readonly<{coverage:number}>;
type Result=Readonly<{rays:number;hits:number;metrics:readonly Covered[];built:number;selection:ReturnType<typeof selectMassifOverviewLod>}>;
const size=MASSIF_TILE_SIZE,res=.5,grid=24,screenX=24,screenY=16,maxCandidates=4;
const finite=(...a:number[])=>a.every(Number.isFinite);
const same=(a:ArrayLike<number>,b:ArrayLike<number>)=>a.length===b.length&&Array.from(a).every((n,i)=>n===b[i]);
const unit=new T.Matrix4().elements;
const id=(t:Tile)=>t.x+':'+t.z;
function validTile(t:Tile){
 return finite(t.x,t.z)&&['near','distant'].includes(t.detail)&&t.mesh instanceof T.Mesh&&t.mesh.geometry===t.geometry&&t.mesh.visible&&t.mesh.position.lengthSq()===0&&t.mesh.quaternion.x===0&&t.mesh.quaternion.y===0&&t.mesh.quaternion.z===0&&t.mesh.quaternion.w===1&&t.mesh.scale.equals(new T.Vector3(1,1,1))&&same(t.mesh.matrixWorld.elements,unit);
}
type Triangle={x:number;z:number;y:number;bx:number;bz:number;by:number;cx:number;cz:number;cy:number;den:number};
function indexedHeight(g:T.BufferGeometry,x0:number,z0:number){
 const p=g.getAttribute('position'),idx=g.index;if(!p||p.itemSize!==3||!idx||idx.count%3)return null;
 const cells:Triangle[][]=Array.from({length:grid*grid},()=>[]);
 const bin=(v:number)=>Math.max(0,Math.min(grid-1,Math.floor(v)));
 for(let n=0;n<idx.count;n+=3){
  const a=idx.getX(n),b=idx.getX(n+1),c=idx.getX(n+2);if(![a,b,c].every(i=>Number.isInteger(i)&&i>=0&&i<p.count))return null;
  const x=p.getX(a)-x0,z=p.getZ(a)-z0,y=p.getY(a),bx=p.getX(b)-x0,bz=p.getZ(b)-z0,by=p.getY(b),cx=p.getX(c)-x0,cz=p.getZ(c)-z0,cy=p.getY(c);
  if(!finite(x,z,y,bx,bz,by,cx,cz,cy)||[x,z,bx,bz,cx,cz].some(v=>v<-.00005||v>size+.00005))return null;
  const den=(bz-cz)*(x-cx)+(cx-bx)*(z-cz);if(Math.abs(den)<1e-12)continue;
  const tr={x,z,y,bx,bz,by,cx,cz,cy,den};
  for(let j=bin(Math.min(z,bz,cz));j<=bin(Math.max(z,bz,cz));j++)for(let i=bin(Math.min(x,bx,cx));i<=bin(Math.max(x,bx,cx));i++)cells[j*grid+i].push(tr);
 }
 return (x:number,z:number)=>{let found:number|undefined;for(const t of cells[bin(z)*grid+bin(x)]){
  const a=((t.bz-t.cz)*(x-t.cx)+(t.cx-t.bx)*(z-t.cz))/t.den,b=((t.cz-t.z)*(x-t.cx)+(t.x-t.cx)*(z-t.cz))/t.den,c=1-a-b;
  if(Math.min(a,b,c)<-1e-10)continue;const y=a*t.y+b*t.by+c*t.cy;if(found!==undefined&&Math.abs(y-found)>1e-6)return NaN;found=y;
 }return found;};
}
const percentile=(a:number[])=>{a.sort((x,y)=>x-y);return a[Math.floor((a.length-1)*.95)];};
/** Temporary near is genuinely generated from native site, never caller-injected. */
export function measureMassifTile(site:MassifSite,tile:Tile):Metrics|null{
 if(tile.detail!=='distant'||!validTile(tile)||!tile.geometry.index?.count||!tile.geometry.boundingBox)return null;
 const near=makeAlpineReliefTile(site,tile.x,tile.z,'near');try{
  const a=indexedHeight(tile.geometry,tile.x,tile.z),b=indexedHeight(near.geometry,tile.x,tile.z);if(!a||!b||!near.geometry.index)return null;
  const old:number[]=[],fine:number[]=[];let mismatch=0,maxSlope=0,snow=false,rock=false,samples=0;
  for(let z=res/2;z<size;z+=res)for(let x=res/2;x<size;x+=res){samples++;const av=a(x,z),bv=b(x,z);if(av===undefined||bv===undefined){if(av!==bv)mismatch++;continue;}if(!finite(av,bv))return null;
   const p={x:tile.x+x,z:tile.z+z},h=site.height(p),slope=Math.hypot((site.height({x:p.x+.3,z:p.z})-site.height({x:p.x-.3,z:p.z}))/.6,(site.height({x:p.x,z:p.z+.3})-site.height({x:p.x,z:p.z-.3}))/.6);if(!finite(h,slope))return null;
   old.push(Math.abs(av-h));fine.push(Math.abs(bv-h));maxSlope=Math.max(maxSlope,slope);snow||=h>=site.snowline;rock||=h<site.snowline;
  }
  if(!old.length||mismatch!==0)return null;
  const box=tile.geometry.boundingBox;
  return Object.freeze({x:tile.x,z:tile.z,box:Object.freeze([...box.min.toArray(),...box.max.toArray()]),distantTriangles:tile.geometry.index.count/3,nearTriangles:near.geometry.index.count/3,p95:percentile(old),nearP95:percentile(fine),nearMax:Math.max(...fine),maxSlope,rupture:snow&&rock,samples,common:old.length,mismatch});
 }finally{near.geometry.dispose();(near.material as T.Material).dispose();}
}
type Seal={mesh:T.Mesh;x:number;z:number;detail:string;attrs:readonly {key:string;array:T.BufferAttribute|T.InterleavedBufferAttribute;values:number[];version:number}[];shape:string};
const version=(a:T.BufferAttribute|T.InterleavedBufferAttribute)=>a instanceof T.InterleavedBufferAttribute?a.data.version:a.version;
function shape(g:T.BufferGeometry){return JSON.stringify([Object.keys(g.attributes).sort(),g.groups,g.drawRange,g.boundingBox?.min.toArray(),g.boundingBox?.max.toArray()]);}
function seal(t:Tile):Seal{
 const g=t.geometry,attrs=Object.entries(g.attributes);if(g.index)attrs.push(['$index',g.index]);
 return{mesh:t.mesh,x:t.x,z:t.z,detail:t.detail,shape:shape(g),attrs:attrs.map(([key,array])=>({key,array,values:Array.from(array.array),version:version(array)}))};
}
function exact(s:Seal,t:Tile){return s.mesh===t.mesh&&s.x===t.x&&s.z===t.z&&s.detail===t.detail&&s.shape===shape(t.geometry)&&s.attrs.every(({key,array,values,version:v})=>(key==='$index'?t.geometry.index:t.geometry.getAttribute(key))===array&&version(array)===v&&same(values,array.array));}
function cameraFrom(receipt:CameraReceipt){
 if(receipt.projection.length!==16||receipt.inverse.length!==16||!finite(...receipt.projection,...receipt.inverse,receipt.width,receipt.height)||receipt.width<=0||receipt.height<=0)return null;
 const c=new T.OrthographicCamera();c.projectionMatrix.fromArray(receipt.projection);c.matrixWorldInverse.fromArray(receipt.inverse);
 if(Math.abs(c.projectionMatrix.determinant())<1e-12||Math.abs(c.matrixWorldInverse.determinant())<1e-12)return null;
 c.projectionMatrixInverse.copy(c.projectionMatrix).invert();c.matrixWorld.copy(c.matrixWorldInverse).invert();return c;
}
/** Bound to one layer/site. M1 must provide an authenticated stage-owned list;
 * this diagnostic validates local identity/bytes but is not a trust authority. */
export function createMassifLodMetricSampler(site:MassifSite,group:T.Group){
 let dead=false,lastKey='',last:Result|null=null;
 const seals=new WeakMap<T.BufferGeometry,Seal>(),metrics=new WeakMap<T.BufferGeometry,Metrics|null>();
 return {sweep(bucket:string,receipt:CameraReceipt,tiles:readonly Tile[]):Result|null{
  if(dead||!bucket||!group.visible||tiles.length!==group.children.length||!tiles.length)return null;
  const camera=cameraFrom(receipt);if(!camera)return null;
  const ordered=[...tiles].sort((a,b)=>id(a).localeCompare(id(b))),ids=new Set<string>(),objects=new Set<T.Mesh>();
  for(const t of ordered){if(!validTile(t)||t.mesh.parent!==group||ids.has(id(t))||objects.has(t.mesh))return null;ids.add(id(t));objects.add(t.mesh);const saved=seals.get(t.geometry);if(saved&&!exact(saved,t))return null;}
  for(const t of ordered)if(!seals.has(t.geometry))seals.set(t.geometry,seal(t));
  const key=JSON.stringify([bucket,receipt.projection,receipt.inverse,receipt.width,receipt.height,ordered.map(t=>[id(t),t.detail,t.mesh.uuid,t.geometry.uuid])]);
  if(last&&key===lastKey)return last;
  const byMesh=new Map(ordered.map(t=>[t.mesh,t])),coverage=new Map<T.Mesh,number>(),ray=new T.Raycaster();let hits=0;
  for(let y=0;y<screenY;y++)for(let x=0;x<screenX;x++){ray.setFromCamera(new T.Vector2((x+.5)*2/screenX-1,1-(y+.5)*2/screenY),camera);const hit=ray.intersectObjects(ordered.map(t=>t.mesh),false)[0];if(hit){const mesh=hit.object as T.Mesh;if(!byMesh.has(mesh))return null;hits++;coverage.set(mesh,(coverage.get(mesh)??0)+1);}}
  const wanted=ordered.filter(t=>t.detail==='distant'&&coverage.has(t.mesh)).sort((a,b)=>coverage.get(b.mesh)!-coverage.get(a.mesh)!||id(a).localeCompare(id(b))).slice(0,maxCandidates),rows:Covered[]=[];let built=0;
  for(const t of wanted){if(!metrics.has(t.geometry)){metrics.set(t.geometry,measureMassifTile(site,t));built++;}const m=metrics.get(t.geometry);if(m)rows.push(Object.freeze({...m,coverage:coverage.get(t.mesh)!}));}
  const view=new T.Matrix4().multiplyMatrices(camera.projectionMatrix,camera.matrixWorldInverse).toArray(),selection=selectMassifOverviewLod({zone:'massif',mode:'overview',view,candidates:rows,previous:last?.selection.tiles});
  last=Object.freeze({rays:screenX*screenY,hits,metrics:Object.freeze(rows),built,selection});lastKey=key;return last;
 },dispose(){dead=true;last=null;lastKey='';}};
}
