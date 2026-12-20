import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {worldHeight} from '../../src/world.ts';

const raw=readFileSync(new URL('../../src/assets/patelle-de-veille.glb',import.meta.url));
const jsonBytes=raw.readUInt32LE(12);
const g=JSON.parse(raw.toString('utf8',20,20+jsonBytes)),bin=28+jsonBytes;
assert.equal(g.meshes.length,3);
assert.equal(g.materials.length,1);
assert.equal(g.images.length,1);
assert.ok(raw.length<85000);
const ids=Object.fromEntries(g.nodes.map((n,i)=>[n.name,i]));
assert.deepEqual(new Set(Object.keys(ids)),new Set(['PatelleRoot','Coque','Base','Levre']));
assert.deepEqual(new Set(g.nodes[ids.PatelleRoot].children),new Set(['Coque','Base','Levre'].map(n=>ids[n])));
const defs={};
let triangles=0;
for(const name of ['Coque','Base','Levre']){
  const n=g.nodes[ids[name]],mesh=g.meshes[n.mesh];
  assert.ok(!n.rotation&&!n.scale&&!n.matrix);
  assert.equal(mesh.primitives.length,1);
  const p=mesh.primitives[0],idx=g.accessors[p.indices];
  triangles+=idx.count/3;
  const a=g.accessors[p.attributes.POSITION],v=g.bufferViews[a.bufferView];
  assert.equal(a.componentType,5126);
  assert.equal(a.type,'VEC3');
  const first=bin+(v.byteOffset??0)+(a.byteOffset??0),stride=v.byteStride??12;
  defs[name]={pivot:n.translation??[0,0,0],v:Array.from({length:a.count},(_,i)=>[0,4,8].map(k=>raw.readFloatLE(first+i*stride+k)))};
}
assert.ok(triangles<=1000);
const cfg={
  calme:{Coque:[0,1,0],Base:[0,1,0],Levre:[0,1,0]},
  menace:{Coque:[-.49,1,0],Base:[0,1,0],Levre:[-.20,1,.045]},
  reprise:{Coque:[0,.72,-.038],Base:[0,1,0],Levre:[0,.65,-.021]},
};
function points(name,pose){
  const [a,k,dy]=pose[name],{pivot:p,v}=defs[name],c=Math.cos(a),s=Math.sin(a);
  return v.map(([x,y,z])=>[x+p[0],k*y*c-z*s+p[1]+dy,k*y*s+z*c+p[2]]);
}
const round=x=>Number(x.toFixed(5));
function bounds(pts){
  return [0,1,2].map(i=>[round(Math.min(...pts.map(v=>v[i]))),round(Math.max(...pts.map(v=>v[i])))]);
}
const ages=Object.fromEntries(Object.entries(cfg).map(([k,p])=>[k,bounds(Object.keys(p).flatMap(n=>points(n,p)))]));
assert.equal(ages.calme[1][0],0);
assert.ok(ages.menace[1][1]-ages.calme[1][1]>.22);
assert.ok(ages.calme[1][1]-ages.reprise[1][1]>.20);
const devant=defs.Coque.v.filter(a=>a[2]+defs.Coque.pivot[2]>.93);
assert.ok(devant.length>0);
const noseRaise=devant.reduce((a,[x,y,z])=>a+(Math.cos(-.49)-1)*y-Math.sin(-.49)*z,0)/devant.length;
assert.ok(noseRaise>.86);
console.log(JSON.stringify({bytes:raw.length,triangles,
  pivots:Object.fromEntries(Object.entries(defs).map(([n,o])=>[n,o.pivot.map(round)])),
  poses:ages,averageFrontRaise:round(noseRaise)},null,2));

const seuils=[
  {seed:42,x:156.52065,z:-11.40632,a:-.81274},
  {seed:233,x:156.26981,z:-4.24533,a:-.80650},
  {seed:317,x:156.36799,z:-8.24584,a:-.82100},
];
const unique=new Map();
for(const p of points('Base',cfg.calme))if(Math.abs(p[1])<.001)unique.set(p.map(v=>v.toFixed(5)).join('/'),p);
const appuis=[...unique.values(),[0,0,0]]; // Au centre, la semelle touche aussi.
assert.ok(appuis.length>=17);
for(const {seed,x,z,a} of seuils)for(const scale of [.85,1]){
  const c=Math.cos(a),s=Math.sin(a), h=worldHeight(seed,x,z);
  const samples=appuis.map(([lx,_,lz])=>{const dx=(lx*c+lz*s)*scale,dz=(-lx*s+lz*c)*scale;return [dx,dz,worldHeight(seed,x+dx,z+dz)-h];});
  // Ajustement de pente autour du pivot (échantillons du pied GLB à Y=0).
  const sum=f=>samples.reduce((n,p)=>n+f(...p),0);
  const mx=sum(x=>x)/samples.length,mz=sum((x,z)=>z)/samples.length,my=sum((x,z,y)=>y)/samples.length;
  const xx=sum(x=>(x-mx)**2),zz=sum((x,z)=>(z-mz)**2),xz=sum((x,z)=>(x-mx)*(z-mz));
  const xy=sum((x,z,y)=>(x-mx)*(y-my)),zy=sum((x,z,y)=>(z-mz)*(y-my)),den=xx*zz-xz*xz;
  const gx=(xy*zz-zy*xz)/den,gz=(zy*xx-xy*xz)/den;
  const altitude=my-gx*mx-gz*mz;
  const residual=samples.map(([dx,dz,y])=>y-(altitude+gx*dx+gz*dz));
  const h0=[round(Math.min(...samples.map(v=>v[2]))),round(Math.max(...samples.map(v=>v[2])))];
  const h1=[round(Math.min(...residual)),round(Math.max(...residual))];
  if(scale===.85)assert.ok(Math.max(Math.abs(h1[0]),Math.abs(h1[1]))<.09,'contact hors budget sur la vraie crête');
  console.log(JSON.stringify({seed,scale,points:samples.length,flatM:h0,fitM:h1,pitchDegrees:round(Math.atan(Math.hypot(gx,gz))*180/Math.PI),fitOffsetM:round(altitude)}));
}
