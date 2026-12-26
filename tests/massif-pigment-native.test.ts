import {test} from 'node:test';
import assert from 'node:assert/strict';
import {createHash} from 'node:crypto';
import {readFileSync,existsSync} from 'node:fs';
import * as T from 'three';
import {massifIsland} from '../src/massif-terrain.ts';
import {dentIsland} from '../src/dent-terrain.ts';
import {makeAlpineReliefTile,makeAlpineTerrainLayer,massifShoreBytes} from '../src/massif-native-terrain.ts';
import {readNativeMassifCampSave} from '../src/expedition-save.ts';
import {presentationNativeMassif} from '../src/expedition-massif.ts';
const baseline=JSON.parse(readFileSync(new URL('./massif-pigment-baseline.json',import.meta.url),'utf8'));
const prospective=JSON.parse(readFileSync(new URL('../docs/proofs/massif-pigment-prospectif-130-25dec/ray-pigment-metrics.json',import.meta.url),'utf8'));
const hash=(a:ArrayBufferView)=>createHash('sha256').update(Buffer.from(a.buffer,a.byteOffset,a.byteLength)).digest('hex');
const cases=[['legacy42',massifIsland(42,'legacy')],['legacy233',massifIsland(233,'legacy')],['bif317',massifIsland(317,'bifurque')],['bif318',massifIsland(318,'bifurque')],['dent42',dentIsland(42)],['dent317',dentIsland(317)]] as const;
const lum=(v:T.Color)=>v.r*.2126+v.g*.7152+v.b*.0722;
const pct=(a:number[],n:number)=>[...a].sort((x,y)=>x-y)[Math.floor((a.length-1)*n)]!;
const close=(a:number,b:number,t=.0001)=>assert.ok(Math.abs(a-b)<=t,`${a} vs ${b}`);
test('Massif/Dent : vrais tiles near/distant et littoral gardent position/index/normal/physique stricts, couleur Dent byte-exact',()=>{
 for(const [id,site] of cases){const old=baseline[id];assert.equal(site.snowline,old.snowline);assert.equal(hash(massifShoreBytes(site)),old.shore);
  const physical=[[-31,65],[-39,-69],[0,125],[0,0]].map(([x,z])=>{const p=site.at(x,z);return [x,z,site.height(p),site.standable(p),site.exposure(p,'east'),site.exposure(p,'west')];});
  assert.deepEqual(physical,old.physical,id+' physique');
  for(const q of old.tiles){const m=makeAlpineReliefTile(site,site.center.x+q.x,site.center.z+q.z,q.detail);try{const g=m.geometry;assert.equal(g.getAttribute('position').count,q.count);assert.equal(g.index!.count,q.indices);
   for(const k of ['position','normal'] as const)assert.equal(hash(g.getAttribute(k).array),q[k],id+'/'+q.detail+'/'+k);
   assert.equal(hash(g.index!.array),q.index,id+'/index');if(id.startsWith('dent'))assert.equal(hash(g.getAttribute('color').array),q.color,id+'/Dent color');
   assert.equal(m.material.vertexColors,true);assert.equal(m.material.map,null);assert.equal(m.material.flatShading,false);assert.equal(m.receiveShadow,true);
  }finally{m.geometry.dispose();m.material.dispose();}}
 }
});
test('pigment Massif séparé : vrai terrain legacy/bifurqué, neige froide et roche plus distinctes sans prop, déterministe et fini',async()=>{
 const path=new URL('../src/massif-surface-pigment.ts',import.meta.url);assert.ok(existsSync(path),'module pigment indépendant absent');
 const {massifSurfacePigment}=await import(path.href);
 for(const [id,site] of cases){if(!('profile'in site))continue;let changed=false;
  for(const q of baseline[id].tiles){const m=makeAlpineReliefTile(site,site.center.x+q.x,site.center.z+q.z,q.detail);try{const arr=m.geometry.getAttribute('color').array;assert.ok(Array.from(arr).every(v=>Number.isFinite(v)&&v>=0&&v<=1.2));if(hash(arr)!==q.color)changed=true;}finally{m.geometry.dispose();m.material.dispose();}}
  assert.ok(changed,id+' vraie palette Massif modifiée');
  const p=site.at(-31,65),bare=massifSurfacePigment(site,{...p,y:site.snowline-3},.18),snow=massifSurfacePigment(site,{...p,y:site.snowline+3},.18),exposed=massifSurfacePigment(site,{...p,y:site.snowline+3},1.2);
  assert.ok(snow instanceof T.Color&&bare instanceof T.Color);assert.ok(lum(snow)-lum(bare)>.25);assert.ok(lum(snow)-lum(exposed)>.25);
  assert.deepEqual(snow.toArray(),massifSurfacePigment(site,{...p,y:site.snowline+3},.18).toArray());
 }
});
test('vrai camp317, raycast canonique et vue montagne : contraste prospectif mesuré sans modifier caméra ni aucun triangle',()=>{
 const raw=JSON.parse(readFileSync(new URL('../experiments/massif-native-render/fixtures.json',import.meta.url),'utf8'))['317-camp'];const r=readNativeMassifCampSave(raw);assert.equal(r.kind,'composite');assert.ok('session'in r);const session=r.session,v=presentationNativeMassif(session)!;
 const p=v.player,site=massifIsland(session.cloches.world.seed,session.massif!.profile),h=site.height(p);assert.equal(h,prospective.actor.y);assert.equal(site.snowline,prospective.snowline);
 const layer=makeAlpineTerrainLayer(site,'massif');layer.sync(p,35);layer.group.updateMatrixWorld(true);const ratio=1100/704,ray=new T.Raycaster();
 function survey(y:number){
  const c=new T.OrthographicCamera(-y*ratio,y*ratio,y,-y,.18,176),target=new T.Vector3(p.x,h+.39,p.z);c.position.copy(target).add(new T.Vector3(0,Math.sin(.785)*62,Math.cos(.785)*62));c.lookAt(target);c.updateProjectionMatrix();c.updateMatrixWorld(true);
  const rows:number[][]=[],heights:number[]=[],slope:number[]=[],depth:number[]=[];let snow=0;
  for(let z=0;z<41;z++){let row:number[]=[];for(let x=0;x<64;x++){
   ray.setFromCamera(new T.Vector2((x+.5)/64*2-1,1-(z+.5)/41*2),c);const hit=ray.intersectObject(layer.group,true)[0]!;assert.ok(hit,'terrain véritable au pixel sondé');const q=hit.point,obj=hit.object as T.Mesh,pos=obj.geometry.getAttribute('position'),col=obj.geometry.getAttribute('color'),f=hit.face!;
   const a=new T.Vector3().fromBufferAttribute(pos,f.a),b=new T.Vector3().fromBufferAttribute(pos,f.b),d=new T.Vector3().fromBufferAttribute(pos,f.c),w=new T.Triangle(a,b,d).getBarycoord(q,new T.Vector3());
   const rgb=[0,1,2].map(k=>col.array[f.a*3+k]*w.x+col.array[f.b*3+k]*w.y+col.array[f.c*3+k]*w.z);row.push(lum(new T.Color(rgb[0],rgb[1],rgb[2])));heights.push(q.y);depth.push(-q.clone().applyMatrix4(c.matrixWorldInverse).z);
   slope.push(Math.hypot((site.height({x:q.x+.3,z:q.z})-site.height({x:q.x-.3,z:q.z}))/.6,(site.height({x:q.x,z:q.z+.3})-site.height({x:q.x,z:q.z-.3}))/.6));if(q.y>=site.snowline)snow++;
  }rows.push(row)}
  const values=rows.flat(),grad:number[]=[];for(let z=0;z<41;z++)for(let x=0;x<64;x++){if(x<63)grad.push(Math.abs(rows[z][x]-rows[z][x+1]));if(z<40)grad.push(Math.abs(rows[z][x]-rows[z+1][x]));}
  return {hit:values.length,snow,height:[Math.min(...heights),Math.max(...heights)],depth:[Math.min(...depth),Math.max(...depth)],slope:[Math.min(...slope),Math.max(...slope)],p10:pct(values,.1),p90:pct(values,.9),p95Gradient:pct(grad,.95)};
 }
 try{for(const [name,y] of [['canon',8.694],['overview',24]] as const){const now=survey(y),old=prospective.prospective64[name];assert.equal(now.hit,old.hit);assert.equal(now.snow,old.snow);for(const k of ['height','depth','slope'] as const)for(let i=0;i<2;i++)close(now[k][i],old[k][i],.00001);
  assert.ok(now.p90-now.p10>(name==='overview'?1.30:1.35)*(old.old.p90-old.old.p10),name+' separation');assert.ok(now.p95Gradient>1.8*old.old.p95Gradient,name+' contraste local');for(const k of ['p10','p90','p95Gradient'] as const)close(now[k],old.candidate[k]);}}
 finally{layer.dispose();}
});
