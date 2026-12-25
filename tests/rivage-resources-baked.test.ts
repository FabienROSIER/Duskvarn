import {test} from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {Mesh} from 'three';
import {GLTFLoader} from 'three/addons/loaders/GLTFLoader.js';
const keys=['trunk','crown','stump','logs','rocks','reeds','berry','grass','shingle','basalt','bent','reef','lantern','fork','diamond'] as const;
const raw=readFileSync(new URL('../src/assets/rivage.glb',import.meta.url));
const {scene}=await new GLTFLoader().parseAsync(Uint8Array.from(raw).buffer,'');
test('ressources et décor : géométries Rivage Blender synchrones au premier rendu, octets identiques au GLB',async()=>{
 const source=readFileSync(new URL('../src/render.ts',import.meta.url),'utf8');
 assert.ok(source.includes('rivageBakedGeometry('),'le rendu initial utilise encore des proxies Clay');
 const {rivageBakedGeometry}=await import('../src/rivage-resources-baked.ts');
 for(const key of keys){
  const mesh=scene.getObjectByName(key);assert.ok(mesh instanceof Mesh);
  const actual=rivageBakedGeometry(key),expected=mesh.geometry;
  for(const name of ['position','normal','color']){
   const a=actual.getAttribute(name),b=expected.getAttribute(name);
   assert.equal(a.itemSize,b.itemSize,key+'/'+name);assert.equal(a.normalized,b.normalized,key+'/'+name);
   assert.deepEqual(a.array,b.array,key+'/'+name);
  }
  assert.deepEqual(actual.index!.array,expected.index!.array,key+'/index');
  actual.dispose();
 }
});

test('GLB résiduel runtime : les quinze ressources et amers synchrones ne sont plus transférés deux fois et les autres maillages restent identiques',async()=>{
 const loader=readFileSync(new URL('../src/rivage-blender.ts',import.meta.url),'utf8');
 assert.ok(loader.includes('rivage-restant.glb'),'le GLB réseau duplique encore les pièces synchrones');
 const compact=readFileSync(new URL('../src/assets/rivage-restant.glb',import.meta.url));
 assert.ok(compact.length<raw.length-190000);
 const res=await new GLTFLoader().parseAsync(Uint8Array.from(compact).buffer,'');
 for(const a of scene.children){
  if(keys.includes(a.name as typeof keys[number])){assert.equal(res.scene.getObjectByName(a.name),undefined);continue;}
  const b=res.scene.getObjectByName(a.name);assert.ok(a instanceof Mesh&&b instanceof Mesh,a.name);
  assert.deepEqual(b.position.toArray(),a.position.toArray());assert.deepEqual(b.quaternion.toArray(),a.quaternion.toArray());assert.deepEqual(b.scale.toArray(),a.scale.toArray());
  for(const name of ['position','normal','color']){
   const x=a.geometry.getAttribute(name),y=b.geometry.getAttribute(name);assert.equal(x.itemSize,y.itemSize);assert.equal(x.normalized,y.normalized);assert.deepEqual(x.array,y.array,a.name+'/'+name);
  }
  assert.deepEqual(a.geometry.index!.array,b.geometry.index!.array,a.name+'/index');
 }
 assert.equal(res.scene.children.length,scene.children.length-keys.length);
});

test('récif et cadres des amers réels dès la première frame, sans remplacement Clay avant le GLB réseau',async()=>{
 const source=readFileSync(new URL('../src/render.ts',import.meta.url),'utf8');
 const visual=source.slice(source.indexOf('function seaMarks('),source.indexOf('const clochesGrain='));
 assert.ok(!visual.includes('parts?.reef??peb'),'le récif collision a encore un proxy initial');
 assert.ok(!visual.includes('if(parts)c.shape'),'les cadres de balise ont encore un proxy initial');
 assert.ok(!visual.includes('if(!parts)c.beam'),'les fourches ont encore un bras procédural');
 assert.ok(!visual.includes('if(!parts)c.shape'),'le losange a encore un cadre procédural');
 assert.ok(visual.includes('glints.tri(left,curl,ridge'),'effet d’écume de collision préservé');
 const {rivageBakedGeometry}=await import('../src/rivage-resources-baked.ts');
 for(const name of ['reef','lantern','fork','diamond'] as const){
  const expected=scene.getObjectByName(name);assert.ok(expected instanceof Mesh);
  const actual=rivageBakedGeometry(name);
  for(const a of ['position','normal','color']){
   assert.deepEqual(actual.getAttribute(a).array,expected.geometry.getAttribute(a).array,name+'/'+a);
   assert.equal(actual.getAttribute(a).normalized,expected.geometry.getAttribute(a).normalized);
  }
  assert.deepEqual(actual.index!.array,expected.geometry.index!.array,name+'/index');actual.dispose();
 }
});


test('cumul Rivage/Canot : résiduel 18 maillages exacts, Mur I valide et aucun ancien canot raccordé',async()=>{
 const compact=readFileSync(new URL('../src/assets/rivage-restant.glb',import.meta.url));
 const {scene:res}=await new GLTFLoader().parseAsync(Uint8Array.from(compact).buffer,'');
 const names=res.children.map(n=>n.name).sort();
 assert.deepEqual(names,['frame','canvas','wall','hearth','flame','winch','sail','cargo','hull','port','starboard','basket','ledge','stele','ashlar','plank','wreck','cliff'].sort());
 const wall=res.getObjectByName('wall');assert.ok(wall instanceof Mesh);
 const {validRivageWall}=await import('../src/rivage-blender.ts');
 assert.equal(validRivageWall(wall.geometry),true);
 const {validRivageHearth,validRivageRoof}=await import('../src/rivage-blender.ts');
 const hearth=res.getObjectByName('hearth');assert.ok(hearth instanceof Mesh);
 assert.equal(validRivageHearth(hearth.geometry),true);
 for(const name of ['frame','canvas'] as const){const piece=res.getObjectByName(name);assert.ok(piece instanceof Mesh);assert.equal(validRivageRoof(piece.geometry,name),true);}

 const render=readFileSync(new URL('../src/render.ts',import.meta.url),'utf8');
 assert.match(render,/const \{reef,lantern:lanternGeometry,fork,diamond,\.\.\.networkParts\}=parts/);
 const targets=render.match(/const models=\{([\s\S]*?)\};/)?.[1]??'';
 assert.match(targets,/\.\.\.networkParts/);assert.doesNotMatch(targets,/\bbasket\s*:/);
 assert.match(targets,/frame:covers\[0\],canvas:covers\[1\],wall:fencing,hearth:base/);
 assert.doesNotMatch(targets,/\bflame\b/,'la flamme Blender synchrone ne doit jamais être remplacée');
 const {makeRivageFlame}=await import('../src/rivage-flame-baked.ts');
 const baked=makeRivageFlame(),source=res.getObjectByName('flame');assert.ok(source instanceof Mesh);
 for(const name of ['position','normal','color']){const a=baked.getAttribute(name),b=source.geometry.getAttribute(name);assert.equal(a.itemSize,b.itemSize);assert.equal(a.normalized,b.normalized);assert.deepEqual(a.array,b.array);}
 assert.deepEqual(baked.index!.array,source.geometry.index!.array);baked.dispose();
 assert.doesNotMatch(targets,/\.\.\.dock|\b(hull|port|starboard|ledge|stele|winch|sail|cargo):/);
 assert.match(render,/gouletOuvrages\.sync\(s,parts\.lantern,optiqueAsset\.model\(\)\)/);
 assert.match(render,/citeScene\.sync\(s,parts\.lantern,optiqueAsset\.model\(\)\)/);
});
