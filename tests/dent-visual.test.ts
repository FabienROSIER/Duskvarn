import {test} from 'node:test';import assert from 'node:assert/strict';import * as T from 'three';import {dentIsland} from '../src/dent-terrain.ts';
// Import dynamically so the initial RED isolates the missing visual module.
const load=async()=>import('../src/dent-visual.ts');
for(const seed of [42,233])test('Dent '+seed+' globe de relief, neige et rivage conformes au moteur',async()=>{
 const {makeDentVisual}=await load(),f=dentIsland(seed),v=makeDentVisual(f);v.group.updateMatrixWorld(true);
 const mesh=v.relief,geom=mesh.geometry,positions=geom.getAttribute('position');assert.ok(positions.count<18000);assert.ok(geom.index!.count/3<35000);
 for(let i=0;i<positions.count;i++){const p={x:positions.getX(i),z:positions.getZ(i)};assert.ok(Math.abs(positions.getY(i)-f.height(p))<.0002);}
 const ray=new T.Raycaster(),hits=(p:{x:number,z:number})=>{ray.set(new T.Vector3(p.x,30,p.z),new T.Vector3(0,-1,0));return ray.intersectObject(mesh)[0]?.point.y;};
 for(let x=-15;x<=15;x+=2.31)for(let z=-19;z<=19;z+=2.09){const p=f.at(x,z),h=f.height(p);if(h>.35)assert.ok(Math.abs(hits(p)!-h)<.065,JSON.stringify({p,h,hit:hits(p)}));else if(Math.hypot(x/f.rx,z/f.rz)>1.01)assert.equal(hits(p),undefined);}
 const dock=v.group.getObjectByName('dent-dock')!;assert.equal(dock.position.x,f.dock.land.x);
 for(const ob of dock.children.filter(o=>o.name==='dent-pier-plank') as T.Mesh[]){for(const x of [-.79,.79])for(const z of [-.2,.2]){const pt=ob.localToWorld(new T.Vector3(x,.08,z));assert.ok(pt.y+1e-4>=f.height(pt),JSON.stringify({pt,h:f.height(pt)}));}}
 for(const [i,r] of f.rocks.entries()){const rock=v.group.getObjectByName('dent-rock-'+i) as T.Mesh,p=rock.geometry.getAttribute('position'),center=f.at(r.x,r.z);const radius=Math.max(...Array.from({length:p.count},(_,j)=>{const a=rock.localToWorld(new T.Vector3(p.getX(j),p.getY(j),p.getZ(j)));return Math.hypot(a.x-center.x,a.z-center.z);}));assert.ok(Math.abs(radius-r.r)<.01,JSON.stringify({radius,r:r.r}));}
const roof=v.group.getObjectByName('dent-shelter-roof')!;const box=new T.Box3().setFromObject(roof);assert.ok(Math.abs(box.min.y-f.shelter.roofY)<.001);assert.ok(Math.abs(box.min.x-(f.shelter.center.x-f.shelter.halfX))<.001);assert.ok(Math.abs(box.max.z-(f.shelter.center.z+f.shelter.halfZ))<.001);
 for(let i=0;i<f.shelter.walls.length;i++){const w=f.shelter.walls[i],o=v.group.getObjectByName('dent-shelter-wall-'+i)!,b=new T.Box3().setFromObject(o);assert.ok(Math.abs(b.min.x-w.x+w.hx)<.001);assert.ok(Math.abs(b.max.z-w.z-w.hz)<.001);assert.ok(b.min.y<=f.height(w));}
 assert.equal(f.exposure(f.shelter.center,'east').covered,true);v.sync(f.shelter.center);assert.ok((roof as T.Mesh).material.opacity<.6);v.sync(f.shelter.approach);assert.equal((roof as T.Mesh).material.opacity,1);
 let disposed=0;geom.addEventListener('dispose',()=>disposed++);v.dispose();v.dispose();assert.equal(disposed,1);
});
