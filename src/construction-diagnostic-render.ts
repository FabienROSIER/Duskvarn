import * as T from 'three';
import type {ConstructionClue} from './construction-diagnostic-presentation.ts';
const kinds=['failure','support','route','regrowth'] as const;
const colors={failure:0xffad8f,support:0xffe8a3,route:0x9bd9ef,regrowth:0xb8e4a1} as const;
/** Diagnostic glyphs only, no placement mesh, ray/collision or payment authority.
 * Four reusable LineSegments independent of the real Blender ghost. */
export function createConstructionDiagnosticDisplay(stage:T.Scene){
 const root=new T.Group();root.visible=false;root.name='a6-construction-clues';
 const lines=Object.fromEntries(kinds.map(k=>{
  const line=new T.LineSegments(new T.BufferGeometry(),new T.LineBasicMaterial({color:colors[k],depthWrite:false}));line.name='a6-'+k;line.renderOrder=8;line.frustumCulled=false;root.add(line);return [k,line];
 })) as Record<typeof kinds[number],T.LineSegments<T.BufferGeometry,T.LineBasicMaterial>>;
 let previous='',dead=false,facts:readonly ConstructionClue[]=[],drawn:readonly ConstructionClue[]=[];
 function reflect(clues:readonly ConstructionClue[],ground:(x:number,z:number)=>number){
  if(dead)return;const positions=clues.flatMap(c=>{const h=c.y??ground(c.point.x,c.point.z);return Number.isFinite(c.point.x+c.point.z+h)?[{...c,h:Math.max(.08,h+.08)}]:[];});
  const key=JSON.stringify(positions);root.visible=positions.length>0;if(root.visible){if(root.parent!==stage)stage.add(root);}else root.removeFromParent();if(key===previous)return;previous=key;drawn=[];facts=positions.map(({h,...c})=>({...c,point:{...c.point}}));
  for(const k of kinds){
   const coords:number[]=[],segment=(a:number[],b:number[])=>coords.push(...a,...b);
   for(const c of positions.filter(q=>q.kind===k)){
    const {x,z}=c.point,y=c.h,r=k==='failure'?.24:k==='route'?.16:.18;
    if(c.polygon?.length){for(let i=0;i<c.polygon.length;i++){const a=c.polygon[i],b=c.polygon[(i+1)%c.polygon.length];segment([a.x,y,a.z],[b.x,y,b.z]);}}
    else if(k==='failure'){segment([x-r,y,z-r],[x+r,y,z+r]);segment([x-r,y,z+r],[x+r,y,z-r]);}
    else if(k==='route'){segment([x-r,y,z],[x,y,z-r]);segment([x,y,z-r],[x+r,y,z]);segment([x+r,y,z],[x,y,z+r]);segment([x,y,z+r],[x-r,y,z]);segment([x,y,z],[x,y+.23,z]);}
    else{for(let i=0,n=k==='support'?4:12;i<n;i++){const a=i*2*Math.PI/n,b=(i+1)*2*Math.PI/n;segment([x+r*Math.cos(a),y,z+r*Math.sin(a)],[x+r*Math.cos(b),y,z+r*Math.sin(b)]);}}
   }
   const line=lines[k];line.geometry.dispose();line.geometry=new T.BufferGeometry();line.geometry.setAttribute('position',new T.Float32BufferAttribute(coords,3));line.visible=coords.length>0;
  }
 }
 function beginFrame(renderer:T.WebGLRenderer,camera:T.Camera){
  drawn=[];const stamp=previous,expected=Object.values(lines).filter(l=>l.visible),seen=new Set<T.LineSegments>();
  if(dead||!root.visible||root.parent!==stage||!expected.length)return (_drawn:boolean)=>{};
  const callbacks=expected.map(line=>({line,after:line.onAfterRender,geometry:line.geometry,material:line.material}));
  for(const {line,after,geometry,material} of callbacks)line.onAfterRender=function(...args){after.apply(this,args);if(args[0]===renderer&&args[1]===stage&&args[2]===camera&&args[3]===geometry&&args[4]===material&&line.visible&&root.visible)seen.add(line);};
  let ended=false;return (rendered:boolean)=>{if(ended)return;ended=true;for(const {line,after} of callbacks)line.onAfterRender=after;
   if(rendered&&!dead&&root.visible&&previous===stamp&&seen.size===expected.length)drawn=facts;};
 }
 return {reflect,beginFrame,drawnClues:()=>drawn,clear(){root.visible=false;root.removeFromParent();drawn=[];},dispose(){if(dead)return;dead=true;drawn=[];root.removeFromParent();for(const line of Object.values(lines)){line.geometry.dispose();line.material.dispose();}}};
}
