import {test} from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync,existsSync} from 'node:fs';
import {createHash} from 'node:crypto';
import {Group,Mesh,MeshStandardMaterial} from 'three';
import * as at from '../src/ateliers-blender.ts';
import {mountAtelierPart,createAtelierAssetSlot,atelierAssetBarrier} from '../src/ateliers-display.ts';
import {constructionRetryUrl} from '../src/construction-blender.ts';
import * as W from '../src/world.ts';
import {clochesSession,saveClochesSession,readClochesSession} from '../src/cloches-session.ts';
import {previewLocalSupplySession,commitLocalSupplySession} from '../src/approvisionnement-session.ts';
const base=readFileSync(new URL('../art/da-public-2212/ateliers/Ateliers.glb',import.meta.url));
const porter=readFileSync(new URL('../src/assets/caillebotis-porteur.glb',import.meta.url));
const url=(b:Buffer)=>'data:model/gltf-binary;base64,'+b.toString('base64');
const hash=(b:Uint8Array)=>createHash('sha256').update(b).digest('hex');
const changed=(b:Buffer)=>{const a=Buffer.from(b),needle=Buffer.from('0.8899999856948853'),where=a.indexOf(needle);assert.ok(where>0);a[where+2]=55;assert.notEqual(hash(a),hash(b));return a;};
// CPU GLTFLoader decodes the real embedded JPEG blob through this dimensions-only image shim;
// the authentic byte hash and actual geometry parser still execute, not a surrogate model.
function imageShim(t:{after(cb:()=>void):unknown}){
 const g=globalThis as any,old={self:g.self,createImageBitmap:g.createImageBitmap,ProgressEvent:g.ProgressEvent};let count=0;g.self=globalThis;g.ProgressEvent??=class extends Event{};
 g.createImageBitmap=async(blob:Blob)=>{assert.equal(hash(new Uint8Array(await blob.arrayBuffer())),'276890e11288ac6530dce6a9224b40f2ea34dcfdb012f45b03abbf0b45a6277b');count++;return {width:768,height:384,close(){}};};
 t.after(()=>{for(const [k,v] of Object.entries(old))if(v===undefined)delete g[k];else g[k]=v;});return ()=>count;
}
const mod=async()=>{const p=new URL('../src/floor-bearing-visual.ts',import.meta.url);assert.ok(existsSync(p),'le sélecteur/receipt du vrai plancher porteur manque');return import(p.href);};

test('Ateliers historique : bytes exacts et receipt du carré, un GLB de même structure altéré est refusé',async t=>{
 const count=imageShim(t);assert.equal(hash(base),'68adc7da43c2aac0cc16fb097237d7770719d3abbb81f28f8a12aa66c45e7738');
 await assert.rejects(at.makeAteliers(url(changed(base))),/empreinte/i);assert.equal(count(),0,'aucun décodage de GLB altéré');
 const loaded=await at.makeAteliers(url(base));t.after(()=>loaded.dispose());const auth=(at as any).authenticatedSquarePart;
 assert.equal(typeof auth,'function','receipt historique manquant');assert.equal(auth(loaded.model),loaded.model.Caillebotis);assert.equal(auth({...loaded.model}),undefined);assert.equal(count(),1);
 loaded.dispose();assert.equal(auth(loaded.model),undefined,'receipt historique révoqué à la destruction');
});
test('Porteur : hash GLB strict avant parser, 924 triangles et source/atlas, receipt révoqué après destruction',async t=>{
 const count=imageShim(t),v=await mod();assert.equal(hash(porter),'43634d55c2d05f49181253b7c930d9b99e24e3c749ce650401d292a923223cc5');
 await assert.rejects(v.makeFloorBearing(url(changed(porter))),/empreinte/i);assert.equal(count(),0);
 const a=await v.makeFloorBearing(url(porter));t.after(()=>a.dispose());assert.equal(a.model.name,'CaillebotisPorteur');assert.equal(a.model.geometry.index.count,2772);assert.equal(a.model.geometry.getAttribute('position').count,1600);assert.equal(v.authenticatedBearingPart(a),a.model);assert.equal(v.authenticatedBearingPart({...a}),undefined);assert.equal(count(),1);
 const g=a.model.geometry;a.model.geometry=g.clone();assert.equal(v.authenticatedBearingPart(a),undefined);a.model.geometry.dispose();a.model.geometry=g;
 a.model.position.y=.02;assert.equal(v.authenticatedBearingPart(a),undefined);a.model.position.y=0;assert.equal(v.authenticatedBearingPart(a),a.model);
 a.dispose();assert.equal(v.authenticatedBearingPart(a),undefined);
});
function camp(){const s=W.newWorld(42);s.axe=true;s.atelier={...W.stock(s),bench2:true};s.bag={bois:100,pierre:100,fibre:100,baies:3};Object.assign(s.player,{x:-21,z:8.5});assert.ok(W.place(s,'etabli',{x:-19,z:8.5},3*Math.PI/2).ok);const bench=s.buildings.at(-1)!;assert.ok(W.place(s,'caillebotis',{x:-21,z:6.5},0).ok);const floor=s.buildings.at(-1)!;return {s,bench,floor};}
test('état et reçu J5 : 2 vrais modèles source, base provisoire active acceptée, pas de stale/clone/pose/angle',async t=>{
 imageShim(t);const v=await mod(),baseAsset=await at.makeAteliers(url(base)),target=await v.makeFloorBearing(url(porter));t.after(()=>{baseAsset.dispose();target.dispose();});
 const {s,floor}=camp(),stage=new Group(),root=new Group();stage.add(root);root.position.set(floor.x,W.buildingBaseHeight(s,floor),floor.z);root.rotation.y=floor.a;
 const basePart=baseAsset.model.Caillebotis,part=target.model;let mesh=mountAtelierPart(root,undefined,v.floorVariant(false,baseAsset.model,target).part)!;
 const mounted={b:floor,root,atelier:mesh},input=()=>({stage,owner:s,state:s,id:floor.id,mounted,pack:baseAsset.model,porter:target});
 assert.equal(mesh.geometry,basePart.geometry);assert.equal(v.floorVariant(false,baseAsset.model,target).label,'sol');assert.equal(v.floorMountState(input()),'sol');assert.equal(v.floorSupplyReady(input()),false);
 const raw=W.serialize(s),bag={...s.bag};assert.ok(W.setFloorBearing(s,floor.id,true).ok);assert.deepEqual(s.bag,bag);assert.equal(v.floorVariant(true,baseAsset.model,undefined).part,basePart);
 assert.equal(v.floorMountState({...input(),porter:undefined}),'provisoire');assert.equal(v.floorSupplyReady({...input(),porter:undefined}),true);
 assert.equal(v.floorMountState(input()),'provisoire','ne proclame pas le porteur avant montage réel');assert.equal(v.floorSupplyReady(input()),true);
 assert.equal(atelierAssetBarrier(s,{bench:true,pack:true,casier:true},false),false,'le porteur optionnel absent ne gèle pas le camp');
 mesh=mountAtelierPart(root,mesh,v.floorVariant(true,baseAsset.model,target).part)!;assert.equal(mesh.geometry,part.geometry);assert.equal(mesh.material,part.material);assert.equal(v.floorMountState(input()),'porteur');assert.equal(v.floorSupplyReady(input()),true);
 assert.equal(v.floorSupplyReady({...input(),owner:{...s}}),false);assert.equal(v.floorSupplyReady({...input(),mounted:{...mounted,b:{...floor}}}),false);assert.equal(v.floorSupplyReady({...input(),id:'pose-999'}),false);assert.equal(v.floorSupplyReady({...input(),pack:{...baseAsset.model}}),false);assert.equal(v.floorSupplyReady({...input(),porter:{...target}}),false);
 root.position.y+=.001;assert.equal(v.floorSupplyReady(input()),false);root.position.y-=.001;root.rotation.y+=.02;assert.equal(v.floorSupplyReady(input()),false);root.rotation.y-=.02;
 mesh.position.x=.02;assert.equal(v.floorSupplyReady(input()),false);mesh.position.x=0;mesh.visible=false;assert.equal(v.floorSupplyReady(input()),false);mesh.visible=true;
 const saved=mesh.material;mesh.material=new MeshStandardMaterial();assert.equal(v.floorSupplyReady(input()),false);mesh.material.dispose();mesh.material=saved;
 stage.remove(root);assert.equal(v.floorSupplyReady(input()),false);stage.add(root);stage.visible=false;assert.equal(v.floorSupplyReady(input()),false);stage.visible=true;
 floor.angleSol=90;assert.equal(v.floorSupplyReady(input()),false);delete floor.angleSol;
 assert.ok(W.setFloorBearing(s,floor.id,false).ok);assert.equal(v.floorMountState(input()),'aucun','ancien porteur ne constitue pas un sol normal');assert.equal(v.floorSupplyReady(input()),false);assert.equal(W.serialize(s),raw);
 mountAtelierPart(root,mesh,v.floorVariant(false,baseAsset.model,target).part);assert.equal(v.floorMountState(input()),'sol');assert.equal(v.floorVariant(true,undefined,target).part,undefined,'le pack historique reste le minimum');
});
test('auto-casier et vrai J5 restent byte-identiques avec porteur monté ou ancien vrai provisoire',async t=>{
 imageShim(t);const v=await mod(),baseAsset=await at.makeAteliers(url(base)),target=await v.makeFloorBearing(url(porter));t.after(()=>{baseAsset.dispose();target.dispose();});
 const outcomes:string[]=[];
 for(const active of [undefined,target]){
  const {s,bench,floor}=camp(),bag={...s.bag},stage=new Group(),root=new Group();stage.add(root);root.position.set(floor.x,W.buildingBaseHeight(s,floor),floor.z);root.rotation.y=floor.a;
  assert.ok(W.place(s,'casier',floor,0,false,false,{kind:'floor',ids:[floor.id]}).ok);const box=s.buildings.at(-1)!;assert.equal(floor.floorBearing,true);assert.deepEqual(s.bag,{...bag,bois:bag.bois-3,fibre:bag.fibre-1});assert.equal(W.buildingBaseHeight(s,box),W.buildingBaseHeight(s,floor)+.1124);
  const part=v.floorVariant(true,baseAsset.model,active).part,mesh=mountAtelierPart(root,undefined,part)!;
  const receipt={stage,owner:s,state:s,id:floor.id,mounted:{b:floor,root,atelier:mesh},pack:baseAsset.model,porter:active};
  assert.equal(v.floorMountState(receipt),active?'porteur':'provisoire');assert.ok(v.floorSupplyReady(receipt));assert.ok(W.transferCrate(s,box.id,'bois','deposit').ok);s.bag.bois=1;
  const session=clochesSession(s),before=saveClochesSession(session),ready={bench:true,crate:true,floor:v.floorSupplyReady(receipt)};
  assert.equal(previewLocalSupplySession(session,'planche',bench.id,box.id,{...ready,floor:false}).ok,false);assert.equal(saveClochesSession(session),before);
  const p=previewLocalSupplySession(session,'planche',bench.id,box.id,ready);assert.ok(p.plan,p.why);assert.equal(saveClochesSession(session),before);assert.ok(commitLocalSupplySession(session,p.plan!,ready).ok);const after=saveClochesSession(session);assert.equal(W.stock(s).planche,1);assert.equal(s.bag.bois,0);assert.equal(box.crate,undefined);assert.equal(commitLocalSupplySession(session,p.plan!,ready).ok,false);assert.equal(saveClochesSession(session),after);assert.equal(saveClochesSession(readClochesSession(after)!),after);outcomes.push(after);
 }
 assert.equal(outcomes[0],outcomes[1],'aucune mutation de code de jeu ou économie entre les modèles');
});
test('transport optionnel : timeout réel, retry URL distincte, réponse tardive libérée sans montage et reçu révoqué',async t=>{
 imageShim(t);const v=await mod(),a=await v.makeFloorBearing(url(porter)),b=await v.makeFloorBearing(url(porter));t.after(()=>{a.dispose();b.dispose();});
 let late!:(x:any)=>void;const held=new Promise<any>(r=>late=r),urls:string[]=[];
 const slot=createAtelierAssetSlot(n=>{urls.push(constructionRetryUrl('https://example.test/porteur.glb',n));return n===1?held:Promise.resolve(b);},()=>{},15);
 await slot.request();assert.equal(slot.status(),'indisponible');assert.equal(slot.asset(),undefined);assert.equal(slot.request(),undefined);
 await slot.request(true);assert.deepEqual(urls,['https://example.test/porteur.glb','https://example.test/porteur.glb?retry=2']);assert.equal(slot.asset(),b);
 late(a);await new Promise(r=>setTimeout(r,0));assert.equal(v.authenticatedBearingPart(a),undefined);assert.equal(slot.asset(),b);assert.ok(v.authenticatedBearingPart(b));slot.dispose();assert.equal(v.authenticatedBearingPart(b),undefined);
});
test('Camp : présentation d’état acquis vs modèle monté, pictogramme carré spécifique, pas de charge fictive',async()=>{
 const v=await mod();assert.equal(v.floorCampTitle(false),'Caillebotis');assert.equal(v.floorCampTitle(true),'Plancher porteur');assert.equal(v.floorCampIcon(false),'caillebotis');assert.equal(v.floorCampIcon(true),'caillebotis-porteur');
 assert.match(v.floorVisualLabel(true,'provisoire'),/Porteur actif.*ancien modèle Blender.*provisoire/);assert.match(v.floorVisualLabel(true,'porteur'),/Porteur actif.*Blender/);assert.match(v.floorVisualLabel(true,'aucun'),/Porteur actif.*indisponible/);assert.match(v.floorVisualLabel(false,'sol'),/Au sol.*Blender/);
});
