import {BufferGeometry,Float32BufferAttribute,Uint16BufferAttribute} from 'three';
import {winchBaked} from './treuil-rivage-baked-data.ts';

// Octets du GLB original, pas des primitives reconstruites ; lecture LE explicite.
const buffer=(data:string)=>Uint8Array.from(atob(data),c=>c.charCodeAt(0)).buffer;
function floats(data:string){const view=new DataView(buffer(data));return Float32Array.from({length:view.byteLength/4},(_,i)=>view.getFloat32(i*4,true));}
function shorts(data:string){const view=new DataView(buffer(data));return Uint16Array.from({length:view.byteLength/2},(_,i)=>view.getUint16(i*2,true));}
function part(d:{POSITION:string;NORMAL:string;COLOR_0:string;INDEX:string}){
 const g=new BufferGeometry();
 g.setAttribute('position',new Float32BufferAttribute(floats(d.POSITION),3));
 g.setAttribute('normal',new Float32BufferAttribute(floats(d.NORMAL),3));
 g.setAttribute('color',new Uint16BufferAttribute(shorts(d.COLOR_0),4,true));
 g.setIndex(new Uint16BufferAttribute(shorts(d.INDEX),1));g.computeBoundingSphere();return g;
}
export function makeWinchRivage(){return {winch:part(winchBaked.winch),sail:part(winchBaked.sail),cargo:part(winchBaked.cargo)};}
