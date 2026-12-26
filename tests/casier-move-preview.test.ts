import {test} from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {GLTFLoader} from 'three/addons/loaders/GLTFLoader.js';
import {Group,Mesh,MeshBasicMaterial} from 'three';
import {createMovePreview} from '../src/deplacement-interface.ts';
import {mountedSupplyPart} from '../src/approvisionnement-visual.ts';
import * as W from '../src/world.ts';
function camp(loaded=true){const s=W.newWorld(118);Object.assign(s.player,{x:-9,z:14.2});s.bag={bois:60,pierre:20,fibre:20,baies:0};assert.ok(W.place(s,'mur',{x:-9,z:17},Math.PI/4).ok);assert.ok(W.place(s,'casier',{x:-7.5,z:15},0).ok);const b=s.buildings[1];if(loaded)for(const [k,n] of [['bois',5],['pierre',4],['fibre',3]] as const)for(let i=0;i<n;i++)assert.ok(W.transferCrate(s,b.id,k,'deposit').ok);return {s,b};}
const asset=async()=>{const env=globalThis as any;env.self=globalThis;env.createImageBitmap=async()=>({width:1024,height:1024,close(){}});try{const b=readFileSync(new URL('../src/assets/casier.glb',import.meta.url));const {scene}=await new GLTFLoader().parseAsync(b.buffer.slice(b.byteOffset,b.byteOffset+b.byteLength),'');const parts:Mesh[]=[];scene.traverse(o=>{if(o instanceof Mesh)parts.push(o);});assert.equal(parts.length,1);const part=parts[0];assert.equal(part.name,'RetreatCrate');assert.ok(part.geometry.getAttribute('position').count);return part;}finally{delete env.self;delete env.createImageBitmap;}};
test('UI native refuse le plan casier non dessiné, callback ancien ou remplacé ; confirmation opaque exacte seulement',()=>{
 const {s,b}=camp(),ui=createMovePreview(),raw=W.serialize(s),show=()=>ui.show(s,b.id,b,Math.PI/2,false);assert.ok(show().plan);assert.equal(ui.confirm(s,b.id).ok,false);assert.equal(W.serialize(s),raw);
 const first=show().plan!;show();assert.equal(ui.confirm(s,b.id,p=>p===first).ok,false);assert.equal(W.serialize(s),raw);
 assert.ok(show().plan);assert.equal(ui.confirm(s,b.id,()=>{ui.clear();return true;}).ok,false);assert.equal(W.serialize(s),raw);
 const exact=show().plan!;const content=b.crate;assert.equal(ui.confirm(s,b.id,p=>p===exact).ok,true);assert.equal(b.a,Math.PI/2);assert.equal(b.crate,content);assert.deepEqual(b.crate,{bois:5,pierre:4,fibre:3});assert.equal(W.commitBuildingMove(s,exact).ok,false);
});
for(const loaded of [false,true])test('témoin casier '+loaded+' : vrai GLB source et mesh aperçu, owner/plan/pose/stock, dessin et seal requis (callbacks CPU)',async()=>{
 const {s,b}=camp(loaded),ui=createMovePreview(),plan=ui.show(s,b.id,b,Math.PI/2,false).plan!;assert.ok(plan);const part=await asset();
 const stage=new Group(),sourceRoot=new Group(),sourceMesh=new Mesh(part.geometry,part.material),root=new Group(),group=new Group(),mat=new MeshBasicMaterial({transparent:true,opacity:.6}),mesh=new Mesh(part.geometry,mat);
 stage.add(sourceRoot,root);sourceRoot.add(sourceMesh);root.add(group);group.add(mesh);sourceRoot.position.set(b.x,W.buildingBaseHeight(s,b),b.z);sourceRoot.rotation.y=b.a;
 assert.equal(mountedSupplyPart(stage,{b,root:sourceRoot,atelier:sourceMesh},b,W.buildingBaseHeight(s,b),part),true);assert.equal(mountedSupplyPart(stage,{b:{...b},root:sourceRoot,atelier:sourceMesh},b,W.buildingBaseHeight(s,b),part),false);
 const y=W.constructionGround(s,plan.pose.x,plan.pose.z)+.028;root.position.set(plan.pose.x,y,plan.pose.z);root.rotation.y=plan.pose.a;
 const path='../src/casier-move-preview.ts';const mod=await import(path);assert.equal(typeof mod.createCrateMoveWitness,'function');let draws=0,disposals=0;mesh.onAfterRender=()=>{draws++};const previous=mesh.onAfterRender;part.geometry.addEventListener('dispose',()=>disposals++);
 const w=mod.createCrateMoveWitness(stage,root,group,mat),input={owner:s,source:b,plan,part,mesh,y};const hit=()=> (mesh.onAfterRender as Function).call(mesh);const ready=()=>w.ready(s,plan);
 w.begin(input);assert.equal(ready(),false);w.seal();assert.equal(ready(),false);w.begin(input);hit();assert.equal(ready(),false);w.seal();assert.equal(ready(),true);
 assert.equal(w.ready({...s},plan),false);assert.equal(w.ready(s,{...plan}),false);root.position.x+=.1;assert.equal(ready(),false);root.position.x-=.1;stage.position.z=.2;assert.equal(ready(),false);stage.position.z=0;mesh.visible=false;assert.equal(ready(),false);mesh.visible=true;
 const g=mesh.geometry;mesh.geometry=g.clone();assert.equal(ready(),false);mesh.geometry=g;const other=new Mesh(g,mat);group.add(other);assert.equal(ready(),false);group.remove(other);
 const oldStock=b.crate;if(loaded){assert.ok(W.transferCrate(s,b.id,'bois','withdraw').ok);assert.equal(ready(),false);assert.ok(W.transferCrate(s,b.id,'bois','deposit').ok);}else{assert.ok(W.transferCrate(s,b.id,'bois','deposit').ok);assert.equal(ready(),false);assert.ok(W.withdrawCrate(s,b.id).ok);}assert.equal(b.crate,oldStock);
 w.begin(input);w.clear();hit();w.seal();assert.equal(ready(),false);w.dispose();assert.equal(mesh.onAfterRender,previous);assert.ok(draws>0);assert.equal(disposals,0);
});
