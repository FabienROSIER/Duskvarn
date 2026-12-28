import test from 'node:test';
import assert from 'node:assert/strict';
import * as T from 'three';
import {readFile} from 'node:fs/promises';
import {createHash} from 'node:crypto';
import {makeGouletGestesBlender,selectGouletGestes,gouletGestesParts} from '../src/goulet-gestes-blender.ts';
import {makeGouletGestesVisual} from '../src/goulet-gestes-visual.ts';
import {createGouletGestesAssetSlot,gouletGestesRetryUrl} from '../src/goulet-gestes-asset-slot.ts';
import {makeGouletOuvrages} from '../src/goulet-ouvrages-visual.ts';
import {actualAulnaieModel} from './aulnaie-blender-fixture.ts';
import {newWorld,footInteraction,act,fixerClaie,islandToWorld,serialize,restore} from '../src/world.ts';
import {aiguillesService} from '../src/aiguilles.ts';
import {DIGUE_MANIVELLE,VEILLEMER_CORDAGE} from '../src/aulnaie.ts';
import {shoalWorldHeight} from '../src/shoal.ts';
const bytes=()=>readFile(new URL('../src/assets/gestes-goulet.glb',import.meta.url));
async function actual(){const g=globalThis as any,previous={createImageBitmap:g.createImageBitmap,self:g.self,ProgressEvent:g.ProgressEvent};if(!g.ProgressEvent)g.ProgressEvent=class extends Event {constructor(type:string,init?:object){super(type);Object.assign(this,init);}};g.self=g;g.createImageBitmap=async()=>({width:512,height:256});try{return await makeGouletGestesBlender('data:model/gltf-binary;base64,'+(await bytes()).toString('base64'));}finally{for(const key of Object.keys(previous))if((previous as any)[key]===undefined)delete g[key];else g[key]=(previous as any)[key];}}
const close=(a:number,b:number)=>assert.ok(Math.abs(a-b)<2e-5,`${a} vs ${b}`);
const native=(seed:number)=>{const s=newWorld(seed);s.t=1040;s.dawn=s.shoalVisited=true;s.region='shoal';s.nav={version:1,mode:'moored',dock:'shoal'};return s;};
const at=(s:ReturnType<typeof native>,p:{x:number;z:number})=>Object.assign(s.player,islandToWorld(s.seed,'shoal',p));
test('Gestes Goulet : vrai GLB original, cinq nœuds identités, atlas partagé, rejection stricte et dispose unique',async()=>{
 assert.equal(createHash('sha256').update(await bytes()).digest('hex'),'23da70ae5805a0099dfa10e44cf2a898bd0ea6b635acb77ea70c974a9ab74c05');
 const asset=await actual(),m=asset.model;assert.deepEqual(Object.keys(m).sort(),Object.keys(gouletGestesParts).sort());
 const parent=m.AiguillesLevierSocle.parent!;assert.ok(selectGouletGestes(parent));
 m.AiguillesLevierPoignee.position.y=.01;assert.equal(selectGouletGestes(parent),null);m.AiguillesLevierPoignee.position.y=0;assert.ok(selectGouletGestes(parent));
 let released=0;m.AiguillesLevierSocle.geometry.addEventListener('dispose',()=>released++);asset.dispose();asset.dispose();assert.equal(released,1);
});
for(const seed of [42,118,317])test('Gestes '+seed+' : levier sur relief réel, état natif, manivelle et cordage non confondus',async()=>{
 const s=native(seed),v=makeGouletGestesVisual(seed),a=await actual(),site=aiguillesService(seed);
 assert.equal(v.modele(),'attente');assert.equal(v.group.getObjectsByProperty('isMesh',true).length,0);
 v.useBlender(a.model);v.sync(s);assert.equal(v.modele(),'blender');
 const lever=v.group.getObjectByName('levier-aiguilles')!,poignee=v.group.getObjectByName('charniere-levier-aiguilles')!,cord=v.group.getObjectByName('cordage-veillemer')!;
 close(lever.position.x,site.lever.x);close(lever.position.z,site.lever.z-1);close(lever.position.y,shoalWorldHeight(seed,site.lever.x,site.lever.z-1));
 const box=new T.Box3().setFromObject(lever);
 assert.ok(box.max.y>lever.position.y+1.39);assert.ok(box.min.y<lever.position.y-.25);
 for(const dx of [-.2,.2])for(const dz of [-.2,.2])assert.ok(box.min.y<=shoalWorldHeight(seed,lever.position.x+dx,lever.position.z+dz));
 const {makeShoalVisual}=await import('../src/shoal-visual.ts'),terrain=makeShoalVisual(seed,'visite'),relief=terrain.getObjectByName('Goulet noir / relief')!;
 terrain.updateMatrixWorld(true);
 for(const dx of [-.18,0,.18])for(const dz of [-.18,0,.18]){
  const y=new T.Raycaster(new T.Vector3(lever.position.x+dx,20,lever.position.z+dz),new T.Vector3(0,-1,0)).intersectObject(relief,true)[0]?.point.y;
  assert.ok(y!==undefined,'vrai relief affiché');assert.ok(box.min.y<=y+.02,'socle non flottant');assert.ok(box.max.y>y+1,'poignée réellement dégagée');
 }
 terrain.traverse(o=>{if(o instanceof T.Mesh){o.geometry.dispose();for(const m of Array.isArray(o.material)?o.material:[o.material])m.dispose();}});

 assert.equal(poignee.rotation.z,0);at(s,site.lever);assert.equal(footInteraction(s).kind,'service-aiguilles');const bag={...s.bag};assert.equal((act(s) as {ok:boolean}).ok,true);assert.equal(s.aiguillesServiceOpen,true);v.sync(s);close(poignee.rotation.z,Math.PI);assert.notEqual(footInteraction(s).kind,'service-aiguilles');
 for(const name of ['manivelle-aulnaie','borne-aulnaie-ouest','borne-aulnaie-est','cordage-veillemer']){const o=v.group.getObjectByName(name)!;close(o.position.y,shoalWorldHeight(seed,o.position.x,o.position.z));assert.ok(o.children.length);}
 for(const p of [{x:-15,z:33},{x:15,z:35}]){at(s,p);assert.notEqual(footInteraction(s).kind,'digue-aulnaie');assert.notEqual(footInteraction(s).kind,'veillemer-ponton');}
 at(s,DIGUE_MANIVELLE);assert.equal(footInteraction(s).kind,'digue-aulnaie');assert.equal((act(s) as {ok:boolean}).ok,true);assert.equal(s.aulnaieDigue,'oseraie');assert.equal((act(s) as {ok:boolean}).ok,true);assert.equal(s.aulnaieDigue,'mare');
 at(s,VEILLEMER_CORDAGE);assert.equal(footInteraction(s).kind,'veillemer-ponton');assert.equal(cord.visible,true);assert.equal(act(s),'fixer-claie');v.sync(s);assert.equal(cord.visible,true);assert.ok(fixerClaie(s,'ponton').ok);v.sync(s);assert.equal(cord.visible,false);assert.equal(s.veillemerPonton,true);
 assert.deepEqual(s.bag,bag);const raw=serialize(s);v.sync(restore(raw)!);assert.equal(serialize(s),raw);assert.equal(cord.visible,false);let disposed=0;a.model.AiguillesLevierSocle.geometry.addEventListener('dispose',()=>disposed++);v.dispose();assert.equal(disposed,0);a.dispose();assert.equal(disposed,1);
});
test('Tablier Aiguilles : emprunte le DigueOseraie Blender, sans faux maillage, même surface/état natif',async()=>{
 const asset=await actualAulnaieModel();for(const seed of [42,118,317]){const v=makeGouletOuvrages(seed),s=native(seed),bridge=v.group.getObjectByName('pont-service-aiguilles')!,site=aiguillesService(seed).bridge;
 assert.equal(bridge.children.length,0);v.useBlender(asset.model);assert.equal(bridge.children.length,1);const mesh=bridge.children[0] as T.Mesh;assert.equal(mesh.geometry,asset.model.DigueOseraie.geometry);assert.equal(mesh.material,asset.model.DigueOseraie.material);
 v.sync(s);assert.equal(bridge.visible,false);s.aiguillesServiceOpen=true;v.sync(s);assert.equal(bridge.visible,true);const b=new T.Box3().setFromObject(bridge);close(b.min.x,site.x-site.width/2);close(b.max.x,site.x+site.width/2);close(b.min.z,site.z-site.depth/2);close(b.max.z,site.z+site.depth/2);close(b.max.y,1.275);s.aulnaieDigue='mare';v.sync(s);assert.equal(bridge.visible,true);assert.equal(bridge.children.length,1);v.dispose();}
 asset.dispose();
});
test('Transport gestes : délai, URL retry distincte, réponse tardive disposée et propriétaire correct',async()=>{
 let complete:(v:any)=>void=()=>{},disposed=0,second=0;const actualAsset={model:{},dispose(){second++;}};const states:string[]=[];
 const slot=createGouletGestesAssetSlot(attempt=>attempt===1?new Promise(r=>complete=r):Promise.resolve(actualAsset as any),s=>states.push(s),8);
 await slot.request();assert.equal(slot.status(),'erreur');assert.equal(slot.model(),undefined);
 assert.equal(gouletGestesRetryUrl('https://x/gestes.glb',2),'https://x/gestes.glb?retry=2');await slot.request(true);assert.equal(slot.status(),'blender');
 complete({model:{},dispose(){disposed++;}});await new Promise(r=>setTimeout(r,0));assert.equal(disposed,1);assert.equal(slot.model(),actualAsset.model);slot.dispose();slot.dispose();assert.equal(second,1);assert.deepEqual(states,['chargement','erreur','chargement','blender']);
});
