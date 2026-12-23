import {readFile} from 'node:fs/promises';import {makeCalcaireBlender} from '../src/calcaire-blender.ts';
export const calcaireBytes=await readFile(new URL('../src/assets/calcaire-detache.glb',import.meta.url));
export const calcaireUrl='data:model/gltf-binary;base64,'+calcaireBytes.toString('base64');
/** Node decodes the real GLB/mesh/UV. Only browser image decoding is stubbed. */
export async function calcaireTexture<T>(f:()=>Promise<T>){const g=globalThis as any,previous={self:g.self,createImageBitmap:g.createImageBitmap,ProgressEvent:g.ProgressEvent};g.self=g;g.createImageBitmap=async()=>({width:512,height:256});g.ProgressEvent??=class extends Event{constructor(type:string,init?:object){super(type);Object.assign(this,init);}};try{return await f();}finally{for(const k of Object.keys(previous))if((previous as any)[k]===undefined)delete g[k];else g[k]=(previous as any)[k];}}
export const loadCalcaire=()=>calcaireTexture(()=>makeCalcaireBlender(calcaireUrl));
