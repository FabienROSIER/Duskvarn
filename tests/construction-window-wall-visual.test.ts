import {createConstructionPrimaryClick} from '../src/construction-primary-click.ts';
import test from 'node:test';
import assert from 'node:assert/strict';
import * as T from 'three';
import {newWorld,place,serialize,restore,costText,costs,buildingBaseHeight} from '../src/world.ts';
import {catalogueFamilies,planCard} from '../src/construction-catalogue.ts';
import {readCarnet} from '../src/carnets-accueil.ts';
import {readFileSync} from 'node:fs';
import {stripTypeScriptTypes} from 'node:module';
function fixture(){
 const s=newWorld(42);s.bag={bois:100,pierre:100,fibre:100,baies:0};
 assert.ok(place(s,'etabli',{x:s.spawn.x,z:s.spawn.z-3},0).ok);
 const old=serialize(s);
 assert.ok(place(s,'fenetre',{x:s.spawn.x,z:s.spawn.z+2.2},Math.PI/4).ok);
 return {s,old,b:s.buildings.at(-1)!};
}
async function contract(){
 const m=await import('../src/fenetre-display.ts').catch(()=>undefined);assert.ok(m,'Contrat montage Fenêtre absent');return m;
}
test('plan Fenêtre I appartient aux parois, coût natif, sans palier II ni autre fausse capacité',()=>{
 for(const up of [false,true]){
  const family=catalogueFamilies(up).find(f=>f.id==='parois')!;
  assert.deepEqual(family.plans.map(p=>p.kind),['mur','porte','fenetre']);
  const card=planCard('fenetre',up);
  assert.equal(card.unlocked,true);assert.equal(card.cost,costText(costs.fenetre));assert.equal(card.family,'parois');
  assert.match(card.detail,/Établi/);
 }
 const html=readFileSync(new URL('../index.html',import.meta.url),'utf8');
 assert.match(html,/id="plan-fenetre"/);
 const card=html.match(/<button[^>]*data-build="fenetre"[^>]*>.*?<\/button>/s)?.[0];assert.ok(card);
 assert.match(card,/aria-label="Mur à fenêtre I"/);assert.match(card,/aria-describedby="build-card-meta-fenetre"/);
 assert.match(card,/href="#plan-fenetre"/);assert.match(card,/data-build-cost/);
});
test('la garde protège tous les ouvrages fenêtre au sol, jusqu’au montage exact ; mer/excursion sans collision',async()=>{
 const {windowMountKey,windowAssetBarrier}=await contract(),{s,b}=fixture();
 const old=serialize(s),key=windowMountKey(s);assert.ok(key);
 assert.equal(windowAssetBarrier(s,false,key,false),true);
 assert.equal(windowAssetBarrier(s,true,'',false),true);
 assert.equal(windowAssetBarrier(s,true,key,false),false);
 assert.equal(windowAssetBarrier(s,false,'',true),false);
 assert.equal(serialize(s),old);
 s.player.x=b.x+20;assert.equal(windowAssetBarrier(s,false,'',false),true);
 const moved=restore(old)!;moved.buildings.at(-1)!.a+=Math.PI/4;
 assert.notEqual(windowMountKey(moved),key);assert.equal(windowAssetBarrier(moved,true,key,false),true);
 const no=newWorld(42);assert.equal(windowAssetBarrier(no,false,'',false),false);
});
test('identité de montage : aucune géométrie de secours, pose et propriétaire exacts, signe mur natif',async()=>{
 const {mountedFenetrePart}=await contract(),{s,b}=fixture();
 const stage=new T.Group(),root=new T.Group(),geometry=new T.BufferGeometry(),material=new T.MeshStandardMaterial(),part=new T.Mesh(geometry,material),panel=new T.Mesh(geometry,material);
 stage.add(root);root.add(panel);root.position.set(b.x,buildingBaseHeight(s,b),b.z);root.rotation.y=-b.a;
 const mounted={b,root,fenetre:panel};
 const isMounted=()=>mountedFenetrePart(stage,mounted,b,buildingBaseHeight(s,b),part);
 assert.equal(isMounted(),true);
 panel.geometry=new T.BufferGeometry();assert.equal(isMounted(),false);panel.geometry=geometry;
 panel.material=new T.MeshStandardMaterial();assert.equal(isMounted(),false);panel.material=material;
 root.rotation.y=b.a;assert.equal(isMounted(),false);root.rotation.y=-b.a;
 panel.visible=false;assert.equal(isMounted(),false);panel.visible=true;
 root.remove(panel);assert.equal(isMounted(),false);root.add(panel);
 mounted.b={...b};assert.equal(isMounted(),false);mounted.b=b;
 assert.equal(isMounted(),true);
});
test('carnet fenêtre : copies et rotation bloquées avant vrai modèle, entrée explicite après disponibilité',()=>{
 const {s,old}=fixture(),raw=serialize(s),key='duskvarn-v1-1';
 for(const [primary,backup] of [[raw,old],[old,raw]]){
  const mem=new Map([[key,primary],[key+'-backup',backup]]);
  Object.defineProperty(globalThis,'localStorage',{configurable:true,value:{getItem:(k:string)=>mem.get(k)??null}});
  try{
   const native=readCarnet('1',true);assert.equal(native.future,true);assert.equal(native.state,null);
   const guarded=readCarnet('1',true,{guardedEntry:true,modelReady:false});
   assert.equal(guarded.future,true);assert.equal(guarded.state,null);assert.equal(guarded.selectedRaw,null);
   assert.equal(guarded.canRotate(raw),false);assert.equal(guarded.canRotate(old),false);
   const ready=readCarnet('1',true,{guardedEntry:true,modelReady:true});assert.ok(ready.state);assert.equal(ready.selectedRaw,primary);
   assert.equal(mem.get(key),primary);assert.equal(mem.get(key+'-backup'),backup);
  }finally{Reflect.deleteProperty(globalThis,'localStorage');}
 }
});

test('avis fenêtre : identité de source, ton et vraie prévision valide nécessaires ; aucun autre message effacé',async()=>{
 const {windowModelNotice,obsoleteWindowModelNotice}=await contract();
 for(const unavailable of [true,false]){
  const msg=windowModelNotice(unavailable);
  assert.match(msg,/^Mur à fenêtre I : modèle /);
  assert.equal(obsoleteWindowModelNotice(true,msg,'warn',true),true);
  assert.equal(obsoleteWindowModelNotice(true,msg,'warn',false),false);
  assert.equal(obsoleteWindowModelNotice(false,msg,'warn',true),false);
  assert.equal(obsoleteWindowModelNotice(true,msg,'ok',true),false);
 }
 for(const msg of ['Modèle 3D indisponible · réessaie depuis Pause.','Mur à fenêtre I : montage en attente, carnet original conservé.','Partie enregistrée dans l’emplacement 1.','Il faut 4 bois · 1 fibre',null]){
  assert.equal(obsoleteWindowModelNotice(true,msg,'warn',true),false);
 }
});

test('A6 et voie libre : seul le vrai refus du modèle fenêtre reçoit la provenance nécessaire à son retrait immédiat',async()=>{
 const {windowModelNotice,obsoleteWindowModelNotice}=await contract();
 const source=readFileSync(new URL('../src/main.ts',import.meta.url),'utf8'),start=source.indexOf('\nfunction applyBuild(){'),end=source.indexOf('\nfunction labelPoint(',start);
 assert(start>=0&&end>start);const applySource=source.slice(start+1,end);
 const s=newWorld(42);s.bag={bois:100,pierre:100,fibre:100,baies:0};assert(place(s,'etabli',{x:s.spawn.x,z:s.spawn.z-3},0).ok);
 const p={x:Math.round(s.player.x),z:Math.round(s.player.z+2.8),a:0};
 const {inspectConstruction}=await import('../src/world.ts'),inspection=inspectConstruction(s,'fenetre',p,p.a,false);assert(inspection.result.ok,inspection.result.why);const raw=serialize(s);
 // Only renderer/UI ports are synthetic: the invoked function is actual main.ts,
 // the selected pose and native inspection are real, payment must never execute.
 const invoke=new Function('ports',`const {s,mode,selected,model,point,feedback,windowModelNotice,clearOrdinaryPrimaryClick}=ports;
 const manualActive=false,deckSeries={active:()=>false},blocked=()=>false,catalogueBrowsing=()=>false,j2Mode=null,movingId=null,a6State=()=>selected,scene={constructionAssistReady:()=>false},buildModelStatus=()=>model,buildModelMessage=()=>mode==='fenetre'?windowModelNotice(model==='indisponible'):'Modèle 3D indisponible · réessaie depuis Pause.',getPlace=()=>point,isFloorMode=()=>false;
 const place=()=>{throw Error('refus ne doit jamais atteindre place');};
 ${stripTypeScriptTypes(applySource)}
 return applyBuild;`);
 function refusal(mode:string,model:string,selected:any){
  const seen:any[][]=[];invoke({s,mode,selected,model,point:p,windowModelNotice,clearOrdinaryPrimaryClick:createConstructionPrimaryClick().clear,feedback:(...args:any[])=>seen.push(args)})();assert.equal(seen.length,1);assert.equal(serialize(s),raw);return seen[0];
 }
 const selected={stale:false,ticket:{resolution:{pose:p}},choice:{resolution:{pose:p},inspection}};
 for(const status of ['indisponible','chargement']){
  const msg=windowModelNotice(status==='indisponible');
  for(const active of [selected,{...selected,ticket:undefined},null]){
   const r=refusal('fenetre',status,active);
   assert.deepEqual(r,[msg,false,false,'fenetre-model']);
   assert.equal(obsoleteWindowModelNotice(r[3]==='fenetre-model',r[0],'warn',false),false);
   assert.equal(obsoleteWindowModelNotice(r[3]==='fenetre-model',r[0],'warn',true),true);
  }
 }
 const occupied={x:s.spawn.x,z:s.spawn.z-3,a:0},bad=inspectConstruction(s,'fenetre',occupied,occupied.a,false);assert.equal(bad.result.ok,false);
 const mur=inspectConstruction(s,'mur',p,p.a,false);assert(mur.result.ok,mur.result.why);
 for(const [mode,status,choice,expected] of [
  ['fenetre','indisponible',{...selected,stale:true},'Ancrage périmé · vise de nouveau.'],
  ['fenetre','indisponible',{...selected,choice:{resolution:{pose:occupied},inspection:bad}},bad.result.why],
  ['fenetre','blender',selected,'Attends l’aperçu 3D exact.'],
  ['mur','indisponible',{...selected,choice:{...selected.choice,inspection:mur}},'Modèle 3D indisponible · réessaie depuis Pause.']
 ] as const){const r=refusal(mode,status,choice);assert.equal(r[0],expected);assert.equal(r[1],false);assert.equal(r[3],undefined);assert.equal(obsoleteWindowModelNotice(false,r[0],'warn',true),false);}
});
