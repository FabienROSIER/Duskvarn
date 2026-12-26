/** Discrete native visual seating. World economy and legacy save format remain
 * unchanged. Coordinates measured on the public Blender I and II foot meshes. */
export type BenchPose={x:number;z:number;a:number};
export type BenchTerrain=(x:number,z:number)=>number;
type V={x:number;y:number;z:number};
const norm=(v:V):V=>{const d=Math.hypot(v.x,v.y,v.z);return {x:v.x/d,y:v.y/d,z:v.z/d};};
const dot=(a:V,b:V)=>a.x*b.x+a.y*b.y+a.z*b.z;
const cross=(a:V,b:V):V=>({x:a.y*b.z-a.z*b.y,y:a.z*b.x-a.x*b.z,z:a.x*b.y-a.y*b.x});
export const BENCH_FEET=Object.freeze([
 {x:-.75985813,z:-.34954336,bottom:-.11685815},
 {x:-.76106364,z:.34931570,bottom:-.11794922},
 {x:.75851630,z:-.34781290,bottom:-.11693474},
 {x:.76198720,z:.34832823,bottom:-.11761703}
].map(f=>Object.freeze(f)));
export type BenchAssise={id:number;x:number;z:number;padY:number;legBottom:number;right:V;up:V;forward:V;maxGap:number;moduleY:number|null;lengthIndex:number|null;padHeight:.056|.108};
export type BenchAssisePlan={ok:true;feet:readonly BenchAssise[]}|{ok:false;why:string};
const fail=(why:string):BenchAssisePlan=>({ok:false,why});
const PADS=[.056,.108] as const;
const samples=(halfX:number,halfZ:number)=>[-1,-.5,0,.5,1].flatMap(a=>[-1,-.5,0,.5,1].map(b=>[a*halfX,b*halfZ] as const));
export function planBenchAssises(p:BenchPose,base:number,terrain:BenchTerrain):BenchAssisePlan{
 if(![p.x,p.z,p.a,base].every(Number.isFinite))return fail('Assise invalide.');
 const c=Math.cos(p.a),s=Math.sin(p.a),feet:BenchAssise[]=[];
 for(const [id,f] of BENCH_FEET.entries()){
  const x=p.x+c*f.x+s*f.z,z=p.z-s*f.x+c*f.z,g=terrain(x,z),legBottom=base+f.bottom;
  if(!Number.isFinite(g))return fail('Terrain invalide.');
  if(legBottom-g<=.004)continue;
  const h=.07,hs=[terrain(x-h,z),terrain(x+h,z),terrain(x,z-h),terrain(x,z+h)];if(!hs.every(Number.isFinite))return fail('Terrain invalide.');
  const sx=(hs[1]-hs[0])/(2*h),sz=(hs[3]-hs[2])/(2*h),up=norm({x:-sx,y:1,z:-sz}),yaw={x:c,y:0,z:-s},d=dot(yaw,up),right=norm({x:yaw.x-up.x*d,y:-up.y*d,z:yaw.z-up.z*d}),forward=cross(right,up);
  // Rigid pad underside plane is raised only enough to avoid punching through
  // the measured native terrain. Use the actual lower footprint of the GLB.
  const residuals=samples(.084,.073).map(([u,v])=>terrain(x+right.x*u+forward.x*v,z+right.z*u+forward.z*v)-right.y*u-forward.y*v);
  if(!residuals.every(Number.isFinite))return fail('Terrain invalide.');
  const padY=Math.max(...residuals),maxGap=padY-Math.min(...residuals);
  if(maxGap>.012)return fail('Le terrain est trop irrégulier pour une assise rigide.');
  // The actual authored top is offset along its normal; a vertical module
  // seats a few millimetres into the upper surface, not into the soil.
  const soil=samples(.074,.066).map(([u,v])=>terrain(x+c*u+s*v,z-s*u+c*v));
  if(!soil.every(Number.isFinite))return fail('Terrain invalide.');
  let choice:{padHeight:.056|.108;moduleY:number|null;lengthIndex:number|null}|undefined;
  for(const padHeight of PADS){
   const moduleTop=samples(.074,.066).map(([u,v])=>padY+padHeight/up.y+sx*(c*u+s*v)+sz*(-s*u+c*v));
   const topMin=Math.min(...moduleTop),topMax=Math.max(...moduleTop);
   if(legBottom<=topMin+.004){choice={padHeight,moduleY:null,lengthIndex:null};break;}
   const moduleY=topMin-.006;
   if(moduleY<Math.max(...soil)-.001||topMax-moduleY>padHeight/up.y+.008)continue;
   const lengthIndex=Math.max(0,Math.ceil((legBottom+.008-moduleY-.04)/.02-1e-8));
   if(lengthIndex>40)continue;
   choice={padHeight,moduleY,lengthIndex};break;
  }
  if(!choice)return fail('Pente trop forte pour cette assise.');
  feet.push(Object.freeze({id,x,z,padY,legBottom,right:Object.freeze(right),up:Object.freeze(up),forward:Object.freeze(forward),maxGap,...choice}));
 }
 return {ok:true,feet:Object.freeze(feet)};
}
export function benchNeedsAssises(p:BenchPose,base:number,terrain:BenchTerrain){
 const c=Math.cos(p.a),s=Math.sin(p.a);
 return BENCH_FEET.some(f=>base+f.bottom-terrain(p.x+c*f.x+s*f.z,p.z-s*f.x+c*f.z)>.004);
}
export function benchAssisePoseKey(p:BenchPose,base:number){return JSON.stringify([p.x,p.z,p.a,base]);}
