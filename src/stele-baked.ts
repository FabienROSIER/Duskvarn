import {BufferGeometry,Float32BufferAttribute,Uint16BufferAttribute} from 'three';
import {steleBaked} from './stele-baked-data.ts';

// Décode les octets GLB, pas un modèle généré par le moteur. Lecture LE explicite.
const buffer=(data:string)=>Uint8Array.from(atob(data),c=>c.charCodeAt(0)).buffer;
function floats(data:string){const view=new DataView(buffer(data));return Float32Array.from({length:view.byteLength/4},(_,i)=>view.getFloat32(i*4,true));}
function shorts(data:string){const view=new DataView(buffer(data));return Uint16Array.from({length:view.byteLength/2},(_,i)=>view.getUint16(i*2,true));}
export function makeStele(){
 const g=new BufferGeometry();
 g.setAttribute('position',new Float32BufferAttribute(floats(steleBaked.POSITION),3));
 g.setAttribute('normal',new Float32BufferAttribute(floats(steleBaked.NORMAL),3));
 g.setAttribute('color',new Uint16BufferAttribute(shorts(steleBaked.COLOR_0),4,true));
 g.setIndex(new Uint16BufferAttribute(shorts(steleBaked.INDEX),1));
 g.computeBoundingSphere();return g;
}
