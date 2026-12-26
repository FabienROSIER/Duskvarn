import test from 'node:test';
import assert from 'node:assert/strict';
import {Group,Mesh,MeshBasicMaterial} from 'three';
import {GLTFLoader} from 'three/addons/loaders/GLTFLoader.js';
import {readFileSync} from 'node:fs';
import {selectSawmill} from '../src/scierie-modele.ts';
import {selectStationUpgrades,stationVariant} from '../src/station-upgrades.ts';
import {createMovePreview} from '../src/deplacement-interface.ts';
import * as g from '../src/world.ts';
const read=async(a:string)=>{const env=globalThis as any;env.self=globalThis;env.createImageBitmap=async()=>({width:1024,height:1024,close(){}});try{const b=readFileSync(new URL(a,import.meta.url));return (await new GLTFLoader().parseAsync(b.buffer.slice(b.byteOffset,b.byteOffset+b.byteLength),'')).scene;}finally{delete env.self;delete env.createImageBitmap;}};
function camp(up=false){const s=g.newWorld(118);Object.assign(s.player,{x:-9,z:14.2});s.bag={bois:50,pierre:50,fibre:50,baies:0};s.atelier={...g.stock(s),bench2:true,planche:3,corde:3};assert.ok(g.place(s,'mur',{x:-9,z:17},Math.PI/4).ok);assert.ok(g.place(s,'scierie',{x:-7.5,z:15},0).ok);const b=s.buildings[1];if(up)assert.ok(g.manage(s,b.id,'improve').ok);return {s,b};}
test('native UI move protocol refuses undrawn saw plan, then only exact displayed receipt may confirm, not a cloned or replaced plan',()=>{
 const {s,b}=camp(),ui=createMovePreview(),raw=g.serialize(s),show=()=>ui.show(s,b.id,b,Math.PI/2,false);
 assert.ok(show().plan);assert.equal(ui.confirm(s,b.id).ok,false);assert.equal(g.serialize(s),raw);
 const first=show().plan!;show();assert.equal(ui.confirm(s,b.id,p=>p===first).ok,false);assert.equal(g.serialize(s),raw);
 assert.ok(show().plan);assert.equal(ui.confirm(s,b.id,()=>{ui.clear();return true;}).ok,false);assert.equal(g.serialize(s),raw);
 const good=show().plan!;assert.equal(ui.confirm(s,b.id,p=>p===good).ok,true);assert.equal(b.a,Math.PI/2);assert.equal(g.commitBuildingMove(s,good).ok,false);
});
for(const up of [false,true])test('authentic Blender I/II '+up+' — exact source, plan and both actual draw callbacks required; shared geometry not disposed',async()=>{
 const {s,b}=camp(up),ui=createMovePreview(),plan=ui.show(s,b.id,b,Math.PI/2,false).plan!;assert.ok(plan);
 const model=selectSawmill(await read('../src/assets/scierie.glb'))!,pack=selectStationUpgrades(await read('../src/assets/ateliers-ameliorations.glb'))!;assert.ok(model&&pack);
 const part=stationVariant('Scierie',up,model.base,pack).part!,stage=new Group(),root=new Group(),group=new Group(),mat=new MeshBasicMaterial({transparent:true,opacity:.6}),base=new Mesh(part.geometry,mat),blade=new Mesh(model.blade.geometry,mat);
 stage.add(root);root.add(group);group.add(base,blade);blade.position.y=1.55;const y=g.constructionGround(s,plan.pose.x,plan.pose.z)+.028;root.position.set(plan.pose.x,y,plan.pose.z);root.rotation.y=plan.pose.a;
 const path='../src/scierie-move-preview.ts';const mod=await import(path);assert.equal(typeof mod.createSawmillMoveWitness,'function');
 let draws=0,disposals=0;base.onAfterRender=()=>{draws++;};part.geometry.addEventListener('dispose',()=>disposals++);const previous=base.onAfterRender;
 const w=mod.createSawmillMoveWitness(stage,root,group,base,blade,mat),input={owner:s,source:b,plan,level:up,part,bladePart:model.blade,y};
 const hit=(mesh:Mesh)=>(mesh.onAfterRender as Function).call(mesh);const ready=()=>w.ready(s,plan);
 w.begin(input);assert.equal(ready(),false);hit(base);w.seal();assert.equal(ready(),false);w.begin(input);hit(base);hit(blade);assert.equal(ready(),false,'callbacks alone are not completed render');w.seal();assert.equal(ready(),true);
 assert.equal(w.ready({...s},plan),false);assert.equal(w.ready(s,{...plan}),false);root.position.x+=.1;assert.equal(ready(),false);root.position.x-=.1;
 stage.position.x=.1;assert.equal(ready(),false);stage.position.x=0;
 group.visible=false;assert.equal(ready(),false);group.visible=true;const old=blade.geometry;blade.geometry=old.clone();assert.equal(ready(),false);blade.geometry=old;
 b.improved=!up;assert.equal(ready(),false);if(up)b.improved=true;else delete b.improved;
 w.begin(input);assert.equal(ready(),false);w.clear();hit(base);hit(blade);w.seal();assert.equal(ready(),false);w.dispose();assert.equal(base.onAfterRender,previous);assert.ok(draws>0);assert.equal(disposals,0);
});
