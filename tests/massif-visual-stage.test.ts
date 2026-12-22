import {test} from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import * as T from 'three';
import {readMassifSession,saveMassifSession,presentationMassif} from '../src/massif.ts';
const lib=async()=>{const m=await import('../src/massif-visual.ts').catch(e=>{if(e?.code!=='ERR_MODULE_NOT_FOUND')throw e;return {} as any;});assert.equal(typeof m.makeMassifStage,'function','missing Massif stage');return m;};
const fixture=(seed:number,key:string)=>{const raw=readFileSync(new URL('../experiments/massif-recovery/fixtures/'+seed+'-'+key+'.json',import.meta.url),'utf8'),s=readMassifSession(raw);assert.ok(s);assert.equal(saveMassifSession(s),raw);return s;};
const close=(a:number,b:number,e=.0001)=>assert.ok(Math.abs(a-b)<e,`${a} != ${b}`);
const options={sledUrl:null,heroUrl:null,boatUrl:null,capeUrl:null};
for(const seed of [42,317])test('reprise vraie glisse, pose/patins, caméra et carnet inchangé '+seed,async()=>{
 const api=await lib(),s=fixture(seed,'mid'),d=presentationMassif(s)!,raw=saveMassifSession(s),stage=api.makeMassifStage(d.site,d.dent,options);
 stage.sync(s,{elapsed:0,reduced:true,reach:28});assert.equal(stage.sled.visible,true);assert.ok(stage.rider.visible&&!stage.walker.visible&&!stage.rower.visible);
 close(stage.sled.position.x,d.player.x);close(stage.sled.position.z,d.player.z);
 stage.group.updateMatrixWorld(true);const dir=stage.sled.localToWorld(new T.Vector3(0,0,.4)).sub(stage.sled.position);const forward=new T.Vector2(dir.x,dir.z).normalize();
 close(forward.x,Math.sin(d.player.a),.025);close(forward.y,Math.cos(d.player.a),.025);
 for(const x of [-.32,.32])for(const z of [-.45,.45]){
  const p=stage.sled.localToWorld(new T.Vector3(x,0,z));assert.ok(p.y>=d.site.height({x:p.x,z:p.z})-.002,'patin dans terrain');
 }
 close(stage.cameraTarget().x,d.player.x);close(stage.cameraTarget().z,d.player.z);close(stage.boat.position.x,d.boat.x);close(stage.boat.position.z,d.boat.z);
 assert.equal(saveMassifSession(s),raw);stage.dispose();assert.equal(stage.group.children.length,0);
});
for(const seed of [42,317])test('modes réels mutuellement exclusifs : mer, marche, retour Dent, reprise '+seed,async()=>{
 const api=await lib(),s=fixture(seed,'marine'),d=presentationMassif(s)!,stage=api.makeMassifStage(d.site,d.dent,options);
 stage.sync(s,{elapsed:0,reduced:true,reach:36});assert.ok(stage.rower.visible&&!stage.walker.visible&&!stage.sled.visible);close(stage.boat.position.x,d.boat.x);close(stage.boat.position.z,d.boat.z);
 const mask=stage.waterMask();assert.ok(mask&&mask.spans.length===13&&mask.spans.some((x:T.Vector2)=>x.x<x.y));
 const q=fixture(seed,'quai'),qv=presentationMassif(q)!;stage.sync(q,{elapsed:.1,reduced:true,reach:36});
 assert.ok(stage.walker.visible&&!stage.rower.visible&&!stage.sled.visible);close(stage.walker.position.x,qv.player.x);close(stage.walker.position.y,qv.site.height(qv.player)+.032);
 assert.ok(stage.carriedSled.visible===!!q.sled);
 const returned=fixture(seed,'returned');assert.equal(presentationMassif(returned),null);stage.sync(returned,{elapsed:.2,reduced:true,reach:36});assert.equal(stage.group.visible,false);assert.equal(stage.stats().tiles,0);
 const mid=fixture(seed,'mid');stage.sync(mid,{elapsed:.3,reduced:true,reach:36});assert.ok(stage.group.visible&&stage.sled.visible);assert.ok(stage.stats().tiles>0);
 stage.sync(null,{elapsed:0,reduced:true});assert.equal(stage.group.visible,false);stage.dispose();stage.dispose();
});
test('host garde ses acteurs sans doublon : porté visible à pied et pilote luge unique',async()=>{
 const api=await lib(),s=fixture(42,'quai'),d=presentationMassif(s)!,stage=api.makeMassifStage(d.site,d.dent,{...options,externalActors:true});
 stage.sync(s,{elapsed:0,reduced:true});assert.ok(!stage.boat.visible&&!stage.walker.visible&&!stage.rower.visible);
 let item=stage.carriedSled;for(let p:T.Object3D|null=item;p;p=p.parent)assert.ok(p.visible,'carried sled hidden behind host actor flag');
 stage.sync(fixture(42,'mid'),{elapsed:.1,reduced:true});assert.ok(stage.sled.visible&&stage.rider.visible&&!stage.carriedSled.visible);
 stage.dispose();
});
const url=(path:string)=>'data:model/gltf-binary;base64,'+readFileSync(new URL(path,import.meta.url)).toString('base64');
test('GLB vrais : luge gabarit et héros skinné accroupi, reprise, refus et load tardif',async()=>{
 const globals=globalThis as any,keys=['self','createImageBitmap','ProgressEvent'],save=keys.map(k=>[k,Object.getOwnPropertyDescriptor(globals,k)] as const);
 try{
  globals.self=globalThis;globals.createImageBitmap=async()=>({width:512,height:512});globals.ProgressEvent??=class extends Event{constructor(t:string,o:any){super(t);Object.assign(this,o);}};
  const api=await lib(),s=fixture(42,'mid'),d=presentationMassif(s)!,raw=saveMassifSession(s);
  const urls={sledUrl:url('../src/assets/traineau-alpin.glb'),heroUrl:url('../src/assets/naufrage.glb'),boatUrl:url('../src/assets/canot.glb'),capeUrl:null};
  const stage=api.makeMassifStage(d.site,d.dent,urls);stage.sync(s,{elapsed:0,reduced:true});await stage.ready;
  assert.equal(stage.status().sled,'blender');assert.equal(stage.status().rider,'blender');assert.equal(stage.status().boat,'blender');assert.equal(stage.status().hero,'blender');
  const rider=stage.rider.getObjectByName('Naufrage')!;assert.ok(rider instanceof T.SkinnedMesh);
  stage.group.updateMatrixWorld(true);const rig=stage.rider;
  for(const [side,x] of [['L',.136],['R',-.136]] as const){
   const sole=rig.getObjectByName('Sole_'+side)!;assert.ok(sole);const local=stage.sled.worldToLocal(sole.getWorldPosition(new T.Vector3()));
   close(local.x,x,.003);close(local.y,.36,.003);close(local.z,.035,.003);
  }
  const hips=rig.getObjectByName('Hips')!;const hp=stage.sled.worldToLocal(hips.getWorldPosition(new T.Vector3()));close(hp.y,.49,.003);close(hp.z,-.18,.003);
  // The actual weighted skin, not merely its marker, stays above the wooden deck.
  for(const name of ['Hips','Foot_L','Foot_R']){
   const b=new T.Box3(),mesh=rider as T.SkinnedMesh,g=mesh.geometry,pos=g.getAttribute('position'),idx=g.getAttribute('skinIndex'),weights=g.getAttribute('skinWeight');
   for(let i=0;i<pos.count;i++)for(let k=0;k<4;k++)if(weights.getComponent(i,k)>.4&&mesh.skeleton.bones[idx.getComponent(i,k)]?.name===name){
    const v=mesh.getVertexPosition(i,new T.Vector3());mesh.localToWorld(v);stage.sled.worldToLocal(v);b.expandByPoint(v);
   }
   assert.ok(!b.isEmpty()&&b.min.y>=.351,'skin penetrates the deck '+name);
  }
  assert.equal(saveMassifSession(s),raw);
  stage.sync(fixture(42,'quai'),{elapsed:.1,reduced:true});assert.ok(!stage.sled.visible&&stage.walker.visible);
  stage.sync(s,{elapsed:.2,reduced:true});assert.ok(stage.sled.visible&&stage.rider.visible);assert.equal(stage.status().rider,'blender');
  const owner=new T.Group();owner.add(stage.group);stage.dispose();assert.equal(owner.children.length,0);
  const late=api.makeMassifStage(d.site,d.dent,urls);late.dispose();await late.ready;assert.equal(late.group.children.length,0);
  const bad=api.makeMassifStage(d.site,d.dent,{sledUrl:'data:model/gltf-binary;base64,AAE=',heroUrl:urls.sledUrl,boatUrl:urls.sledUrl,capeUrl:null});
  bad.sync(s,{elapsed:0,reduced:true});await bad.ready;assert.equal(bad.status().sled,'secours');assert.equal(bad.status().rider,'secours');assert.equal(bad.status().boat,'secours');assert.ok(bad.sled.visible&&bad.rider.visible);bad.dispose();
 }finally{for(const [k,d] of save){if(d)Object.defineProperty(globals,k,d);else delete globals[k];}}
});
