import * as T from 'three';

export type ChalkVisualMark=Readonly<{x:number;z:number;a:number}>;
export type ChalkGround=(x:number,z:number)=>number;
// A cross and short asymmetric tip. The +X arm follows the same planar angle as an ouvrage.
const STROKES=[ [-.35,0,.43,0],[-.10,-.29,-.10,.29],[.22,-.16,.43,0],[.22,.16,.43,0] ] as const;
const colours=[new T.Color(0x514735),new T.Color(0xfff9e4)];
const MAX_MARKS=128;
export function chalkGeometry(marks:readonly ChalkVisualMark[],ground:ChalkGround):T.BufferGeometry {
 const positions:number[]=[],colors:number[]=[];
 let rendered=0;
 for(const mark of marks.slice(0,MAX_MARKS)){
  if(!Number.isFinite(mark.x+mark.z+mark.a))continue;
  const sin=Math.sin(mark.a),cos=Math.cos(mark.a);
  const local:number[]=[],tones:number[]=[];
  let dry=true;
  function vertex(x:number,z:number,layer:number){
   const wx=mark.x+x*cos-z*sin,wz=mark.z+x*sin+z*cos,h=ground(wx,wz);
   if(!Number.isFinite(h)||h<.36){dry=false;return;}
   local.push(wx,h+.045+layer*.008,wz);
   tones.push(...colours[layer].toArray());
  }
  // Subdivide every stroke so the small marking follows the ground instead of bridging a slope.
  for(let layer=0;layer<2;layer++)for(const [x0,z0,x1,z1] of STROKES){
   const dx=x1-x0,dz=z1-z0,length=Math.hypot(dx,dz),n=Math.ceil(length/.18);
   const half=layer?.075:.130,rx=dz/length*half,rz=-dx/length*half;
   for(let i=0;i<n;i++){
    const ax=x0+dx*i/n,az=z0+dz*i/n,bx=x0+dx*(i+1)/n,bz=z0+dz*(i+1)/n;
    vertex(ax-rx,az-rz,layer);vertex(ax+rx,az+rz,layer);vertex(bx+rx,bz+rz,layer);
    vertex(ax-rx,az-rz,layer);vertex(bx+rx,bz+rz,layer);vertex(bx-rx,bz-rz,layer);
   }
  }
  if(dry){positions.push(...local);colors.push(...tones);rendered++;}
 }
 const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(positions,3));
 g.setAttribute('color',new T.Float32BufferAttribute(colors,3));g.computeVertexNormals();
 g.userData.markCount=rendered;return g;
}

/** One batched decal mesh, invalidated only by a real list or ground-key change. */
export function createChalkBatch(stage:T.Object3D){
 const mesh=new T.Mesh(chalkGeometry([],()=>0),new T.MeshStandardMaterial({vertexColors:true,roughness:1,side:T.DoubleSide,polygonOffset:true,polygonOffsetFactor:-1,polygonOffsetUnits:-2}));
 mesh.name='Traits de craie';mesh.visible=false;stage.add(mesh);
 let previousKey='',previous:ChalkVisualMark[]=[],dead=false;
 return {set(marks:readonly ChalkVisualMark[],ground:ChalkGround,key:string):number{
   if(dead)return 0;
   if(key===previousKey&&previous.length===marks.length&&previous.every((m,i)=>m.x===marks[i].x&&m.z===marks[i].z&&m.a===marks[i].a))return mesh.geometry.userData.markCount;
   if(!marks.length&&!previous.length){previousKey=key;return 0;}
   const g=chalkGeometry(marks,ground);mesh.geometry.dispose();mesh.geometry=g;
   mesh.visible=g.getAttribute('position').count>0;
   previous=marks.map(({x,z,a})=>({x,z,a}));previousKey=key;return g.userData.markCount;
  },dispose(){if(dead)return;dead=true;mesh.removeFromParent();mesh.geometry.dispose();mesh.material.dispose();}};
}
