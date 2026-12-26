import {test} from 'node:test';import assert from 'node:assert/strict';
import {existsSync,readFileSync} from 'node:fs';import * as T from 'three';
import {installAlpineImageShim} from './alpine-image-shim.ts';import {canonicalTestRig} from './canonical-alpine-test-rig.ts';
import {readNativeMassifCampSave} from '../src/expedition-save.ts';import {presentationNativeMassif} from '../src/expedition-massif.ts';import {makeAlpineTerrainLayer} from '../src/massif-native-terrain.ts';
const api=async()=>{const p=new URL('../src/massif-camera-overview.ts',import.meta.url);assert.ok(existsSync(p),'helper pur Vue montagne absent');return import(p.href);};
test('Vue montagne : plafond y adapté à dimensions CSS, garde gain réel et refus des dimensions invalides',async()=>{
 const {mountainRequestedY,fitMountainSilhouette}=await api();
 assert.equal(mountainRequestedY(1100,704,8.694),24);assert.equal(mountainRequestedY(320,560,11.5),17);assert.equal(mountainRequestedY(844,390,8.694),14);
 for(const a of [[0,480,8],[480,0,8],[NaN,480,8],[480,Infinity,8],[480,480,0],[480,480,24]] as const)assert.equal(mountainRequestedY(...a),null);
 assert.equal(fitMountainSilhouette(8.694,24,32),24);assert.equal(fitMountainSilhouette(8.694,24,20),24*20/29);
 assert.equal(fitMountainSilhouette(8.694,14,14),null);assert.equal(fitMountainSilhouette(8.694,24,0),null);assert.equal(fitMountainSilhouette(8.694,24,NaN),null);
});
test('Vue montagne : vrai skin Naufrage 4914 vertices, taille CSS mesurée puis cap ou refus, frustum même caméra et vrai picking terrain',async()=>{
 const {mountainRequestedY,fitMountainSilhouette,applyMountainProjection,projectNaufrageBody,pickMountainTerrain}=await api();
 const fixture=JSON.parse(readFileSync(new URL('../experiments/massif-native-render/fixtures.json',import.meta.url),'utf8'))['317-camp'];
 const decoded=readNativeMassifCampSave(fixture);assert.equal(decoded.kind,'composite');assert.ok('session'in decoded);const s=decoded.session,v=presentationNativeMassif(s)!;
 const p=v.player,h=v.height(p.x,p.z),focus=new T.Vector3(p.x,h+.39,p.z),layer=makeAlpineTerrainLayer(v.site,'massif');layer.sync(p,35);layer.group.updateMatrixWorld(true);
 const shim=installAlpineImageShim(),rig=await canonicalTestRig();try{
 const frame=rig.draw(s,v,0,layer.group);assert.ok(frame);const model=rig.hero().scene!;
 for(const [w,hh] of [[1100,704],[320,560],[844,390]]){
  const near=8.694,aspect=w/hh,c=new T.OrthographicCamera(-near*aspect,near*aspect,near,-near,.18,176),original=c.uuid; c.position.copy(focus).add(new T.Vector3(0,Math.sin(.785)*62,Math.cos(.785)*62));c.lookAt(focus);c.updateMatrixWorld(true);
  const nearMatrix=c.projectionMatrix.toArray(),nearWorld=c.matrixWorld.toArray(),requested=mountainRequestedY(w,hh,near)!;assert.ok(requested);
  assert.equal(applyMountainProjection(c,focus,requested,w,hh,-.65),true);assert.equal(c.uuid,original);assert.equal(c.near,.18);assert.equal(c.far,176);
  assert.notDeepEqual(c.projectionMatrix.toArray(),nearMatrix);assert.notDeepEqual(c.matrixWorld.toArray(),nearWorld);
  const first=projectNaufrageBody(model,c,w,hh)!;assert.ok(first);assert.equal(first.vertices,4914);assert.ok(first.inside);
  // Independent brute projection of all genuine posed skin vertices, no bbox or static gear.
  const mesh=model.getObjectByName('Naufrage') as T.SkinnedMesh;assert.ok(mesh instanceof T.SkinnedMesh);
  const point=new T.Vector3(),ys=[] as number[];for(let i=0;i<mesh.geometry.getAttribute('position').count;i++)ys.push(mesh.getVertexPosition(i,point).applyMatrix4(mesh.matrixWorld).project(c).y);
  assert.ok(Math.abs(first.height-(Math.max(...ys)-Math.min(...ys))*hh/2)<1e-8);
  const y=fitMountainSilhouette(near,requested,first.height);
  if(y===null){assert.ok(hh<450);continue;}
  assert.ok(y>=near*1.15&&y<=requested);
  assert.equal(applyMountainProjection(c,focus,y,w,hh,-.65),true);assert.ok(projectNaufrageBody(model,c,w,hh)!.height>=28);
  const rect={left:12,top:70,width:w,height:hh},pick=pickMountainTerrain(layer.group,c,rect,12+w/2,70+hh/2);assert.ok(pick,'actual mesh centre hit');
  const rp=new T.Vector3(pick.x,pick.y,pick.z).project(c);assert.ok(Math.abs(rp.x)<1e-7&&Math.abs(rp.y)<1e-7);assert.ok(Math.abs(v.height(pick.x,pick.z)-pick.y)<.3);
  assert.equal(pickMountainTerrain(layer.group,c,rect,0,0),null);assert.equal(c.uuid,original);
 }
 rig.actorCarrier.position.x+=1000;rig.actorCarrier.updateWorldMatrix(true,true);const c=new T.OrthographicCamera(-10,10,10,-10,.18,176);c.position.set(p.x,h+20,p.z+20);c.lookAt(focus);c.updateMatrixWorld(true);assert.equal(projectNaufrageBody(model,c,320,480)!.inside,false);
 }finally{rig.dispose();shim.restore();layer.dispose();}
});
