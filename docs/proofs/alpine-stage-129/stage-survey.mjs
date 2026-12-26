/** Supplemental reproducible native geometric survey, no GPU/pixel claim and no mutation. */
import * as T from 'three';
import assert from 'node:assert/strict';import {readFileSync} from 'node:fs';
import {createExpeditionStaticStage} from '../../../src/alpine-static-stage.ts';
import {readNativeDentSave,readNativeMassifCampSave,saveExpedition} from '../../../src/expedition-save.ts';
import {dentIsland} from '../../../src/dent-terrain.ts';import {massifIsland} from '../../../src/massif-terrain.ts';
import {nativeCampGeometry} from '../../../src/expedition-massif-camp.ts';
import manifest from '../../../src/alpine-assets.contract.json' with {type:'json'};
import dent from '../../../experiments/dent-render-lab/fixtures.json' with {type:'json'};import massif from '../../../experiments/massif-native-render/fixtures.json' with {type:'json'};
import {installAlpineImageShim} from '../../../tests/alpine-image-shim.ts';
const urls=Object.fromEntries(Object.entries(manifest).map(([k,v])=>[k,'data:model/gltf-binary;base64,'+readFileSync(new URL('../../../'+v.path,import.meta.url)).toString('base64')]));
const shim=installAlpineImageShim();
try{for(const seed of [42,317])for(const zone of ['dent','massif']){
 const raw=zone==='dent'?dent.find(x=>x.seed===seed).approachDay:massif[seed+'-camp'],r=zone==='dent'?readNativeDentSave(raw):readNativeMassifCampSave(raw);assert.equal(r.kind,'composite');const session=r.session,owner={owner:{},epoch:{},session},scene=new T.Scene(),stage=createExpeditionStaticStage(scene,()=>owner,{urls});
 try{const receipt=await stage.prepare();assert.ok(receipt&&stage.valid(receipt));const group=stage.group();assert.ok(group&&group.parent===null&&!group.visible);
 const d=dentIsland(seed),m=zone==='massif'?massifIsland(seed,session.massif.profile):null;let maxHeightError=0,terrainVertices=0,terrainTris=0,snowVertices=0,meshCount=0,wallBottomContact=0,maxWallBottomError=0,authoredMeshes=0;
 group.traverse(o=>{if(!(o instanceof T.Mesh))return;meshCount++;if(o.userData.assetUnit)authoredMeshes++;
  const p=o.geometry.getAttribute('position');if(o.name==='dent-relief-native'||o.name.startsWith('dent-alpine-terrain-')||o.name.startsWith('massif-alpine-terrain-')){
   const site=o.name.startsWith('dent')?d:m;assert.ok(site);terrainTris+=o.geometry.index.count/3;for(let i=0;i<p.count;i++){const expected=site.height({x:p.getX(i),z:p.getZ(i)});maxHeightError=Math.max(maxHeightError,Math.abs(expected-p.getY(i)));terrainVertices++;if(expected>=site.snowline)snowVertices++;}return;}
  if(/^(dent-wall-|massif-refuge-\d+-wall-)/.test(o.name)){const site=o.name.startsWith('dent')?d:m;assert.ok(site);for(let i=0;i<p.count;i++){const y=site.height({x:p.getX(i),z:p.getZ(i)}),err=p.getY(i)-y;assert.ok(err>=-.002);if(Math.abs(err)<.002){wallBottomContact++;maxWallBottomError=Math.max(maxWallBottomError,Math.abs(err));}}}
 });
 assert.ok(maxHeightError<.002&&maxWallBottomError<.002&&terrainVertices>3000&&snowVertices>0&&wallBottomContact>0);
 const camp=zone==='massif'?nativeCampGeometry(session):null;assert.ok(stage.show(receipt));assert.equal(saveExpedition(session),raw);assert.equal(stage.group().parent,scene);
 console.log(JSON.stringify({seed,zone,terrainVertices,terrainTris,snowVertices,maxHeightError,maxWallBottomError,wallBottomContact,meshCount,authoredMeshes,paidCamp:!!camp?.roof&&!!camp?.fire,carnetExact:true,diagnosticScene:true}));
 }finally{stage.dispose();}
 }}finally{assert.ok(shim.images.every(x=>x.closed===1));shim.restore();}
