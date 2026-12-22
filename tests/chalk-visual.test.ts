import assert from 'node:assert/strict';
import {test} from 'node:test';
import * as T from 'three';
import {chalkGeometry,createChalkBatch} from '../src/chalk-visual.ts';
const mark={x:4,z:6,a:0};
const plane=(x:number,z:number)=>1+x*.11+z*.2;
function pts(g:T.BufferGeometry){const p=g.getAttribute('position');return Array.from({length:p.count},(_,i)=>({x:p.getX(i),y:p.getY(i),z:p.getZ(i)}));}
test('la marque est au sol, bornée et orientée avec la rotation du bâtiment',()=>{
 const zero=chalkGeometry([mark],plane),rotated=chalkGeometry([{...mark,a:Math.PI/2}],plane);
 const a=pts(zero),b=pts(rotated);assert.ok(a.length>0);assert.equal(a.length,b.length);
 for(let i=0;i<a.length;i++){
   assert.ok(Math.hypot(a[i].x-mark.x,a[i].z-mark.z)<=.61);
   assert.ok(Math.abs(a[i].x-mark.x)<=.55&&Math.abs(a[i].z-mark.z)<=.40);
   assert.ok(a[i].y-plane(a[i].x,a[i].z)>.01&&a[i].y-plane(a[i].x,a[i].z)<.1);
   assert.ok(Math.abs((b[i].x-mark.x)+(a[i].z-mark.z))<1e-5);
   assert.ok(Math.abs((b[i].z-mark.z)-(a[i].x-mark.x))<1e-5);
 }
 assert.ok(Math.max(...a.map(p=>p.x-mark.x))>-Math.min(...a.map(p=>p.x-mark.x)), 'extrémité avant asymétrique');
 zero.dispose();rotated.dispose();
});
test('le trait entier disparaît si une partie touche une zone mouillée',()=>{
 const dry=chalkGeometry([mark],()=>1),water=chalkGeometry([mark],(x,z)=>x>4.25?.05:1);
 assert.ok(pts(dry).length>0);assert.equal(pts(water).length,0);
 dry.dispose();water.dispose();
});
test('le batch ne recrée pas de maillage en l’absence de changement et libère son allocation',()=>{
 const stage=new T.Group(),batch=createChalkBatch(stage); const ground=()=>1;
 batch.set([mark],ground,'42/home'); assert.equal(stage.children.length,1);
 const mesh=stage.children[0] as T.Mesh,first=mesh.geometry;let freed=0;first.addEventListener('dispose',()=>freed++);
 batch.set([{...mark}],ground,'42/home');assert.equal(mesh.geometry,first);assert.equal(freed,0);
 batch.set([mark],()=>2,'42/home2');assert.equal(stage.children.length,1);assert.equal(freed,1);assert.ok(pts(mesh.geometry).every(p=>p.y>2));
 batch.set([],ground,'42/sea');assert.equal(mesh.visible,false);assert.equal(pts(mesh.geometry).length,0);
 batch.dispose();assert.equal(stage.children.length,0);
});
test('128 marques ne dépassent ni budget de triangle ni un seul batch',()=>{
 const marks=Array.from({length:128},(_,i)=>({x:i*2,z:5,a:i*.7}));
 const g=chalkGeometry(marks,()=>1);assert.ok(pts(g).length/3<=128*100); assert.ok(pts(g).length>128*12);g.dispose();
});

import {makeClochesRelief} from '../src/cloches-visual.ts';
test('la veine locale ne change ni relief ni triangles, et n’apparaît que près de la vraie source',()=>{
 const center={x:112,z:73},source={x:110,z:74},flat=(x:number,z:number)=>Math.hypot(x-center.x,z-center.z)<10?1:0;
 const base=makeClochesRelief(center,flat,'near'),vein=makeClochesRelief(center,flat,'near',source);
 const a=base.geometry,b=vein.geometry,ca=a.getAttribute('color'),cb=b.getAttribute('color');
 assert.deepEqual(a.getAttribute('position').array,b.getAttribute('position').array);assert.deepEqual(a.index!.array,b.index!.array);
 let affected=0;
 for(const [i,p] of pts(b).entries())if(ca.getX(i)!==cb.getX(i)||ca.getY(i)!==cb.getY(i)||ca.getZ(i)!==cb.getZ(i)){
   affected++;assert.ok(Math.hypot(p.x-source.x,p.z-source.z)<2.1);
 }
 assert.ok(affected>=3);
 const distant=makeClochesRelief(center,flat,'distant',source),neutral=makeClochesRelief(center,flat,'distant');
 assert.deepEqual(distant.geometry.getAttribute('color').array,neutral.geometry.getAttribute('color').array);
 for(const mesh of [base,vein,distant,neutral]){mesh.geometry.dispose();mesh.material.dispose();}
});

test('la ligne arrière conserve un fond sombre assez large et un coeur crayeux continu en petit écran',()=>{
 const g=chalkGeometry([mark],()=>1),p=g.getAttribute('position'),c=g.getAttribute('color');
 const dark:number[]=[],light:number[]=[];let min=Infinity,max=0;
 for(let i=0;i<p.count;i++){
   const l=c.getX(i)*.2126+c.getY(i)*.7152+c.getZ(i)*.0722;
   min=Math.min(min,l);max=Math.max(max,l);
   if(Math.abs(p.getX(i)-(mark.x-.35))<1e-5)(l>.65?light:dark).push(p.getZ(i)-mark.z);
 }
 assert.ok(Math.max(...dark)-Math.min(...dark)>=.25,'fond ≥.25m');
 assert.ok(Math.max(...light)-Math.min(...light)>=.14,'coeur ≥.14m');
 assert.ok(Math.max(...dark)-Math.max(...light)>=.05,'bord extérieur distinct ≥.05m sur chaque flanc');
 assert.ok((max+.05)/(min+.05)>5,'pigments séparés en luminance');
 g.dispose();
});

import {newWorld} from '../src/world.ts';
import {presentationCloches,type ClochesSession} from '../src/cloches-session.ts';
test('la recette tactile 42/233 au pied de la veine maintient chaque sommet au-dessus du vrai relief 1m',()=>{
 for(const seed of [42,233]){
  // Pose issue de fixtureAvantVeine, arrondie au centimètre comme le carnet.
  const foot={x:seed===42?110:114,z:73.43};
  const s:ClochesSession={world:newWorld(seed),seen:true,excursion:{nav:{version:1,mode:'moored',dock:'shoal'},foot,facing:0,wind:'east'}};
  const trip=presentationCloches(s)!,relief=makeClochesRelief(trip.site.center,trip.height,'near');relief.updateMatrixWorld();
  const g=chalkGeometry([{...foot,a:Math.PI/2}],trip.height),ray=new T.Raycaster();
  assert.ok(pts(g).length>0);
  for(const p of pts(g)){
    ray.set(new T.Vector3(p.x,50,p.z),new T.Vector3(0,-1,0));
    const hit=ray.intersectObject(relief)[0];assert.ok(hit);assert.ok(p.y-hit.point.y>.01,'pas de sommet effacé par le relief interpolé');
  }
  g.dispose();relief.geometry.dispose();relief.material.dispose();
 }
});
