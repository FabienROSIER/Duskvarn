import {test} from 'node:test';import assert from 'node:assert/strict';import {readFileSync} from 'node:fs';import {readMassifSession,saveMassifSession,presentationMassif,massifBaseSite,stepMassifSession} from '../src/massif.ts';import {combeGeometry} from '../src/massif-combe.ts';import {walkMassif} from './massif-recovery-fixture.ts';
const q=(seed:number)=>readMassifSession(readFileSync(new URL('../experiments/massif-combe/fixtures/'+seed+'-quai.json',import.meta.url),'utf8'))!;
const lib=async()=>{const m=await import('../src/massif-lisibilite.ts').catch(e=>{if(e?.code!=='ERR_MODULE_NOT_FOUND')throw e;return {} as any;});assert.equal(typeof m.makeBlockedWalk,'function','observateur déplacement absent');return m;};
test('vrai arbre bloque une direction continue, puis mouvement libre efface le signal (42/317)',async()=>{const {makeBlockedWalk}=await lib();for(const seed of [42,317]){const s=q(seed),f=massifBaseSite(s);walkMassif(s,f.at(0,122));for(const p of f.west.slice(4).reverse())walkMassif(s,p);const c=combeGeometry(f),target=c.resources.find(n=>n.kind==='bois')!;walkMassif(s,c.approaches[0],.05);const obs=makeBlockedWalk(),p0=presentationMassif(s)!.player;let arrows=0;for(let i=0;i<500;i++){const p=presentationMassif(s)!.player,L=Math.hypot(target.x-p.x,target.z-p.z),dir={x:(target.x-p.x)/L,z:(target.z-p.z)/L};stepMassifSession(s,1/60,{steer:0,throttle:0},dir);const after=presentationMassif(s)!.player;obs.observe({eligible:true,dir,before:p,after,dt:1/60});if(obs.blocked()){assert.ok(Math.hypot(after.x-target.x,after.z-target.z)>.55);arrows++;break;}}assert.equal(arrows,1);const p=presentationMassif(s)!.player,L=Math.hypot(p0.x-p.x,p0.z-p.z),dir={x:(p0.x-p.x)/L,z:(p0.z-p.z)/L};stepMassifSession(s,1/60,{steer:0,throttle:0},dir);obs.observe({eligible:true,dir,before:p,after:presentationMassif(s)!.player,dt:1/60});assert.equal(obs.blocked(),false);}});
test('aucun message pour arrêt volontaire, rotation, pause, glisse, déplacement faible réel ou mort',async()=>{const {makeBlockedWalk}=await lib(),obs=makeBlockedWalk(),p={x:0,z:0},a={eligible:true,dir:{x:1,z:0},before:p,after:p,dt:1/60};for(let i=0;i<23;i++)obs.observe(a);assert.equal(obs.blocked(),false);obs.observe(a);assert.equal(obs.blocked(),true);for(const off of [{eligible:false},{dir:{x:0,z:1}},{after:{x:.0001,z:0}}]){obs.observe({...a,...off});assert.equal(obs.blocked(),false);for(let i=0;i<25;i++)obs.observe(a);assert.equal(obs.blocked(),true);}obs.reset();assert.equal(obs.blocked(),false);});
import * as T from 'three';import {GLTFLoader} from 'three/addons/loaders/GLTFLoader.js';
test('houppiers : partition des seules faces d’atlas feuilles du vrai Blender, tous triangles et attributs conservés',async()=>{const {partitionCanopy}=await lib();const g=globalThis as any;g.self=globalThis;g.createImageBitmap=async()=>({width:512,height:512});g.ProgressEvent??=class extends Event{constructor(t:string,o:any){super(t);Object.assign(this,o);}};const glb=readFileSync(new URL('../art/massif-combe/CombeAlpine.glb',import.meta.url));const scene=(await new GLTFLoader().parseAsync(glb.buffer.slice(glb.byteOffset,glb.byteOffset+glb.byteLength),'')).scene;for(const [name,count] of [['PinAlpin',672],['PinRampant',420]] as const){const m=scene.getObjectByName(name) as T.Mesh,src=m.geometry,result=partitionCanopy(src);assert.ok(result);const orig=Array.from(src.index!.array),converted=Array.from(result.index!.array),triples=(a:number[])=>Array.from({length:a.length/3},(_,i)=>a.slice(i*3,i*3+3).join(',')).sort();assert.deepEqual(triples(converted),triples(orig));assert.equal(converted.length,count*3);for(const k of Object.keys(src.attributes))assert.deepEqual(result.attributes[k].array,src.attributes[k].array);assert.equal(result.groups.length,2);for(const group of result.groups)for(let i=group.start;i<group.start+group.count;i++)assert.equal(Math.floor(result.attributes.uv.getY(converted[i])*4),group.materialIndex);result.dispose();}});
test('vrai rayon orthographique atteint la cime avant acteur seulement; modèle opaque restauré si hors axe ou derrière',async()=>{const {makeMassifCombeView}=await import('../src/massif-combe-visual.ts'),g=globalThis as any;g.self=globalThis;g.createImageBitmap=async()=>({width:512,height:512});g.ProgressEvent??=class extends Event{constructor(t:string,o:any){super(t);Object.assign(this,o);}};const s=q(42),glb=readFileSync(new URL('../art/massif-combe/CombeAlpine.glb',import.meta.url)),v=makeMassifCombeView('data:model/gltf-binary;base64,'+glb.toString('base64'));await v.ready;v.sync(s);const tree=v.group.getObjectByName('combe-bois-1') as T.Mesh,camera=new T.OrthographicCamera(-4,4,4,-4,.1,80),p=tree.position.clone();camera.position.copy(p).add(new T.Vector3(0,4,4));camera.lookAt(p);camera.updateMatrixWorld(true);const target=p.clone().add(new T.Vector3(0,.9,-1.8));const faded=v.veil(camera,target);assert.ok(faded.includes('combe-bois-1'));assert.ok(Array.isArray(tree.material));assert.equal(tree.material[0].transparent,false);assert.equal(tree.material[1].transparent,true);assert.ok(tree.material[1].opacity<.5);assert.deepEqual(v.veil(camera,p.clone().add(new T.Vector3(3,0,3))),[]);assert.ok(!Array.isArray(tree.material));v.dispose();});
import {massifChart} from '../src/massif-app.ts';
test('repères quai/joueur/abri natifs distincts même au même point, déports bornés et ancres exactes 42/317',async()=>{const {layoutMassifMarkers}=await lib();for(const seed of [42,317]){const s=q(seed),before=saveMassifSession(s),c=massifChart(s)!;for(const [w,h] of [[280,220],[550,200]]){const anchors=[{kind:'player',...c.p},{kind:'quay',...c.quay},...c.shelters.map(h=>({kind:'shelter',...h}))],r=layoutMassifMarkers(c.frame,anchors,w,h);assert.equal(r.length,anchors.length);for(let i=0;i<r.length;i++){assert.deepEqual(r[i].anchor,anchors[i]);assert.ok(r[i].size*r[i].scale>=9-.001);assert.ok(Math.hypot(r[i].x-anchors[i].x,r[i].z-anchors[i].z)*r[i].scale<=44.001);for(let j=0;j<i;j++)assert.ok(Math.hypot(r[i].x-r[j].x,r[i].z-r[j].z)*r[i].scale>=19-.001);}}assert.equal(saveMassifSession(s),before);}});
test('42 portrait : caméra orthographique au vrai sol, rayons bas/corps/tête révèlent le joueur partiellement caché',async()=>{const {makeMassifCombeView}=await import('../src/massif-combe-visual.ts'),glo=globalThis as any;glo.self=globalThis;glo.createImageBitmap=async()=>({width:512,height:512});glo.ProgressEvent??=class extends Event{constructor(t:string,o:any){super(t);Object.assign(this,o);}};const s=q(42),f=massifBaseSite(s),g=combeGeometry(f),tree=g.resources.find(n=>n.id==='combe-bois-1')!;walkMassif(s,f.at(0,122));for(const p of f.west.slice(4).reverse())walkMassif(s,p);walkMassif(s,g.approaches[0],.05);walkMassif(s,g.center,.05);walkMassif(s,{x:tree.x,z:tree.z-1.8},.14);const v=presentationMassif(s)!,p=v.player,base=v.height(p.x,p.z);const focus=new T.Vector3(p.x,base+.39,p.z),camera=new T.OrthographicCamera(-9,9,13,-13,.1,100);camera.position.copy(focus).add(new T.Vector3(0,Math.sin(.785)*62,Math.cos(.785)*62));camera.lookAt(focus);camera.updateMatrixWorld(true);const glb=readFileSync(new URL('../art/massif-combe/CombeAlpine.glb',import.meta.url)),view=makeMassifCombeView('data:model/gltf-binary;base64,'+glb.toString('base64'));await view.ready;view.sync(s);assert.ok(view.veil(camera,new T.Vector3(p.x,base+.9,p.z)).includes(tree.id));view.dispose();});

import {freeCamp} from './massif-camp-recovery-fixture.ts';
import {massifCampGeometry} from '../src/massif-camp.ts';
import {costs,dist} from '../src/world.ts';
test('un montant d’abri réellement payé bloque un pas natif ; relâche 1,9 s, avance réelle efface aussitôt',async()=>{
 const {makeBlockedWalk}=await lib(),{s,raw}=freeCamp(42,'west',true),original=readMassifSession(raw)!;
 for(const material of ['bois','pierre','fibre'] as const)assert.equal(original.core.world.bag[material]-s.core.world.bag[material],costs.toit[material]+costs.feu[material]);
 const post=massifCampGeometry(s)!.roof!.feet[3],approach={x:post.x,z:post.z+1.4};
 assert.equal(presentationMassif(s)!.site.standable(post),false);
 assert.equal(presentationMassif(original)!.site.standable(post),true);
 walkMassif(s,approach,.018);
 const obs=makeBlockedWalk(),dt=1/60,idle={steer:0,throttle:0};
 const sample=(dir:{x:number,z:number},eligible=true)=>{
  const before={...presentationMassif(s)!.player};
  stepMassifSession(s,dt,idle,dir);
  const after={...presentationMassif(s)!.player};
  obs.observe({eligible,dir,before,after,dt});
  return dist(before,after);
 };
 const toward={x:0,z:-1},stop={x:0,z:0};
 assert.ok(sample(toward)>.03);
 // Continue a real, fixed-direction step until the actual native solver stops.
 let unchanged=0;
 for(let i=0;i<100;i++){
  if(sample(toward)<1e-8)unchanged++;else unchanged=0;
  if(unchanged===23)break;
 }
 assert.equal(unchanged,23);assert.equal(obs.blocked(),false);
 assert.equal(sample(toward),0);assert.equal(obs.blocked(),true);
 const heldAt={...presentationMassif(s)!.player};
 assert.ok(dist(heldAt,post)>.39&&dist(heldAt,post)<.5);
 for(let i=0;i<113;i++){sample(stop);assert.equal(obs.blocked(),true,'repos après un blocage à '+(i+1)*dt+' s');}
 sample(stop);assert.equal(obs.blocked(),false,'expire après 1,9 s');
 for(let i=0;i<24;i++)sample(toward);
 assert.equal(obs.blocked(),true);sample(stop);assert.equal(obs.blocked(),true);
 assert.ok(sample({x:0,z:1})>.03);assert.equal(obs.blocked(),false);
});
test('la pause, rotation ou autre interruption supprime le reliquat sans le réarmer au repos',async()=>{
 const {makeBlockedWalk}=await lib(),obs=makeBlockedWalk(),p={x:0,z:0},initial={eligible:true,dir:{x:1,z:0},before:p,after:p,dt:1/60};
 const rest={...initial,dir:{x:0,z:0}};
 for(let i=0;i<24;i++)obs.observe(initial);
 obs.observe(rest);assert.equal(obs.blocked(),true);
 obs.observe({...rest,eligible:false});assert.equal(obs.blocked(),false);
 for(let i=0;i<120;i++)obs.observe(rest);
 assert.equal(obs.blocked(),false);
 for(let i=0;i<24;i++)obs.observe(initial);
 assert.equal(obs.blocked(),true);obs.reset();assert.equal(obs.blocked(),false);
 for(let i=0;i<23;i++)obs.observe(initial);
 assert.equal(obs.blocked(),false);
});
