/** CPU-only GLTF image shim: reads real embedded image bytes, their SHA and header dimensions.
 * It does not decode pixels or claim a WebGL texture/render result. */
import {createHash} from 'node:crypto';
function dimensions(b:Buffer){
 if(b.subarray(0,8).equals(Buffer.from([137,80,78,71,13,10,26,10])))return [b.readUInt32BE(16),b.readUInt32BE(20)] as const;
 if(b[0]!==255||b[1]!==216)throw Error('CPU shim expects embedded PNG/JPEG');
 for(let p=2;p+7<b.length;){if(b[p]!==255)throw Error('JPEG segment');while(b[p]===255)p++;const marker=b[p++]!;const n=b.readUInt16BE(p);
  if([0xc0,0xc1,0xc2,0xc3,0xc5,0xc6,0xc7,0xc9,0xca,0xcb,0xcd,0xce,0xcf].includes(marker))return [b.readUInt16BE(p+5),b.readUInt16BE(p+3)] as const;
  if(n<2)throw Error('JPEG length');p+=n;
 }throw Error('JPEG dimensions absent');
}
export function installAlpineImageShim(){
 const g=globalThis as any,names=['self','createImageBitmap','ImageBitmap','ProgressEvent'],old=new Map(names.map(n=>[n,Object.getOwnPropertyDescriptor(g,n)]));
 const images:{sha256:string;size:readonly [number,number];closed:number}[]=[];
 type Deferred={started:()=>void;wait:Promise<void>};let next:Deferred|null=null;
 class CPUImageBitmap{width:number;height:number;readonly record:typeof images[number];constructor(record:typeof images[number]){this.record=record;this.width=record.size[0];this.height=record.size[1];}close(){this.record.closed++;}}
 const set=(n:string,value:any)=>Object.defineProperty(g,n,{configurable:true,writable:true,value});
 set('self',g);set('ImageBitmap',CPUImageBitmap);set('ProgressEvent',g.ProgressEvent??class extends Event{constructor(t:string,i?:object){super(t);Object.assign(this,i);}});
 set('createImageBitmap',async(blob:Blob)=>{const b=Buffer.from(await blob.arrayBuffer()),r={sha256:createHash('sha256').update(b).digest('hex'),size:dimensions(b),closed:0};images.push(r);
  if(next){const d=next;next=null;d.started();await d.wait;}return new CPUImageBitmap(r);});
 return {images,deferNext(){let started!:()=>void,release!:()=>void;const reached=new Promise<void>(r=>started=r),wait=new Promise<void>(r=>release=r);next={started,wait};return {reached,release};},restore(){for(const [n,p] of old)if(p)Object.defineProperty(g,n,p);else Reflect.deleteProperty(g,n);}};
}
