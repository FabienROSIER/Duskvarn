import {test} from 'node:test';
import assert from 'node:assert/strict';
import {newWorld,stock,canPlace,place,restore,serialize,step,assemble,manage,workshopNear} from '../src/world.ts';
import {joindre,conflit,contour} from '../src/jonctions.ts';
import {frame,WALL} from '../src/solides.ts';
function camp(){
 const s=newWorld(118);
 Object.assign(s.player,{x:-9,z:14.2});
 s.bag={bois:50,pierre:50,fibre:50,baies:0};
 s.atelier={...stock(s),bench2:true,planche:3,corde:3};
 return s;
}
for(const angle of [40.1,45,90,135,139.9])for(const sens of [-1,1])test('pose, coût et reprise angle '+angle+' côté '+sens,()=>{
 const s=camp(),a=sens*angle*Math.PI/180;
 s.buildings=[{id:'pose-1',kind:'mur',x:-8.7,z:16,a:0},{id:'pose-2',kind:'mur',x:-10+1.3*Math.cos(a),z:16+1.3*Math.sin(a),a}];s.serial=2;
 const p=joindre(s,'caillebotis',{x:-10+.88*Math.cos(a/2),z:16+.88*Math.sin(a/2)},0);
 assert.equal(p.angleSol,Math.floor(angle));
 assert.ok(canPlace(s,'caillebotis',p,p.a).ok);
 assert.ok(place(s,'caillebotis',p,p.a).ok);
 assert.deepEqual(s.bag,{bois:47,pierre:49,fibre:50,baies:0});
 assert.deepEqual(restore(serialize(s))?.buildings,s.buildings);
 const raw=serialize(s);
 assert.equal(place(s,'caillebotis',p,p.a).ok,false);
 assert.equal(serialize(s),raw);
});
test('les contours des angles 40–140 touchent les deux parois sans les pénétrer (220 configurations)',()=>{
 const s=camp();
 for(const angle of [40,45,46,67,89,90,91,113,134,135,140])for(const sign of [-1,1])for(const rot of [0,.3,Math.PI/4,Math.PI/2,Math.PI])for(const flip of [false,true]){
   const a=sign*angle*Math.PI/180,c={x:-10,z:16};
   s.buildings=[rot,rot+a].map((theta,i)=>({kind:'mur' as const,id:'pose-'+(i+1),x:c.x+1.3*Math.cos(theta),z:c.z+1.3*Math.sin(theta),a:theta+(flip?Math.PI:0)}));
   const p=joindre(s,'caillebotis',{x:c.x+.88*Math.cos(rot+a/2),z:c.z+.88*Math.sin(rot+a/2)},0);
   assert.equal(p.angleSol,angle);
   const piece={kind:'caillebotis' as const,...p};
   for(const m of s.buildings){
     assert.equal(conflit(piece,m),false);
     const f=frame(m,m.a),side=f.local(p).z>0?1:-1;
     const gap=Math.min(...contour(piece).map(q=>side*f.local(q).z))-(side===1?WALL.maxZ:-WALL.minZ);
     assert.ok(gap>=-1e-6&&gap<.004,JSON.stringify({angle,sign,rot,flip,gap}));
   }
 }
});
for(const kind of ['etabli','scierie'] as const)for(const d of [-1,1])test(kind+' adossé, accès et interaction depuis le devant côté '+d,()=>{
 const s=camp(),m={id:'pose-1',kind:'mur' as const,x:-9,z:17,a:Math.PI/4};s.buildings=[m];s.serial=1;
 const f=frame(m,m.a),offset=f.normal(0,d*.6);
 const p=joindre(s,kind,{x:m.x+offset.x,z:m.z+offset.z},0);
 assert.equal(conflit({...p,kind},m),false);
 assert.ok(place(s,kind,p,p.a).ok);
 const saved=restore(serialize(s))!;assert.ok(saved);
 const front=frame(p,-p.a).normal(0,1.8);
 Object.assign(saved.player,{x:p.x+front.x,z:p.z+front.z});
 for(let i=0;i<60;i++)step(saved,1/60,{x:-front.x/1.8,z:-front.z/1.8});
 const local=frame(p,-p.a).local(saved.player);
 assert.ok(local.z>.6&&local.z<.9,'le corps s’arrête devant le meuble sans traverser');
 if(kind==='etabli'){
   assert.ok(workshopNear(saved));assert.ok(assemble(saved,'pic').ok);assert.equal(stock(saved).pic,true);
 }else{
   const before=saved.bag.bois;
   assert.ok(manage(saved,'pose-2','sciage').ok);
   assert.equal(saved.bag.bois,before-3);
   saved.t+=50;
   assert.ok(manage(saved,'pose-2','collect').ok);assert.equal(stock(saved).planche,6);
   assert.equal(manage(saved,'pose-2','collect').ok,false);
 }
});
test('les murs d’un ancien carnet à angle non entier conservent une dalle ajustée sans croisement',()=>{
 const s=camp();
 for(const angle of [40.7,45.7,67.7,89.7,90.7,134.7,139.7])for(const sign of [-1,1])for(const rot of [0,.3,Math.PI/4,Math.PI/2,Math.PI]){
   const a=sign*angle*Math.PI/180,c={x:-10,z:16};
   s.buildings=[rot,rot+a].map((theta,i)=>({kind:'mur' as const,id:'pose-'+(i+1),x:c.x+1.3*Math.cos(theta),z:c.z+1.3*Math.sin(theta),a:theta}));
   const p=joindre(s,'caillebotis',{x:c.x+.88*Math.cos(rot+a/2),z:c.z+.88*Math.sin(rot+a/2)},0);
   assert.equal(p.angleSol,Math.floor(angle),JSON.stringify({angle,sign,rot,p}));
   const piece={kind:'caillebotis' as const,...p};
   for(const m of s.buildings){
     assert.equal(conflit(piece,m),false);
     const f=frame(m,m.a),side=f.local(p).z>0?1:-1;
     const gap=Math.min(...contour(piece).map(q=>side*f.local(q).z))-(side===1?WALL.maxZ:-WALL.minZ);
     assert.ok(gap>=-1e-6&&gap<.004,JSON.stringify({angle,sign,rot,gap}));
   }
 }
});

test('1000 jonctions fractionnaires gardent le bord au plus à 1,6 cm du mur',()=>{
 const s=camp(),maxGap=.016;
 let count=0;
 for(let tick=401;tick<=1399;tick+=2)for(const sens of [-1,1]){
   const angle=tick/10,a=sens*angle*Math.PI/180;
   s.buildings=[{id:'pose-1',kind:'mur',x:-8.7,z:16,a:0},{id:'pose-2',kind:'mur',x:-10+1.3*Math.cos(a),z:16+1.3*Math.sin(a),a}];
   const p=joindre(s,'caillebotis',{x:-10+.88*Math.cos(a/2),z:16+.88*Math.sin(a/2)},0);
   assert.equal(p.angleSol,Math.floor(angle));
   const piece={kind:'caillebotis' as const,...p};
   for(const m of s.buildings){
     assert.equal(conflit(piece,m),false);
     const f=frame(m,m.a),side=f.local(p).z>0?1:-1;
     const gaps=contour(piece).map(q=>side*f.local(q).z-(side===1?WALL.maxZ:-WALL.minZ)).sort((a,b)=>a-b);
     // Both endpoints of the adjacent triangular edge are non-overlapping.
     assert.ok(gaps[0]>=-1e-6&&gaps[1]<=maxGap,JSON.stringify({angle,sens,gaps}));
   }
   count++;
 }
 assert.equal(count,1000);
});
