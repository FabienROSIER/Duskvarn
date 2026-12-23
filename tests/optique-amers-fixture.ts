import {readFile} from 'node:fs/promises';import * as T from 'three';import {GLTFLoader} from 'three/addons/loaders/GLTFLoader.js';
import {makeOptiqueAmers} from '../src/optique-amers.ts';
export async function actualAmerModels(){const g=globalThis as any,previous={createImageBitmap:g.createImageBitmap,self:g.self,ProgressEvent:g.ProgressEvent};if(!g.ProgressEvent)g.ProgressEvent=class extends Event {constructor(type:string,init?:object){super(type);Object.assign(this,init);}};g.self=g;g.createImageBitmap=async()=>({width:256,height:256});try{
 const frameRaw=await readFile(new URL('../src/assets/rivage.glb',import.meta.url));const {scene}=await new GLTFLoader().parseAsync(Uint8Array.from(frameRaw).buffer,'');const frame=(scene.getObjectByName('lantern') as T.Mesh).geometry;
 const bytes=await readFile(new URL('../src/assets/optique-amers.glb',import.meta.url));const optic=await makeOptiqueAmers('data:model/gltf-binary;base64,'+bytes.toString('base64'));return {frame,optic};
 }finally{for(const key of Object.keys(previous))if((previous as any)[key]===undefined)delete g[key];else g[key]=(previous as any)[key];}
}
