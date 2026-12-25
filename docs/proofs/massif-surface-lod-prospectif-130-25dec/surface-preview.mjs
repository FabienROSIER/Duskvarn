/** Analytical prospective material swatch on the same native terrain rays.
 * This is NOT a screenshot, shader implementation or final texture; no prop/geometry change.
 * Final proposal is original Blender-baked material swatches, reviewed separately. */
import * as T from '../dusk-massif-overview-lab-25dec/node_modules/three/build/three.module.js';
import {readFileSync} from 'node:fs';import {readNativeMassifCampSave} from '../dusk-massif-overview-lab-25dec/src/expedition-save.ts';import {presentationNativeMassif} from '../dusk-massif-overview-lab-25dec/src/expedition-massif.ts';import {makeAlpineTerrainLayer} from '../dusk-massif-overview-lab-25dec/src/massif-native-terrain.ts';
const root=new URL('../dusk-massif-overview-lab-25dec/',import.meta.url),j=JSON.parse(readFileSync(new URL('../dusk-massif-overview-proof-25dec/browser/overview-gear.json',import.meta.url))),cases=[];
function all(s){for(const sp of s.specs??[])cases.push(JSON.parse(Buffer.from(sp.tests[0].results[0].attachments[0].body,'base64')));for(const v of s.suites??[])all(v);}j.suites.forEach(all);
const fixture=JSON.parse(readFileSync(new URL('experiments/massif-native-render/fixtures.json',root),'utf8')),out={};const ray=new T.Raycaster(),saturate=x=>Math.max(0,Math.min(1,x)),smooth=(x,a,b)=>{const t=saturate((x-a)/(b-a));return t*t*(3-2*t)},lum=q=>q.x*.2126+q.y*.7152+q.z*.0722;
const light=new T.Vector3(-25,35,37).normalize(),TAU=Math.PI*2;
// Offline conceptual tileable fields, not code proposed for runtime. Use broader
// irregular strata instead of the repetitive initial wave/cloth motif.
const fract=x=>x-Math.floor(x),hash=(x,z)=>{let h=Math.imul(x,374761393)+Math.imul(z,668265263)|0;h=Math.imul(h^(h>>>13),1274126177);return ((h^(h>>>16))>>>0)/4294967295};
function noise(u,v,nx,nz){const x=fract(u)*nx,z=fract(v)*nz,ix=Math.floor(x),iz=Math.floor(z),fx=smooth(x-ix,0,1),fz=smooth(z-iz,0,1);const h=(a,b)=>hash((a+nx)%nx,(b+nz)%nz);return T.MathUtils.lerp(T.MathUtils.lerp(h(ix,iz),h(ix+1,iz),fx),T.MathUtils.lerp(h(ix,iz+1),h(ix+1,iz+1),fx),fz);}
function sample(x,z,kind){
 const u=x/16,v=z/16,macro=noise(u,v,5,5),fine=noise(u,v,41,43),middle=noise(u+v,v,15,18);
 if(kind==='snow'){const drift=noise(u+v+.06*(macro-.5),v+.04*(macro-.5),7,15);return 1+.08*(drift-.5)+.055*(middle-.5)+.09*(fine-.5);}
 const warp=noise(u,v,4,5)-.5,strata=noise(u+v+.075*warp,v-.05*warp,5,19),breaks=noise(u,v,10,9);
 const seam=smooth(strata,.68,.91)*smooth(breaks,.30,.72);
 return 1+.13*(macro-.5)+.17*(strata-.5)+.075*(fine-.5)-.065*seam+.01;
}
const rgba=q=>{const c=new T.Color(q.x,q.y,q.z);return c.getHexString().match(/../g).map(x=>parseInt(x,16));}
function handle(key,rec,s,nx,ny){
 const v=presentationNativeMassif(s),layer=makeAlpineTerrainLayer(v.site,'massif');layer.sync(v.player,35);layer.group.updateMatrixWorld(true);const c=new T.OrthographicCamera();c.projectionMatrix.fromArray(rec.view.projection);c.projectionMatrixInverse.copy(c.projectionMatrix).invert();c.matrixWorldInverse.fromArray(rec.view.inverse);c.matrixWorld.copy(c.matrixWorldInverse).invert();
 const baseline=[],candidate=[],factors=[];let hits=0;
 for(let iy=0;iy<ny;iy++)for(let ix=0;ix<nx;ix++){
  ray.setFromCamera(new T.Vector2((ix+.5)/nx*2-1,1-(iy+.5)/ny*2),c);const hit=ray.intersectObject(layer.group,true)[0];if(!hit){baseline.push([20,36,44]);candidate.push([20,36,44]);continue;}hits++;
  const g=hit.object.geometry,ps=g.getAttribute('position'),ns=g.getAttribute('normal'),cols=g.getAttribute('color'),f=hit.face,ids=[f.a,f.b,f.c],tri=ids.map(i=>new T.Vector3().fromBufferAttribute(ps,i)),w=new T.Triangle(...tri).getBarycoord(hit.point,new T.Vector3()),blend=a=>ids.reduce((acc,id,i)=>acc.add(new T.Vector3().fromBufferAttribute(a,id).multiplyScalar(w.getComponent(i))),new T.Vector3());
  const col=blend(cols),n=blend(ns).normalize(),shade=.74+.32*Math.max(0,n.dot(light)),snow=smooth(lum(col),.21,.60),p=hit.point,m=T.MathUtils.lerp(sample(p.x,p.z,'rock'),sample(p.x,p.z,'snow'),snow);factors.push(m);
  baseline.push(rgba(col.clone().multiplyScalar(shade)));candidate.push(rgba(col.clone().multiplyScalar(shade*m)));
 }
 out[key]={nx,ny,hits,baseline,candidate,factor:{min:Math.min(...factors),max:Math.max(...factors),mean:factors.reduce((a,b)=>a+b,0)/factors.length}};layer.dispose();
}
let s=readNativeMassifCampSave(fixture['317-camp']).session;handle('campWide',cases[0].b,s,176,115);
const {walkPreharvest}=await import('../dusk-massif-overview-lab-25dec/experiments/alpine-overview-130/preharvest.ts');s=readNativeMassifCampSave(fixture['317-quay']).session;walkPreharvest(s);handle('combePortrait',cases[1].b,s,104,189);
const swatches={};for(const kind of ['snow','rock']){const w=160,h=160,arr=[],factors=[];for(let iy=0;iy<h;iy++)for(let ix=0;ix<w;ix++){const f=sample(ix/w*16,iy/h*16,kind);factors.push(f);const c=new T.Color(kind==='snow'?0xd9e6ef:0x687278);arr.push(rgba(new T.Vector3(c.r*f,c.g*f,c.b*f)));}swatches[kind]={w,h,arr,min:Math.min(...factors),max:Math.max(...factors),mean:factors.reduce((a,b)=>a+b,0)/factors.length};}
out.swatches=swatches;out.policy={notRenderer:true,geometryUnchanged:true,source:'970ef3cb360c14f38376c0125fd852e3c28d6f37',receipt:'03e3f6eabc1c8e444c82de18536d4878081fd82c',grid:'same native ray geometry, directionally shaded approximate linear pigment, prospective multiplicative material patterns tile16m (not authored assets yet)'};
console.log(JSON.stringify(out));
