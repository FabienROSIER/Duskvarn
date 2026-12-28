import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {GLTFLoader} from 'three/addons/loaders/GLTFLoader.js';
import {Mesh,Vector3} from 'three';
import * as W from '../src/world.ts';
import {frame,WALL} from '../src/solides.ts';
import {anchorFeedback} from '../src/construction-ancrage.ts';
import {conflit,contour,resolveJoint,type Pose} from '../src/jonctions.ts';
import {hacheEtMateriaux,marcher,avancer} from './premiere-nuit-fixture.ts';

type Furniture='etabli'|'scierie'|'jardin'|'casier';
const sizes:Record<Furniture,[number,number]>={etabli:[1.145,.51],scierie:[1.125,.49],jardin:[1.09,.775],casier:[.56,.37]};
const p1={x:-28,z:27,a:Math.PI/4};
const P=(x:number,z:number)=>{const v=frame(p1,p1.a).normal(x,z);return {x:p1.x+v.x,z:p1.z+v.z};};
const p2=P(-2.6,0),p3=P(2.6,0);
const valid=(r:{ok:boolean;why:string})=>assert.ok(r.ok,r.why);
function funded(){
 const s=hacheEtMateriaux(true);
 // Reproduce the observed native route, not a synthetic stock or player setter.
 for(const [kind,goal] of [['bois',14],['pierre',6],['fibre',6]] as const)while(s.bag[kind]<goal){
  let ok=false;
  for(const n of s.nodes.filter(n=>n.kind===kind&&n.left>0).sort((a,b)=>W.dist(a,s.player)-W.dist(b,s.player)).slice(0,15)){
   try{marcher(s,n,2.1);if(W.reach(s)?.id===n.id&&W.gather(s).ok){avancer(s,.1);ok=true;break;}}catch{}
  }
  assert.ok(ok,'récolte native '+kind);
 }
 assert.equal(s.player.hp,100);assert.equal(s.died,0);assert.deepEqual(s.bag,{bois:15,pierre:6,fibre:6,baies:0});
 return W.serialize(s);
}
const beforeWalls=funded();
const copy=(raw=beforeWalls)=>{const s=W.restore(raw);assert.ok(s);assert.equal(W.serialize(s),raw);return s;};
function front(s:W.State,x=-1.3,d=-1){marcher(s,P(x,d*2.4),.18);}
function pair(){
 const s=copy();valid(W.place(s,'mur',p1,p1.a));valid(W.place(s,'mur',p2,p1.a));front(s);
 assert.deepEqual(s.bag,{bois:9,pierre:6,fibre:4,baies:0});assert.equal(s.player.hp,100);assert.equal(s.died,0);
 return s;
}
function target(kind:Furniture,x=-1.3,d=-1):Pose{
 return {...P(x,d*(sizes[kind][1]+(d>0?WALL.maxZ:-WALL.minZ))),a:-p1.a+(d<0?Math.PI:0)};
}
function linked(s:W.State,kind:Furniture,x=-1.3,d=-1,ids=['pose-1','pose-2']){
 const exact=target(kind,x,d),raw=W.serialize(s);
 valid(W.canPlace(s,kind,exact,exact.a)); // independent native contact witness
 const out=resolveJoint(s,kind,{x:exact.x,z:exact.z},0);
 assert.equal(W.serialize(s),raw,'aperçu en lecture seule');
 assert.equal(out.anchor?.kind,'paroi','couture de deux parois doit réellement accrocher');
 assert.deepEqual(out.anchor?.ids.slice().sort(),ids.slice().sort());
 assert.equal(anchorFeedback(true,out.anchor,true).state,'confirme');assert.equal(anchorFeedback(false,out.anchor,true).state,'libre');
 assert.ok(W.dist(out.pose,exact)<1e-8,'centre de visée, pas déplacement forcé');
 assert.ok(Math.abs(out.pose.a-exact.a)<1e-8,'face du meuble tournée au dehors');
 const walls=ids.map(id=>s.buildings.find(b=>b.id===id)!);
 for(const m of walls){
  assert.equal(conflit({...out.pose,kind},m),false);
  const gap=Math.min(...contour({...out.pose,kind}).map(p=>d*frame(m,m.a).local(p).z))-(d>0?WALL.maxZ:-WALL.minZ);
  assert.ok(gap>=-1e-6&&gap<1e-6,'enveloppe arrière exactement affleurante');
 }
 return out.pose;
}

for(const kind of Object.keys(sizes) as Furniture[])test('vraie couture 45° '+kind+' : pose, coût, face d’usage, reprise',()=>{
 const s=pair(),exact=target(kind),raw=W.serialize(s);
 if(kind!=='casier'){
  const libre={x:exact.x,z:exact.z,a:0};
  assert.deepEqual(W.canPlace(s,kind,libre,0),{ok:false,why:'Emplacement occupé'});
  assert.equal(W.place(s,kind,libre,0).ok,false);assert.equal(W.serialize(s),raw,'Libre ne paye pas une collision');
 }
 const p=linked(s,kind),before={...s.bag};valid(W.place(s,kind,p,p.a));
 assert.deepEqual(s.bag,Object.fromEntries(Object.keys(before).map(key=>{
  const k=key as keyof typeof before;return [k,before[k]-W.costs[kind][k]];
 })));
 const r=copy(W.serialize(s)),b=r.buildings.at(-1)!;
 assert.equal(b.kind,kind);assert.deepEqual({x:b.x,z:b.z,a:b.a},p);
 const stable=W.serialize(r);assert.equal(W.place(r,kind,p,p.a).ok,false);assert.equal(W.serialize(r),stable);
 // Actual movement to the front, not a position setter, followed by real use.
 const n=frame(b,-b.a).normal(0,1.1);marcher(r,{x:b.x+n.x,z:b.z+n.z},.12);
 const local=frame(b,-b.a).local(r.player);
 assert.ok(local.z>.9&&local.z<1.3&&Math.abs(local.x)<.2,'devant réellement accessible');
 if(kind==='etabli'){
  assert.ok(W.workshopNear(r));valid(W.assemble(r,'corde'));valid(W.assemble(r,'planche'));valid(W.assemble(r,'pic'));assert.equal(W.stock(r).pic,true);
 }else if(kind==='scierie'){
  valid(W.manage(r,b.id,'sciage'));avancer(r,45.1);valid(W.manage(r,b.id,'collect'));assert.equal(W.stock(r).planche,3);assert.equal(W.manage(r,b.id,'collect').ok,false);
 }else if(kind==='jardin'){
  valid(W.manage(r,b.id,'lin'));avancer(r,75.1);valid(W.manage(r,b.id,'collect'));assert.equal(r.bag.fibre,before.fibre-W.costs[kind].fibre-1+5);assert.equal(W.manage(r,b.id,'collect').ok,false);
 }else{
  const initial=r.bag.bois;valid(W.transferCrate(r,b.id,'bois','deposit'));assert.equal(r.bag.bois,initial-1);
  valid(W.transferCrate(r,b.id,'bois','withdraw'));assert.equal(r.bag.bois,initial);assert.equal(W.crateTotal(r.buildings.at(-1)!.crate),0);
 }
 assert.equal(r.player.hp,100);assert.equal(r.died,0);copy(W.serialize(r));
});

test('vraie marche sur les deux faces et chaîne de trois murs : chaque couture garde sa paire locale',()=>{
 const other=pair();marcher(other,P(2.2,-2.4),.18);marcher(other,P(2.2,2.4),.18);front(other,-1.3,1);
 linked(other,'etabli',-1.3,1);
 const s=pair();front(s,1.3,-1);valid(W.place(s,'mur',p3,p1.a));
 linked(s,'etabli',1.3,-1,['pose-1','pose-3']);front(s,-1.3,-1);linked(s,'etabli',-1.3,-1,['pose-1','pose-2']);
 assert.equal(s.buildings.length,3);assert.equal(s.player.hp,100);copy(W.serialize(s));
});

test('vrais murs à intervalle, face inversée et angle : pas d’ancre continue inventée',()=>{
 for(const [p,a] of [[P(-2.8,0),p1.a],[p2,p1.a+Math.PI],[{x:P(-1.3,0).x-1.3,z:P(-1.3,0).z},0]] as const){
  const s=copy();valid(W.place(s,'mur',p1,p1.a));valid(W.place(s,'mur',p,a));front(s);
  const raw=W.serialize(s),exact=target('etabli');
  const result=resolveJoint(s,'etabli',exact,0);
  assert.ok(!result.anchor||result.anchor.ids.length===1,'jamais de couture inventée');
  assert.equal(W.serialize(s),raw);
 }
});

function wallAndOpening(kind:'fenetre'|'porte'){
 const s=copy();valid(W.place(s,'mur',p1,p1.a));
 const seam=target('etabli');let chosen:W.P|undefined;
 for(const dx of [-2.5,-2,-1.5,0,1.5,2,2.5])for(const dz of [-2,-1,0,1,2]){
  const p={x:Math.round(s.player.x+dx),z:Math.round(s.player.z+dz)};
  if(!chosen&&W.dist(p,seam)>3.5&&W.canPlace(s,'etabli',p,0).ok)chosen=p;
 }
 assert.ok(chosen,'établi natif légal hors couture');valid(W.place(s,'etabli',chosen,0));
 const wallJoint=W.resolveWallJoint(s,p2,p1.a);assert.ok(W.dist(wallJoint.pose,p2)<1e-8);assert.deepEqual(wallJoint.anchor?.ids,['pose-1']);
 valid(W.place(s,kind,wallJoint.pose,p1.a));front(s);return s;
}
test('mur + vraie fenêtre payée alignée : paire possible et refus de stock intact ; une porte ne devient pas paroi fixe',()=>{
 const window=wallAndOpening('fenetre'),exact=target('etabli'),p=resolveJoint(window,'etabli',exact,0).pose;
 assert.ok(W.dist(p,exact)<1e-8);assert.ok(Math.abs(p.a-exact.a)<1e-8);
 assert.deepEqual(W.canPlace(window,'etabli',p,p.a),{ok:false,why:'Il faut 5 bois · 2 pierres · 2 fibres'});
 const crate=linked(window,'casier',-1.3,-1,['pose-1','pose-3']);valid(W.place(window,'casier',crate,crate.a));copy(W.serialize(window));
 const door=wallAndOpening('porte'),raw=W.serialize(door);
 const no=resolveJoint(door,'etabli',exact,0);
 assert.ok(!no.anchor||no.anchor.ids.length===1);
 assert.equal(W.serialize(door),raw);
});

test('maillages Blender réels I/II : couture affleurante ≤1cm et sans pénétration, deux faces',async t=>{
 const root=globalThis as any,prev={self:root.self,createImageBitmap:root.createImageBitmap,ProgressEvent:root.ProgressEvent};
 root.self=root;root.createImageBitmap=async()=>({width:768,height:384});
 root.ProgressEvent??=class extends Event{constructor(type:string,init:object={}){super(type);Object.assign(this,init);}};
 t.after(()=>{for(const [k,v] of Object.entries(prev))if(v===undefined)delete root[k];else root[k]=v;});
 async function vertices(file:string,part?:string){
  const raw=readFileSync(new URL('../src/assets/'+file,import.meta.url));
  const {scene}=await new GLTFLoader().parseAsync(Uint8Array.from(raw).buffer,'');scene.updateMatrixWorld(true);
  const pts:Vector3[]=[];
  scene.traverse(o=>{if(o instanceof Mesh&&(!part||o.name===part)){const attribute=o.geometry.getAttribute('position');for(let i=0;i<attribute.count;i++)pts.push(new Vector3().fromBufferAttribute(attribute,i).applyMatrix4(o.matrixWorld));}});
  assert.ok(pts.length,file);return pts;
 }
 const wall=await vertices('mur.glb'),windowI=await vertices('mur-fenetre-i.glb'),windowII=await vertices('mur-fenetre-ii.glb'),wallII=await vertices('ateliers-ameliorations.glb','Mur');
 const parts:Record<Furniture,Vector3[][]>={
  etabli:[await vertices('etabli.glb'),await vertices('ateliers-ameliorations.glb','Etabli')],
  scierie:[await vertices('scierie.glb'),await vertices('ateliers-ameliorations.glb','Scierie')],
  jardin:[await vertices('potager.glb'),await vertices('ateliers-ameliorations.glb','Jardin')],
  casier:[await vertices('casier.glb')],
 };
 const s=pair();const poses:{s:W.State;d:number}[]=[{s,d:-1}];
 const other=copy(W.serialize(s));marcher(other,P(2.2,-2.4),.18);marcher(other,P(2.2,2.4),.18);front(other,-1.3,1);poses.push({s:other,d:1});
 for(const {s,d} of poses)for(const kind of Object.keys(parts) as Furniture[]){
  const p=linked(s,kind,-1.3,d),furnitureFrame=frame(p,-p.a);
  const face=Math.max(...wall.map(q=>d*q.z));
  for(const otherWall of [wallII,windowI,windowII])assert.ok(Math.abs(Math.max(...otherWall.map(q=>d*q.z))-face)<1e-6,'faces Blender fixes identiques');
  for(const mesh of parts[kind]){
   const rear=Math.min(...mesh.map(v=>{const q=furnitureFrame.normal(v.x,v.z);return d*frame(p1,p1.a).local({x:p.x+q.x,z:p.z+q.z}).z;}));
   const gap=rear-face;assert.ok(gap>=-1e-6&&gap<=.0101,JSON.stringify({kind,d,gap}));
  }
 }
});


test('déplacement réel de l’établi payé : la couture Lié ne refait ni ne débite le meuble, Libre reste rouge',()=>{
 const s=pair(),original=P(0,-1.5),a=-p1.a+Math.PI;valid(W.place(s,'etabli',original,a));
 const id=s.buildings.at(-1)!.id,desired=target('etabli'),before=W.serialize(s),bag={...s.bag},stock={...W.stock(s)},serial=s.serial,player={...s.player};
 const free=W.previewBuildingMove(s,id,desired,0,false);assert.equal(free.ok,false);assert.equal(free.anchor,undefined);assert.equal(free.why,'Emplacement occupé');assert.equal(W.serialize(s),before);
 const joined=W.previewBuildingMove(s,id,desired,0,true);assert.ok(joined.ok&&joined.plan,joined.why);assert.equal(joined.anchor?.kind,'paroi');assert.deepEqual(joined.anchor?.ids,['pose-1','pose-2']);assert.ok(W.dist(joined.plan.pose,desired)<1e-8);assert.ok(Math.abs(joined.plan.pose.a-desired.a)<1e-8);assert.equal(W.serialize(s),before);
 valid(W.commitBuildingMove(s,joined.plan));assert.equal(s.buildings.length,3);assert.equal(s.buildings.at(-1)!.id,id);assert.deepEqual(s.bag,bag);assert.deepEqual(W.stock(s),stock);assert.equal(s.serial,serial);assert.deepEqual(s.player,player);
 const restored=copy(W.serialize(s));assert.equal(restored.buildings.at(-1)!.id,id);assert.ok(W.workshopNear(restored));assert.equal(W.commitBuildingMove(s,joined.plan).ok,false);
});
