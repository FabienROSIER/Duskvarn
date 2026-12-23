/** Prior art bug: old native visual roof transforms can protrude through moving caisson; no gameplay or runtime changed. */
import fs from 'node:fs';import{siteCite}from'../../../src/cite.ts';
const f=fs.readFileSync(new URL('HalleCite.glb',import.meta.url)),l=f.readUInt32LE(12),g=JSON.parse(f.subarray(20,20+l).toString()),bin=f.subarray(28+l);
const node=g.nodes.find(n=>n.name==='CiteToitNoye'),a=g.accessors[g.meshes[node.mesh].primitives[0].attributes.POSITION],v=g.bufferViews[a.bufferView],o=(v.byteOffset??0)+(a.byteOffset??0),stride=v.byteStride??12;
const ps=Array.from({length:a.count},(_,i)=>[bin.readFloatLE(o+i*stride),bin.readFloatLE(o+i*stride+4),bin.readFloatLE(o+i*stride+8)]);
const report=[];
for(const seed of [42,317,118]){const site=siteCite(seed);for(const phase of ['flottant','essai-ponton','essai-terrasses','ponton','terrasses']){
 const where=phase==='flottant'?site.flotte:site.caisson[phase.replace('essai-','')],ca=phase.includes('terrasses')?Math.PI/2:0,cy=phase==='ponton'?.925:phase==='terrasses'?1.55:.05;
 const ro=[[34.8,-.25,14.2*site.sign,Math.PI/4],[36.3,-.25,15.77*site.sign,Math.PI/4],[38.8,-.25,15.66*site.sign,Math.PI/4],[45.45,.25,-6.4,.53]];
 const counts=ro.map(([x,y,z,angle],i)=>{
  let sx=i===3?1.46:1,sy=i===3?.63:1,sz=i===3?1.17:1;const c=Math.cos(angle),s=Math.sin(angle)
  return ps.filter(([px,py,pz])=>{if(y+py*sy<=cy+.415+1e-5)return false;const wx=x+px*sx*c+pz*sz*s,wz=z-px*sx*s+pz*sz*c;const dx=wx-where.x,dz=wz-where.z;const xx=dx*Math.cos(ca)-dz*Math.sin(ca),zz=dx*Math.sin(ca)+dz*Math.cos(ca);return Math.abs(xx)<3.885&&Math.abs(zz)<1.21;}).length;
 });
 report.push({seed,phase,aboveDeckInside:counts,nativeAllHidden:phase==='terrasses'});
}}
fs.writeFileSync(new URL('chevauchements.json',import.meta.url),JSON.stringify(report,null,2));console.log(report);
