/** Standalone opt-in LAB rendering adapter, not mounted by the application. */
import * as T from 'three';
import {dentIsland} from './dent-terrain.ts';
import {makeDentBlender,type DentBlender} from './dent-blender.ts';
import {constructionDeadline,constructionRetryUrl} from './construction-blender.ts';
import type {DentAssetStatus} from './dent-render-guard.ts';
type Site=ReturnType<typeof dentIsland>;type Point={x:number;z:number};
const RINGS=40,SEG=80;
export const DENT_TERRAIN_BUDGET=SEG*(RINGS*2-1);
const URL_DENT=new URL('../art/dent-blanche/dent-blanche.glb',import.meta.url).href;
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
export function dentMarkerPoint(site:Site){
 const p={x:site.dock.land.x-3,z:site.dock.land.z+1.64},points=[p,...[-.27,.27].flatMap(x=>[-.27,.27].map(z=>({x:p.x+x,z:p.z+z})))];
 if(!points.every(site.standable))return null;
 const y=points.map(site.height);if(Math.max(...y)-Math.min(...y)>.4)return null;
 return {...p,y:Math.min(...y)};
}
type Options={load?:(url:string)=>Promise<DentBlender>;timeout?:number;url?:string};
export function makeDentScene(seed:number,{load=makeDentBlender,timeout=12000,url=URL_DENT}:Options={}){
 const site=dentIsland(seed),group=new T.Group();group.name='dent-lab';
 const terrain=relief(site);group.add(terrain);
 let model:DentBlender|undefined,owned:T.BufferGeometry[]=[],roof:T.Mesh|undefined,marker:T.Mesh|undefined,objects:T.Group|undefined,dead=false,pending:Promise<void>|undefined,attempt=0;
 let status:DentAssetStatus['model']='attente',last:{p:Point;covered:boolean;seen:boolean}|undefined;
 function sync(p:Point,covered:boolean,seen:boolean){
  if(dead)return;last={p,covered,seen};
  if(roof)roof.visible=!(covered&&Math.abs(p.x-site.shelter.center.x)<=site.shelter.halfX&&Math.abs(p.z-site.shelter.center.z)<=site.shelter.halfZ);
  if(marker)marker.visible=seen;
 }
 function mount(a:DentBlender){
  const source=a.parts,markerAt=dentMarkerPoint(site);
  if(!markerAt)throw Error('Dent : ancrage amer hors terrain');
  const set=new T.Group();set.name='dent-landmarks-blender';
  const s=site.shelter,clones:T.BufferGeometry[]=[];
  try{
   for(const [i,w] of s.walls.entries()){
    // Preserve exact authored topology, indices and UV, warp vertices to native wall and sampled base.
    const g=source.wall.geometry.clone();clones.push(g);const p=g.getAttribute('position'),long=w.hx>=w.hz;
    for(let j=0;j<p.count;j++){const l=p.getX(j)*2,t=p.getZ(j)*2,h=p.getY(j),x=w.x+(long?l:t)*w.hx,z=w.z+(long?t:-l)*w.hz,base=site.height({x,z});p.setXYZ(j,x,base+(s.roofY-base)*h,z);}
    p.needsUpdate=true;g.computeVertexNormals();g.computeBoundingBox();g.computeBoundingSphere();
    const m=new T.Mesh(g,source.wall.material);m.name='dent-wall-'+i;m.castShadow=m.receiveShadow=true;set.add(m);
   }
   const top=new T.Mesh(source.roof.geometry,source.roof.material);top.name='dent-roof';top.position.set(s.center.x,s.roofY,s.center.z);top.scale.set(s.halfX*2,1,s.halfZ*2);top.castShadow=top.receiveShadow=true;set.add(top);
   const mark=new T.Mesh(source.marker.geometry,source.marker.material);mark.name='dent-amer';mark.position.set(markerAt.x,markerAt.y,markerAt.z);mark.rotation.y=site.dock.departHeading;mark.visible=false;mark.castShadow=mark.receiveShadow=true;set.add(mark);
   objects=set;owned=clones;roof=top;marker=mark;group.add(set);model=a;if(last)sync(last.p,last.covered,last.seen);
  }catch(e){for(const g of clones)g.dispose();set.clear();throw e;}
 }
 function request(retry=false):Promise<void>|undefined{
  if(dead||model||pending||status==='indisponible'&&!retry)return pending;
  status='chargement';const n=++attempt;
  pending=constructionDeadline(()=>load(constructionRetryUrl(url,n)),timeout).then(a=>{
   if(dead){a.dispose();return;}
   try{mount(a);status='blender';}catch(e){a.dispose();throw e;}
  }).catch(()=>{if(!dead)status='indisponible';}).finally(()=>{pending=undefined;});
  return pending;
 }
 return {group,site,request,sync,status:():DentAssetStatus=>({seed,model:status}),dispose(){
  if(dead)return;dead=true;status='indisponible';terrain.geometry.dispose();terrain.material.dispose();
  for(const g of owned)g.dispose();objects?.clear();model?.dispose();group.removeFromParent();group.clear();model=undefined;owned=[];
 }};
}
