import {BufferAttribute,BufferGeometry,DataTexture,MeshBasicMaterial,Mesh,RGBAFormat,SRGBColorSpace,LinearFilter,LinearMipmapLinearFilter,DoubleSide,Matrix4,Quaternion,Vector3,Euler} from 'three';
import {mergeGeometries} from 'three/addons/utils/BufferGeometryUtils.js';
import {data,rgba} from './amers-optiques-data.ts';
import type {NavigationMap} from './navigation.ts';
type Piece=keyof typeof data;
const decode=(b64:string)=>Uint8Array.from(atob(b64),c=>c.charCodeAt(0));
/** Exact authored GLB data, synchronously decoded; no primitive during network failure. */
export function makeMaritimeOpticsParts(){
 const parts={} as Record<Piece,BufferGeometry>;
 for(const name of Object.keys(data) as Piece[]){
  const geometry=new BufferGeometry();
  for(const [key,[component,size,b64]] of Object.entries(data[name])){
   const bytes=decode(b64),array=component===5126?new Float32Array(bytes.buffer):new Uint16Array(bytes.buffer);
   const attribute=new BufferAttribute(array,size);
   if(key==='index')geometry.setIndex(attribute);else geometry.setAttribute(({POSITION:'position',NORMAL:'normal',TEXCOORD_0:'uv'} as Record<string,string>)[key]!,attribute);
  }
  parts[name]=geometry;
 }
 const atlas=new DataTexture(decode(rgba),128,128,RGBAFormat);
 atlas.colorSpace=SRGBColorSpace;atlas.magFilter=LinearFilter;atlas.minFilter=LinearMipmapLinearFilter;atlas.generateMipmaps=true;atlas.needsUpdate=true;
 // The same historically constant luminous role, now carrying the painted Blender atlas.
 const material=new MeshBasicMaterial({map:atlas,side:DoubleSide});
 return {parts,material};
}
export function maritimeOpticsPlacements(chart:NavigationMap){
 const placements:{part:Piece;matrix:Matrix4}[]=[];
 const pose=(part:Piece,x:number,y:number,z:number,sx:number,sy:number,sz:number,ry:number,rz:number)=>placements.push({part,matrix:new Matrix4().compose(new Vector3(x,y,z),new Quaternion().setFromEuler(new Euler(0,ry,rz)),new Vector3(sx,sy,sz))});
 const dock=chart.docks.shoal,bearing=dock.departHeading,sn=Math.sin(bearing),cs=Math.cos(bearing);
 for(const sign of [-1,1]){
  const seaward=1.53+sign*.56,x=dock.berth.x+sn*seaward+cs*1.29*sign,z=dock.berth.z+cs*seaward-sn*1.29*sign;
  pose('VerreAmbre',x,2.23,z,.60,.52,.49,bearing,.13*sign);
  pose('BagueFeu',x,1.69,z,.66,.14,.40,bearing,.13*sign);
 }
 for(const [name,route] of Object.entries(chart.routes))for(const b of route){
  if(name==='chenal')for(let i=0;i<3;i++){
   const a=.27+i*Math.PI*2/3,dx=Math.cos(a),dz=Math.sin(a),from=new Vector3(b.x+dx*.44,1.92,b.z+dz*.44),to=new Vector3(b.x+dx*.80,2.58,b.z+dz*.80),axis=to.clone().sub(from);
   placements.push({part:'EmboutFourche',matrix:new Matrix4().compose(from.clone().lerp(to,.5),new Quaternion().setFromUnitVectors(new Vector3(0,1,0),axis.clone().normalize()),new Vector3(.27,axis.length(),.27))});
  }else pose('LosangeDore',b.x,2.07,b.z,.30,.335,.30,.785,.02);
 }
 return placements;
}
export function makeMaritimeOptics(chart:NavigationMap){
 const {parts,material}=makeMaritimeOpticsParts();
 const instances=maritimeOpticsPlacements(chart).map(({part,matrix})=>parts[part].clone().applyMatrix4(matrix));
 const geometry=mergeGeometries(instances);
 for(const g of [...instances,...Object.values(parts)])g.dispose();
 if(!geometry){material.map?.dispose();material.dispose();throw Error('Optiques maritimes : maillages incompatibles');}
 geometry.computeBoundingSphere();const result=new Mesh(geometry,material);result.name='Optiques maritimes Blender';result.raycast=()=>{};return result;
}
