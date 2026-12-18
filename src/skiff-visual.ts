import * as T from 'three';
import {mergeGeometries} from 'three/addons/utils/BufferGeometryUtils.js';

const S=[[-1.68,.09,.43],[-1.40,.43,.30],[-.96,.68,.26],[-.36,.78,.26],[.43,.78,.28],[1.02,.61,.32],[1.48,.37,.45],[1.87,.018,.68]] as const;
const color=new T.Color();
const timber=0x9b7751,bronze=0xd4a15f,wetOak=0x44332b,seaglass=0x427e7d;
const clay=new T.MeshStandardMaterial({vertexColors:true,roughness:.88,flatShading:true,side:T.DoubleSide});
function tinted(g:T.BufferGeometry,hex:number){
 const result=g.index?g.toNonIndexed():g;
 if(g!==result)g.dispose();
 result.deleteAttribute('uv');
 const n=result.getAttribute('position').count,colors=new Float32Array(3*n);color.setHex(hex);
 for(let i=0;i<n;i++)color.toArray(colors,3*i);
 result.setAttribute('color',new T.BufferAttribute(colors,3));return result;
}
function block(w:number,h:number,l:number,x:number,y:number,z:number,hex:number){
 const g=new T.BoxGeometry(w,h,l);g.translate(x,y,z);return tinted(g,hex);
}
function surface(){
 const p:number[]=[],c:number[]=[];
 const tri=(a:number[],b:number[],d:number[],tone:number)=>{
  p.push(...a,...b,...d);color.setHex(tone);
  for(let i=0;i<3;i++)c.push(color.r,color.g,color.b);
 };
 const levels=[.23,.56,.78,.90,1];
 function at(i:number,j:number,side:number){
  const [z,w,h]=S[i],t=levels[j];
  return [side*w*t,h-(1-t)*(.66- .15*Math.abs(z)/2),z+(j===0?-.04:0)];
 }
 for(let i=0;i<S.length-1;i++){
  for(const sign of [-1,1])for(let j=0;j<4;j++){
   const palette=[0x554034,0x76513a,0xa06e48,seaglass];
   color.setHex(palette[j]).multiplyScalar(1+((i*5+j*3)%7-3)*.035);const shade=color.getHex();
   tri(at(i,j,sign),at(i+1,j,sign),at(i,j+1,sign),shade);
   tri(at(i,j+1,sign),at(i+1,j,sign),at(i+1,j+1,sign),shade);
  }
  tri(at(i,0,-1),at(i+1,0,-1),at(i,0,1),wetOak);
  tri(at(i,0,1),at(i+1,0,-1),at(i+1,0,1),wetOak);
  for(const side of [-1,1]){
   const a=at(i,4,side),b=at(i+1,4,side),d=[a[0]-side*.037,a[1]+.017,a[2]],f=[b[0]-side*.037,b[1]+.017,b[2]];
   tri(a,d,b,bronze);tri(d,f,b,bronze);
  }
 }
 for(const i of [0,S.length-1])for(let j=0;j<4;j++){
  tri(at(i,j,-1),at(i,j,1),at(i,j+1,1),wetOak);
  tri(at(i,j,-1),at(i,j+1,1),at(i,j+1,-1),wetOak);
 }
 const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(p,3));g.setAttribute('color',new T.Float32BufferAttribute(c,3));
 g.computeVertexNormals();return g;
}
function oar(sign:number){
 const baton=new T.CylinderGeometry(.035,.044,1.42,6);
 baton.rotateZ(sign*Math.PI/2);baton.translate(.36*sign,0,0);
 const b=new T.BufferGeometry();
 b.setAttribute('position',new T.Float32BufferAttribute([
  .94*sign,-.04,-.05, 1.10*sign,-.08,-.13,1.48*sign,-.15,-.11,
  .94*sign,-.04,-.05,1.48*sign,-.15,-.11,1.56*sign,-.18,.015,
  .94*sign,-.04,-.05,1.56*sign,-.18,.015,1.48*sign,-.15,.12,
  .94*sign,-.04,-.05,1.48*sign,-.15,.12,1.11*sign,-.10,.14
 ],3));
 b.computeVertexNormals();
 const parts=[tinted(baton,timber),tinted(b,0xa68764),block(.13,.072,.076,.88*sign,0,0,bronze)];
 const g=mergeGeometries(parts)!;for(const part of parts)part.dispose();
 const res=new T.Mesh(g,clay);res.position.set(.66*sign,.396,-.22);return res;
}
export function makeSkiff(){
 const parts=[surface()];
 for(const [z,w] of [[-1.11,.85],[-.43,1.32],[.36,1.29],[1.23,.52]]){
  parts.push(block(w,.073,.22,0,.235,z,z===-.43?0xc6a777:timber));
 }
 for(const x of [-.22,-.075,.075,.22])parts.push(block(.11,.04,2.38,x,-.06,.02,0x7d6146));
 for(const x of [-.64,.64])parts.push(block(.15,.16,.12,x,.30,-.22,wetOak));
 const hull=mergeGeometries(parts)!;for(const part of parts)part.dispose();
 const rooflessHull=new T.Mesh(hull,clay);
 const oars=[oar(-1),oar(1)];
 const group=new T.Group();group.name='Canot des grèves';group.add(rooflessHull,...oars);
 return {group,rooflessHull,oars,phase:0,lastTime:0,stroke:0};
}
export function animateSkiff(s:ReturnType<typeof makeSkiff>,t:number,speed:number,turn:number,reduced=false){
 const drive=Math.min(1,Math.abs(speed)/4),sway=reduced?0:1;
 // Integrate cadence. Multiplying absolute time by speed jumps on acceleration.
 const dt=Math.max(0,Math.min(.1,t-s.lastTime));
 s.lastTime=t;
 s.phase=(s.phase+dt*(2.65+drive*1.55)*Math.sign(speed)*sway)%(2*Math.PI);
 s.stroke=Math.sin(s.phase)*drive*sway;
 s.group.position.y=.12+sway*(Math.sin(t*1.13)*.045+Math.sin(t*1.8)*.026);
 s.group.rotation.x=reduced?0:Math.cos(t*1.35)*(.017+drive*.025);
 s.group.rotation.z=reduced?0:(Math.sin(t*1.25)*.038+Math.max(-1,Math.min(1,turn))*.07);
 s.oars.forEach((o,i)=>{
   const side=i*2-1;
   // The blade travels aft while submerged, then clears the water on return.
   o.rotation.y=side*(.14+.76*s.stroke);
   o.rotation.z=side*(.04-drive*sway*(.20+.28*Math.cos(s.phase)));
 });
}
