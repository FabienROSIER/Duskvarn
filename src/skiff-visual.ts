import * as T from 'three';
// Emplacements animés uniquement : les triangles viennent exclusivement du GLB Blender validé.
function emptyPart(){const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute([],3));return new T.Mesh(g,new T.MeshStandardMaterial());}
export function makeSkiff(){
 const rooflessHull=emptyPart();const oars=[emptyPart(),emptyPart()];
 oars.forEach((o,i)=>o.position.set((i*2-1)*.66,.396,-.22));
 const group=new T.Group();group.name='Canot des grèves';group.add(rooflessHull,...oars);group.visible=false;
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
