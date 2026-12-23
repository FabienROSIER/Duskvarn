import {test} from 'node:test';import assert from 'node:assert/strict';
import {makeMassifNativeScene} from '../src/massif-native-scene.ts';
import {readFileSync} from 'node:fs';
import {massifIsland,initialMassifProfile} from '../src/massif-terrain.ts';
import {Mesh,Frustum,Matrix4,OrthographicCamera,Raycaster,FrontSide,DoubleSide} from 'three';
const entries={refuges:'../src/assets/refuge-alpin.glb',balise:'../src/assets/balise-cotiere.glb',combe:'../art/massif-combe/CombeAlpine.glb',toit:'../art/abri-alpin-m3-prospectif/AbriAlpinM3.glb',feu:'../src/assets/foyer.glb',hero:'../src/assets/naufrage.glb',canot:'../src/assets/canot.glb'} as const;
const urls=Object.fromEntries(Object.entries(entries).map(([k,p])=>[k,'data:model/gltf-binary;base64,'+readFileSync(new URL(p,import.meta.url)).toString('base64')])) as Record<keyof typeof entries,string>;
const g=globalThis as any;g.self=g;g.createImageBitmap=async()=>({width:512,height:512});g.ProgressEvent??=class extends Event{constructor(t:string,i?:object){super(t);Object.assign(this,i);}};
test('world-space Blender refuge walls retain valid frustum bounds and real ray contacts on both native profiles',async()=>{
 for(const seed of [42,317]){
  const stage=makeMassifNativeScene(seed,{urls,timeout:5000}),site=massifIsland(seed,initialMassifProfile(seed));
  try{await stage.request();stage.group.updateMatrixWorld(true);
   for(const [i,shelter] of site.shelters.entries()){
    const h=site.height(shelter.center),cam=new OrthographicCamera(-12,12,12,-12,.18,176);
    cam.position.set(shelter.center.x,h+Math.sin(.66)*62,shelter.center.z+Math.cos(.66)*62);cam.lookAt(shelter.center.x,h,shelter.center.z);cam.updateMatrixWorld(true);
    const frustum=new Frustum().setFromProjectionMatrix(new Matrix4().multiplyMatrices(cam.projectionMatrix,cam.matrixWorldInverse));
    for(let j=0;j<shelter.walls.length;j++){
     const m=stage.group.getObjectByName(`massif-refuge-${i}-wall-${j}`);assert.ok(m instanceof Mesh);assert.ok(m.frustumCulled,'retain normal culling');
     assert.ok(frustum.intersectsObject(m),`seed ${seed}: refuge ${i}, wall ${j} culled despite its world-space position`);
     const box=m.geometry.boundingBox!;const center=box.getCenter(new Vector3());const ray=new Raycaster(new Vector3(center.x,box.max.y+3,center.z),new Vector3(0,-1,0));
     assert.ok(ray.intersectObject(m).length>0,`seed ${seed}: wall ${i}/${j} loses physical mesh contact`);
    }
   }
  }finally{stage.dispose();}
 }
});
test('native stage loads real GLBs offstage and wrong hash gate cannot mount',async()=>{
 const stage=makeMassifNativeScene(42,{urls,timeout:5000});assert.equal(stage.group.visible,false);assert.equal(stage.status().hero,'attente');assert.equal(stage.status().seed,42);await stage.request();assert.equal(stage.group.visible,false);for(const k of Object.keys(entries))assert.equal(stage.status()[k as keyof typeof entries],'blender',k);assert.equal(stage.status().profile,initialMassifProfile(42));
 assert.ok(stage.group.getObjectByName('massif-refuge-0-wall-0') instanceof Mesh);assert.ok(stage.group.getObjectByName('massif-marker') instanceof Mesh);stage.dispose();assert.equal(stage.status().hero,'indisponible');assert.equal(stage.group.children.length,0);
 const wrong=makeMassifNativeScene(317,{urls:{...urls,toit:urls.combe},timeout:5000});await wrong.request();assert.equal(wrong.status().toit,'indisponible');assert.equal(wrong.group.visible,false);wrong.dispose();
});

import {readExpeditionSave,readNativeDentSave,readNativeMassifSave,readNativeMassifCampSave,saveExpedition,deriveDentCopy,deriveMoulinCopy,deriveMassifCopy} from '../src/expedition-save.ts';
import {stepExpeditionSession,type ExpeditionSession} from '../src/expedition-session.ts';
import {interactClochesSession,poseClochesSession} from '../src/cloches-session.ts';
import {nativeDentPassage,interactNativeDent,poseNativeDent,presentationNativeDent,stepNativeDent} from '../src/expedition-dent.ts';
import {nativeMassifPassage,interactNativeMassif,poseNativeMassif,presentationNativeMassif} from '../src/expedition-massif.ts';
import {dentIsland} from '../src/dent-terrain.ts';
import {chargeMoulin,setMoulinEnabled,moulinView,takeMoulinPlanks,validMoulinMachine,moulinWind} from '../src/moulin.ts';
import {dist,stock} from '../src/world.ts';
type Point={x:number;z:number};
const fixtures=JSON.parse(readFileSync(new URL('../experiments/dent-render-lab/fixtures.json',import.meta.url),'utf8'));
const millFixture=JSON.parse(readFileSync(new URL('../experiments/expedition-v11-store-e2/fixture.json',import.meta.url),'utf8'));
const idle={steer:0,throttle:0};
function runner(initial:ExpeditionSession,paid:boolean){
 let s=initial,ticks=0,total=0;
 const tick=(dt:number,helm=idle,dir:Point={x:0,z:0})=>{
  const w=s.cloches.world,before=w.t,v=moulinView(s),reserved=s.moulin?.job!==undefined;stepExpeditionSession(s,dt,helm,dir);
  assert.equal(s.cloches.world,w);const elapsed=w.t-before;assert.ok(Math.abs(elapsed-Math.min(dt,.25))<1e-8,'one clock');
  if(paid){const now=moulinView(s)!;assert.equal(now.source+(s.moulin?.job?3:0)+now.rack+now.issued,12);assert.ok(validMoulinMachine(w,s.moulin));const saw=w.buildings.find(b=>b.id===s.moulin!.sawId)!;
   const available=(reserved?v!.duration-v!.dose:0)+Math.min(Math.floor(v!.source/3),Math.floor((12-v!.rack)/3)-(reserved?1:0))*v!.duration;
   const expected=Math.min(available,elapsed*moulinWind(w,saw,before+elapsed/2).power);
   assert.ok(Math.abs(now.energy-v!.energy-expected)<1e-6,'exact single native service energy');}
  assert.equal(w.died,0);ticks++;total+=elapsed;
 };
 const row=(q:Point,pose:()=>{x:number;z:number;heading:number;speed:number})=>{
  for(let i=0;i<22000;i++){const p=pose(),dx=q.x-p.x,dz=q.z-p.z,L=Math.hypot(dx,dz);if(L<.87&&Math.abs(p.speed)<.35)return;
   const a=Math.atan2(dx,dz)-p.heading,delta=Math.atan2(Math.sin(a),Math.cos(a));tick(1/60,{steer:Math.max(-1,Math.min(1,delta*3)),throttle:Math.abs(delta)<.3&&L>.74?Math.min(.75,L*.48):0});
  }assert.fail('Q not reached '+JSON.stringify(q));
 };
 const walk=(q:Point,pose:()=>Point,gap=.11)=>{
  for(let i=0;i<10000;i++){const p=pose(),L=dist(p,q);if(L<gap)return;tick(1/60,idle,{x:(q.x-p.x)/L,z:(q.z-p.z)/L});}assert.fail('foot not reached '+JSON.stringify(q));
 };
 const warm=()=>{for(let i=0;s.cloches.world.player.temp<99.99&&i<1600;i++)tick(.25);assert.ok(s.cloches.world.player.temp>=96,'actual shelter warms');};
 return {get:()=>s,replace:(next:ExpeditionSession)=>s=next,tick,row,walk,warm,metrics:()=>({ticks,total})};
}
function start(seed:number,paid:boolean){
 if(paid){
  const old=millFixture.raw,derived=deriveMoulinCopy(old,millFixture.saw,millFixture.box,true);assert.ok(derived.ok);
  for(let i=0;i<4;i++)assert.ok(chargeMoulin(derived.session,3).ok);
  assert.ok(setMoulinEnabled(derived.session,true).ok);return derived.session;
 }
 const old=fixtures.find((f:any)=>f.seed===seed).backup,r=readExpeditionSave(old);assert.ok(r.kind==='legacy');assert.equal(saveExpedition(r.session),old);return r.session;
}
function reachMassifGate(seed:number,paid:boolean){
 const r=runner(start(seed,paid),paid),s=r.get,w=()=>s().cloches.world,d=dentIsland(seed),dock=w().chart.docks.shoal;
 r.walk(dock.land,()=>w().player,1.3);assert.ok(interactClochesSession(s().cloches).ok);
 for(const q of [{x:dock.berth.x-12,z:dock.berth.z},{x:dock.berth.x-12,z:-30},{x:d.center.x,z:-30}])r.row(q,()=>poseClochesSession(s().cloches));
 assert.ok(nativeDentPassage(s()));const old=saveExpedition(s()),dent=deriveDentCopy(old,true);assert.ok(dent.ok);r.replace(dent.session);
 r.row(d.dock.berth,()=>poseNativeDent(s()));assert.ok(interactNativeDent(s()).ok);
 const wrongGate=saveExpedition(s());assert.equal(deriveMassifCopy(wrongGate,true).ok,false);assert.equal(saveExpedition(s()),wrongGate);
 for(const q of d.west.slice(1))r.walk(q,()=>presentationNativeDent(s())!.player);
 r.warm();for(const q of d.east)r.walk(q,()=>presentationNativeDent(s())!.player);
 assert.ok(interactNativeDent(s()).ok);
 for(const q of [{x:d.center.x+26,z:d.dock.berth.z},{x:d.center.x+26,z:-126}])r.row(q,()=>poseNativeDent(s()));
 assert.equal(s().dent?.seen,true);assert.ok(nativeMassifPassage(s()));return r;
}

import {deriveMassifCampCopy} from '../src/expedition-save.ts';
import {combeGeometry,enableNativeCombe,gatherNativeCombe,placeNativeMassifCamp,nativeCampGeometry} from '../src/expedition-massif-camp.ts';
import {createServer} from 'node:http';
import {Box3,Vector3} from 'three';
import {writeFileSync,mkdirSync} from 'node:fs';
test('only a real intervening refuge wall is translucent for the actual avatar, and rotation restores every original material',async()=>{
 const nativeFixtures=JSON.parse(readFileSync(new URL('../experiments/massif-native-render/fixtures.json',import.meta.url),'utf8'));
 const returned317=JSON.parse(readFileSync(new URL('../docs/proofs/m3-e3-thermal-app-126/317-refuge-pair.json',import.meta.url),'utf8')).current.primary;
 for(const seed of [42,317]){
  const stage=makeMassifNativeScene(seed,{urls,timeout:5000}),site=massifIsland(seed,initialMassifProfile(seed));
  try{await stage.request();const opened=readNativeMassifCampSave(seed===317?returned317:nativeFixtures['42-quay']);assert.ok(opened.kind==='composite');const s=opened.session;
   if(seed===42){for(const q of [site.shelters[2]!.approach,site.shelters[2]!.center]){for(let i=0;i<10000;i++){const p=presentationNativeMassif(s)!.player,L=dist(p,q);if(L<.11)break;stepExpeditionSession(s,1/60,{steer:0,throttle:0},{x:(q.x-p.x)/L,z:(q.z-p.z)/L});}}}
   const v=presentationNativeMassif(s)!;assert.equal(v.exposure.covered,true);const raw=saveExpedition(s);assert.ok(stage.sync(s,.016,true));const p=new Vector3(v.player.x,site.height(v.player),v.player.z);
   const walls:Mesh[]=[];for(let i=0;i<3;i++)for(let j=0;j<3;j++){const ob=stage.group.getObjectByName(`massif-refuge-${i}-wall-${j}`);assert.ok(ob instanceof Mesh);walls.push(ob);}
   const material=walls.map(w=>w.material),geometry=walls.map(w=>w.geometry),roof=stage.group.getObjectByName('massif-refuge-2-roof');assert.ok(roof);assert.equal(roof.visible,false);
   // Camera looks down toward the player; at angles facing the opening no wall intervenes.
   for(const [az,expected] of [[0,-1],[Math.PI/2,7],[Math.PI,8],[Math.PI*1.5,6],[0,-1]]){
    const dir=new Vector3(Math.sin(az!)*Math.cos(.66),Math.sin(.66),Math.cos(az!)*Math.cos(.66));
    // Optional call intentionally makes the first RED assert on actual material behavior, not missing method.
    stage.veilRefugeWalls(dir,p);
    for(const [i,m] of walls.entries()){
     assert.equal(m.visible,true,'never remove a wall');assert.equal(m.geometry,geometry[i]);assert.equal(m.frustumCulled,true);
     if(i===expected){assert.notEqual(m.material,material[i],`seed ${seed}, angle ${az}: intervening wall remains opaque`);const mat=m.material as any;assert.ok(mat.transparent&&mat.opacity>=.25&&mat.opacity<=.30&&!mat.depthWrite,'wall remains partly visible without excessive multi-face attenuation');assert.equal(mat.side,FrontSide,'veil renders only the authored front faces');assert.equal((material[i] as any).side,DoubleSide,'opaque original untouched');assert.equal(mat.map,(material[i] as any).map,'reuse only the original Blender atlas');
      // Incoming camera ray through the actual wall: front-only cuts repeated alpha compositing while retaining physical mesh hits.
      const center=p.clone().add(new Vector3(0,.8,0)),ray=new Raycaster(center.clone().addScaledVector(dir,6),dir.clone().negate(),.01,5.99);const front=ray.intersectObject(m).length;m.material=material[i]!;const both=ray.intersectObject(m).length;m.material=mat;assert.ok(front>0&&front<both,`seed ${seed}, angle ${az}: front=${front}, both=${both}`);
      stage.veilRefugeWalls(dir,p);assert.equal(m.material,mat,'no flickering when a previously veiled wall is raycast next frame');}
     else assert.equal(m.material,material[i],`seed ${seed}, angle ${az}: non-intervening wall modified`);
    }
    assert.equal(roof.visible,false);assert.equal(saveExpedition(s),raw,'presentation only');
   }
   stage.veilRefugeWalls(new Vector3(1,.75,0),p);stage.veilRefugeWalls(new Vector3(1,.75,0),null);for(let i=0;i<walls.length;i++)assert.equal(walls[i]!.material,material[i]);
   stage.veilRefugeWalls(new Vector3(-1,.75,0),p.clone().add(new Vector3(30,0,0)));for(let i=0;i<walls.length;i++)assert.equal(walls[i]!.material,material[i]);
  }finally{stage.dispose();}
 }
});
const snapshots:Record<string,string>={};
for(const seed of [42,317])test('real native scene, paid camp and exact four Blender contacts '+seed,async()=>{
 const r=reachMassifGate(seed,false),s=r.get,source=saveExpedition(s()),derived=deriveMassifCampCopy(source,true);assert.ok(derived.ok);r.replace(derived.session);
 const stage=makeMassifNativeScene(seed,{urls,timeout:5000}),f=massifIsland(seed,initialMassifProfile(seed)),g=combeGeometry(f);await stage.request();assert.equal(stage.ready(),true);assert.equal(stage.group.visible,false);
 const pose=()=>presentationNativeMassif(s())!.player;
 const check=(name:string)=>{const raw=saveExpedition(s());assert.equal(stage.sync(s(),.016,true),true);assert.equal(saveExpedition(s()),raw);snapshots[seed+'-'+name]=raw;};check('sea');
 r.row(f.dock.berth,()=>poseNativeMassif(s()));assert.ok(interactNativeMassif(s()).ok);assert.ok(enableNativeCombe(s(),true).ok);check('quay');
 const landmarkRead=saveExpedition(s()),visibleLandmarks=stage.visibleLandmarks(),marker=stage.group.getObjectByName('massif-marker')!;
 assert.equal(visibleLandmarks.length,f.shelters.length+1);assert.deepEqual(visibleLandmarks.at(-1),{x:marker.position.x,z:marker.position.z});assert.ok(f.shelters.every(sh=>visibleLandmarks.some(q=>q.x===sh.center.x&&q.z===sh.center.z)));assert.equal(saveExpedition(s()),landmarkRead);
 for(let i=0;i<4;i++){const node=s().massifCamp!.nodes![i],m=stage.group.getObjectByName(node.id);assert.ok(m instanceof Mesh);assert.equal(m.position.x,node.x);assert.equal(m.position.z,node.z);assert.equal(m.position.y,f.height(node));assert.ok(m.visible);}
 r.walk(f.shelters[2].approach,pose);r.walk(f.shelters[2].center,pose);r.warm();r.walk(f.shelters[2].approach,pose);
 for(const q of [f.at(0,122),...f.west.slice(4).reverse(),g.approaches[0],g.center])r.walk(q,pose);
 for(let i=0;i<4;i++){
  const n=s().massifCamp!.nodes![i];r.walk(g.center,pose);const q=i<2?{x:n.x+(i===0?1.6:-1.6),z:n.z}:{x:n.x,z:n.z-1.6};r.walk(q,pose,.04);let acts=0;
  while(n.left>0){assert.ok(++acts<150);if(!gatherNativeCombe(s(),n.id).ok){r.tick(.25);continue;}}
 }
 check('harvest');assert.equal(stage.group.getObjectByName('combe-bois-1')!.userData.assetUnit,'SoucheAlpine');assert.equal(stage.group.getObjectByName('combe-pierre-4')!.userData.assetUnit,'GisementEpuise');assert.equal(stage.group.getObjectByName('combe-fibre-5')!.visible,false);
 r.walk(g.center,pose);r.walk(g.approaches[0],pose);r.walk(f.west[4],pose);const target=f.west[4],stand={x:target.x+2.7,z:target.z};r.walk(stand,pose);
 const beforeGhost=saveExpedition(s());
 assert.ok(stage.sync(s(),.016,true,{kind:'toit',p:target,a:Math.PI*2}));assert.equal(stage.previewStatus(),'toit');assert.equal(saveExpedition(s()),beforeGhost);
 for(let i=0;i<4;i++){const m=stage.group.getObjectByName('massif-camp-post-'+i)!;assert.ok(m instanceof Mesh);assert.equal(m.position.y,f.height({x:m.position.x,z:m.position.z}));}
 assert.ok(stage.sync(s(),.016,true,{kind:'toit',p:f.dock.land,a:0}));assert.equal(stage.previewStatus(),'aucun');assert.equal(saveExpedition(s()),beforeGhost);
 assert.ok(stage.sync(s(),.016,true,{kind:'feu',p:target,a:0}));assert.equal(stage.previewStatus(),'feu');assert.equal(stage.group.getObjectByName('massif-hearth-flame-fx')!.visible,false);assert.equal(saveExpedition(s()),beforeGhost);
 assert.ok(placeNativeMassifCamp(s(),'toit',target).ok);assert.ok(placeNativeMassifCamp(s(),'feu',target).ok);check('camp');assert.equal(stage.previewStatus(),'aucun');const geo=nativeCampGeometry(s())!;
 const top=stage.group.getObjectByName('massif-camp-top')!;assert.equal(top.position.y,geo.roof!.underside);assert.equal(top.rotation.y,geo.roof!.a);
 for(const [i,p] of geo.roof!.feet.entries()){const m=stage.group.getObjectByName('massif-camp-post-'+i)!;assert.ok(m instanceof Mesh);assert.deepEqual(m.position.toArray(),[p.x,p.y,p.z]);assert.equal(m.scale.y,geo.roof!.underside-p.y);const bb=new Box3().setFromObject(m);assert.ok(Math.abs(bb.min.y-p.y)<.001);assert.ok(Math.abs(bb.max.y-geo.roof!.underside)<.001);}
 const cloth=stage.group.getObjectByName('massif-camp-cloth')!;assert.ok(cloth instanceof Mesh);stage.group.updateWorldMatrix(true,true);const verts=cloth.geometry.getAttribute('position'),index=cloth.geometry.index!;const triangles=[] as Vector3[][];
 for(let i=0;i<index.count;i+=3){triangles.push([0,1,2].map(j=>{const k=index.getX(i+j);return new Vector3(verts.getX(k),verts.getY(k),verts.getZ(k)).applyMatrix4(cloth.matrixWorld);}));}
 const r0=geo.roof!,covered=(x:number,z:number)=>triangles.some(tr=>{const cross=tr.map((a,i)=>{const b=tr[(i+1)%3]!;return (b.x-a.x)*(z-a.z)-(b.z-a.z)*(x-a.x);});return cross.every(v=>v>=-1e-5)||cross.every(v=>v<=1e-5);});
 let count=0;for(let i=0;i<33;i++)for(let j=0;j<25;j++){const x=-1.85+3.7*i/32,z=-1.34+2.68*j/24;assert.ok(covered(r0.x+x*Math.cos(r0.a)+z*Math.sin(r0.a),r0.z-x*Math.sin(r0.a)+z*Math.cos(r0.a)));count++;}assert.equal(count,825);
 const hearth=stage.group.getObjectByName('massif-feu-actual')!;assert.deepEqual(hearth.position.toArray(),[geo.fire!.x,geo.fire!.y,geo.fire!.z]);assert.equal(stage.group.getObjectByName('massif-hearth-flame-fx')!.visible,true);
 stage.sync(null);assert.equal(stage.group.visible,false);stage.dispose();assert.equal(stage.group.children.length,0);
 if(process.env.MASSIF_RENDER_FIXTURE==='1'){mkdirSync('.tmp',{recursive:true});writeFileSync('.tmp/native-render-fixtures.json',JSON.stringify(snapshots));}
});
test('real HTTP timeout, late GLB never commits, explicit retry successful with new URL',async()=>{
 const data=readFileSync(new URL('../art/abri-alpin-m3-prospectif/AbriAlpinM3.glb',import.meta.url));let hits:string[]=[];let release!:()=>void;const hold=new Promise<void>(r=>release=r);
 const server=createServer(async(req,res)=>{hits.push(req.url??'');if(!req.url?.includes('massifAttempt=2'))await hold;res.writeHead(200,{'Content-Type':'model/gltf-binary'});res.end(data);});await new Promise<void>(r=>server.listen(0,'127.0.0.1',r));const address=server.address();assert.ok(address&&typeof address!=='string');
 const stage=makeMassifNativeScene(317,{urls:{...urls,toit:`http://127.0.0.1:${address.port}/roof.glb`},timeout:500});
 try{await stage.request();assert.equal(stage.status().toit,'indisponible');assert.equal(stage.group.getObjectByName('massif-camp-top'),undefined);assert.equal(stage.group.visible,false);release();await new Promise(r=>setTimeout(r,150));assert.equal(stage.status().toit,'indisponible');assert.equal(stage.group.getObjectByName('massif-camp-top'),undefined);await stage.request();assert.equal(hits.length,1);await stage.request(true);assert.equal(stage.status().toit,'blender');assert.equal(hits.length,2);assert.ok(hits[1]!.includes('massifAttempt=2'));assert.equal(stage.group.visible,false);}
 finally{release();stage.dispose();server.closeAllConnections();await new Promise<void>(r=>server.close(()=>r()));}
});
