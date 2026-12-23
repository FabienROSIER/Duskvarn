import {test} from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {GLTFLoader} from 'three/addons/loaders/GLTFLoader.js';
import {BoxGeometry,Mesh} from 'three';
import {newWorld,stock,serialize,restore,place,canPlace,joinWall} from '../src/world.ts';
import {joindre,conflit,contour} from '../src/jonctions.ts';
import {decoupe} from '../src/renforts.ts';
import {frame,WALL} from '../src/solides.ts';

function camp(){
  const s=newWorld(118);
  Object.assign(s.player,{x:-9,z:14.2});
  s.bag={bois:12,pierre:5,fibre:4,baies:0};
  s.atelier={...stock(s),bench2:true};
  return s;
}
for(const angle of [45,90,135])test('caillebotis ajusté à '+angle+'°',()=>{
  const s=camp(),a=angle*Math.PI/180;
  s.buildings=[
    {id:'pose-1',kind:'mur',x:-8.7,z:16,a:0},
    {id:'pose-2',kind:'mur',x:-10+1.3*Math.cos(a),z:16+1.3*Math.sin(a),a}
  ];
  s.serial=2;
  const p=joindre(s,'caillebotis',{x:-10+.88*Math.cos(a/2),z:16+.88*Math.sin(a/2)},0);
  assert.equal(p.angleSol,angle);
  const piece={kind:'caillebotis' as const,...p};
  for(const m of s.buildings)assert.equal(conflit(piece,m),false);
  assert.equal(contour(piece).length,3);
  const source=new BoxGeometry(1.5,.1,1.5);
  const coupe=decoupe(source,angle),points=coupe.getAttribute('position');
  assert.equal(new Set(Array.from({length:points.count},(_,i)=>[points.getX(i),points.getZ(i)].join())).size,3);
  if(angle===90){
    assert.ok(place(s,'caillebotis',p,p.a).ok);
    assert.equal(s.bag.bois,9);
    assert.equal(restore(serialize(s))?.buildings[2].angleSol,90);
    assert.equal(canPlace(s,'caillebotis',p,p.a).ok,false);
    s.buildings[2].angleSol=180;
    assert.equal(restore(serialize(s)),null);
  }
});
for(const kind of ['etabli','scierie','jardin','casier'] as const)test(kind+' adossé des deux côtés d’un mur oblique',()=>{
  const s=camp(),m={kind:'mur' as const,x:-9,z:17,a:Math.PI/4,id:'pose-1'};
  s.buildings=[m];
  for(const d of [-1,1]){
    const f=frame(m,m.a),c=f.normal(0,d*.6);
    const p=joindre(s,kind,{x:m.x+c.x,z:m.z+c.z},0);
    const dos=Math.min(...contour({...p,kind}).map(q=>d*f.local(q).z));
    assert.ok(Math.abs(dos-(d===1?WALL.maxZ:-WALL.minZ))<1e-6);
    assert.ok(Math.abs(Math.cos(p.a+m.a)-d)<1e-6);
    assert.ok(canPlace(s,kind,p,p.a).ok);
    assert.equal(canPlace(s,kind,m,p.a).ok,false);
  }
});
test('les dalles carrées se joignent sans chevauchement',()=>{
  const s=camp();
  assert.ok(place(s,'caillebotis',{x:-9,z:17},0).ok);
  const p=joindre(s,'caillebotis',{x:-7.7,z:17},0);
  assert.equal(p.x,-7.5);
  assert.ok(canPlace(s,'caillebotis',p,p.a).ok);
});
test('huit renforts Blender colorés, deux profils de fer distincts',async()=>{
  const bytes=readFileSync('src/assets/renforts.glb');
  const {scene}=await new GLTFLoader().parseAsync(Uint8Array.from(bytes).buffer,'');
  for(const name of ['Mur','Etabli','Jardin','Scierie','Hache1','Hache2','Pic','Veste']){
    const mesh=scene.getObjectByName(name);
    assert.ok(mesh instanceof Mesh&&mesh.geometry.getAttribute('color')&&mesh.material.vertexColors);
  }
  assert.notEqual((scene.getObjectByName('Hache1') as Mesh).geometry.index!.count,(scene.getObjectByName('Hache2') as Mesh).geometry.index!.count);
});

test('deux murs peuvent partager un poteau à 45° sans autoriser un croisement',()=>{
  const s=camp(),m={kind:'mur' as const,id:'pose-1',x:-8.7,z:16,a:0};
  s.buildings=[m];
  const a=Math.PI/4;
  const p=joinWall(s,{x:-9,z:17},a);
  assert.ok(Math.abs(p.x+10-1.3*Math.cos(a))<1e-6);
  assert.ok(canPlace(s,'mur',p,a).ok);
  assert.equal(canPlace(s,'mur',{x:p.x+.2,z:p.z},a).ok,false);
});
