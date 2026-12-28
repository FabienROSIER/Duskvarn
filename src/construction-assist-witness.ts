import * as T from 'three';
type Part={mesh:T.Mesh;geometry:T.BufferGeometry;material:T.Material|T.Material[];parent:T.Object3D|null;matrix:number[]};
type Frame={owner:object;key:object;root:T.Object3D;matrix:number[];parts:Part[]};
const matrix=(o:T.Object3D)=>{o.updateWorldMatrix(true,false);return [...o.matrixWorld.elements];};
const same=(a:number[],b:number[])=>a.length===b.length&&a.every((v,i)=>v===b[i]);
const visible=(o:T.Object3D,root:T.Object3D)=>{for(let p:T.Object3D|null=o;p;p=p.parent){if(!p.visible)return false;if(p===root)return true;}return false;};
/** The caller supplies authenticated native ghost meshes, never the diagnostic
 * glyph. A view witness is not a placement/payment authority. */
export function createConstructionAssistWitness(stage:T.Scene){
 let frame:Frame|undefined;
 const clear=()=>{frame=undefined;};
 function exact(f:Frame,owner:object,key:object,root:T.Object3D,parts:readonly T.Mesh[]){
  return f.owner===owner&&f.key===key&&f.root===root&&root.parent===stage&&visible(root,stage)&&same(f.matrix,matrix(root))&&parts.length===f.parts.length&&f.parts.every((p,i)=>p.mesh===parts[i]&&p.mesh.parent===p.parent&&p.mesh.geometry===p.geometry&&p.mesh.material===p.material&&visible(p.mesh,root)&&same(p.matrix,matrix(p.mesh)));
 }
 function begin(owner:object,key:object,root:T.Object3D,parts:readonly T.Mesh[],renderer:T.WebGLRenderer,camera:T.Camera){
  clear();if(!parts.length||new Set(parts).size!==parts.length||root.parent!==stage||!visible(root,stage)||parts.some(p=>!visible(p,root)))return ()=>false;
  const candidate:Frame={owner,key,root,matrix:matrix(root),parts:parts.map(mesh=>({mesh,geometry:mesh.geometry,material:mesh.material,parent:mesh.parent,matrix:matrix(mesh)}))};
  const seen=new Set<T.Mesh>(),callbacks=candidate.parts.map(p=>({p,after:p.mesh.onAfterRender}));
  for(const {p,after} of callbacks)p.mesh.onAfterRender=function(...args){after.apply(this,args);if(args[0]===renderer&&args[1]===stage&&args[2]===camera&&args[3]===p.geometry&&args[4]===p.material&&visible(p.mesh,root))seen.add(p.mesh);};
  let ended=false;return (drawn:boolean,unobscured:boolean)=>{
   if(ended)return false;ended=true;for(const {p,after} of callbacks)p.mesh.onAfterRender=after;
   if(!drawn||!unobscured||seen.size!==parts.length||!exact(candidate,owner,key,root,parts))return false;
   frame=candidate;return true;
  };
 }
 return {clear,begin,ready:(owner:object,key:object,root:T.Object3D,parts:readonly T.Mesh[])=>!!frame&&exact(frame,owner,key,root,parts)};
}
