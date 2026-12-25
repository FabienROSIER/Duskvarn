import * as T from '../../dusk-massif-pigment-lab-25dec/node_modules/three/build/three.module.js';
import {readFileSync} from 'node:fs';
import {readNativeMassifCampSave} from '../../dusk-massif-pigment-lab-25dec/src/expedition-save.ts';
import {presentationNativeMassif} from '../../dusk-massif-pigment-lab-25dec/src/expedition-massif.ts';
import {massifIsland} from '../../dusk-massif-pigment-lab-25dec/src/massif-terrain.ts';
import {combeGeometry} from '../../dusk-massif-pigment-lab-25dec/src/expedition-massif-camp.ts';
import {makeAlpineTerrainLayer} from '../../dusk-massif-pigment-lab-25dec/src/massif-native-terrain.ts';
import {seaWeather} from '../../dusk-massif-pigment-lab-25dec/src/world.ts';
const f=JSON.parse(readFileSync(new URL('../../dusk-massif-pigment-lab-25dec/experiments/massif-native-render/fixtures.json',import.meta.url)));
const ray=new T.Raycaster(),R=(x)=>+x.toFixed(3),rng=q=>q.length?[R(Math.min(...q)),R(Math.max(...q))]:null;
const out=[];
for(const id of ['317-quay','317-harvest','317-camp','42-harvest']){
 const s=readNativeMassifCampSave(f[id]).session,v=presentationNativeMassif(s),p=v.player,site=massifIsland(s.cloches.world.seed,s.massif.profile),h=site.height(p);
 if(!site.standable(p))throw Error('fixture not standable');
 const layer=makeAlpineTerrainLayer(site,'massif');layer.sync(p,35);layer.group.updateMatrixWorld(true);
 const marks=[];for(const [i,r] of site.shelters.entries())marks.push({id:'authored refuge '+i,x:r.center.x,z:r.center.z,y:r.roofY});
 for(const n of s.massifCamp.nodes??[])if(n.left>0||n.kind!=='fibre')marks.push({...n,id:n.id+' ('+n.left+' restant)',y:site.height(n)+.6});
 for(const n of combeGeometry(site).decorative)marks.push({...n,y:site.height(n)+.6});
 // marker anchor mirrors exact static-stage rule only, no synthetic props.
 marker:for(const dx of [-3,3,-2.5,2.5,-4,4])for(const dz of [(site.dock.berth.z-site.dock.land.z)*.2,.8,0,-.8]){const q={x:site.dock.land.x+dx,z:site.dock.land.z+dz},ps=[q,...[-.27,.27].flatMap(x=>[-.27,.27].map(z=>({x:q.x+x,z:q.z+z})))];if(!ps.every(site.standable))continue;const ys=ps.map(site.height);if(Math.max(...ys)-Math.min(...ys)<=.4){marks.push({...q,id:'authored balise',y:Math.min(...ys)+.9});break marker}}
 if(s.massifCamp.roof)marks.push({...s.massifCamp.roof,id:'authored paid camp',y:site.height(s.massifCamp.roof)+2});
 for(const [w,hh] of [[1100,704],[320,560],[844,390]]){
 const a=w/hh,nearY=Math.max(20.7,Math.min(28.7,23.9+(1-a)*7.4))*.84*.5;
 for(const [mode,y,pitch,az] of [['current',nearY,.785,0],['overview0',w<hh?17:24,.785,0],['overviewW',w<hh?17:24,.69,-.65],['overviewE',w<hh?17:24,.69,.65]]){
  const c=new T.OrthographicCamera(-y*a,y*a,y,-y,.18,176),focus=new T.Vector3(p.x,h+.39,p.z);c.position.copy(focus).add(new T.Vector3(Math.sin(az)*Math.cos(pitch)*62,Math.sin(pitch)*62,Math.cos(az)*Math.cos(pitch)*62));c.lookAt(focus);c.updateProjectionMatrix();c.updateMatrixWorld(true);
  const ys=[],slopes=[],depths=[];let snow=0;
  const slope=q=>Math.hypot((site.height({x:q.x+.3,z:q.z})-site.height({x:q.x-.3,z:q.z}))/.6,(site.height({x:q.x,z:q.z+.3})-site.height({x:q.x,z:q.z-.3}))/.6);
  for(let i=0;i<17;i++)for(let j=0;j<17;j++){ray.setFromCamera(new T.Vector2((j+.5)/17*2-1,1-(i+.5)/17*2),c);const hit=ray.intersectObject(layer.group,true)[0];if(!hit)continue;const q=hit.point;ys.push(q.y);slopes.push(slope(q));depths.push(-q.clone().applyMatrix4(c.matrixWorldInverse).z);if(q.y>=site.snowline)snow++}
  const visible=[];for(const q of marks){const b=new T.Vector3(q.x,q.y,q.z),cp=b.clone().project(c);if(Math.abs(cp.x)>1||Math.abs(cp.y)>1||cp.z>1||cp.z< -1)continue;ray.setFromCamera(new T.Vector2(cp.x,cp.y),c);const hit=ray.intersectObject(layer.group,true)[0];const blocked=hit&&hit.distance<ray.ray.origin.distanceTo(b)-.15;visible.push({id:q.id,groundOccluded:!!blocked,px:[R((cp.x+1)*w/2),R((1-cp.y)*hh/2)]})}
  const foot=new T.Vector3(p.x,h+.032,p.z),top=foot.clone().add(new T.Vector3(0,2.56,0)); // conservative proxy vertical dimension derived from 74px real screenshot at pitch .785; NOT physical hitbox
  const headPx=Math.abs(top.project(c).y-foot.project(c).y)*hh/2;
  out.push({id,profile:s.massif.profile,player:{x:p.x,z:p.z,y:h},resources:s.massifCamp.nodes?.map(n=>[n.id,n.left]),weather:seaWeather(s.cloches.world.t),tiles:layer.count(),w,hh,mode,y:R(y),pitch,az,hit:ys.length,total:289,height:rng(ys),slope:rng(slopes),depth:rng(depths),snow,actorApproxVerticalPx:R(headPx),marks:visible})
 }
 }
 layer.dispose();
}
console.log(JSON.stringify(out,null,2));
