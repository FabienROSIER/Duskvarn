import {test} from 'node:test';
import assert from 'node:assert/strict';
import {createHash} from 'node:crypto';
import {readFileSync,existsSync} from 'node:fs';
import {BufferGeometry,Mesh,MeshBasicMaterial} from 'three';
import {GLTFLoader} from 'three/addons/loaders/GLTFLoader.js';
import {makeHearth} from '../src/foyer-blender.ts';
import {loadRivage,validRivageHearth} from '../src/rivage-blender.ts';
import {productionAssetBarrier} from '../src/construction-display.ts';
import {newWorld,canPlace,place,hearthBurns,warmth,serialize,restore} from '../src/world.ts';

const hash=(b:Uint8Array)=>createHash('sha256').update(b).digest('hex');
const file=(n:string)=>readFileSync(new URL('../src/assets/'+n+'.glb',import.meta.url));
const original=file('rivage'),residual=file('rivage-restant'),foyer=file('foyer');
const src=readFileSync(new URL('../src/render.ts',import.meta.url),'utf8');
const fragment=(a:string,b:string)=>src.slice(src.indexOf(a),src.indexOf(b,src.indexOf(a)));
const rawArray=(a:ArrayBufferView)=>Buffer.from(a.buffer,a.byteOffset,a.byteLength);
const parse=(b:Buffer)=>new GLTFLoader().parseAsync(Uint8Array.from(b).buffer,'');
const baked=async()=>{const path=new URL('../src/rivage-flame-baked.ts',import.meta.url);assert.ok(existsSync(path),'copie synchrone authentique de la flamme absente');return (await import(path.href)).makeRivageFlame();};
function check(actual:BufferGeometry,expected:BufferGeometry){
 assert.deepEqual(Object.keys(actual.attributes).sort(),['color','normal','position']);
 assert.deepEqual(Object.keys(actual.attributes).sort(),Object.keys(expected.attributes).sort());
 for(const key of ['position','normal','color']){
  const a=actual.getAttribute(key),e=expected.getAttribute(key);
  assert.equal(a.itemSize,e.itemSize,key);assert.equal(a.normalized,e.normalized,key);assert.equal(a.count,e.count,key);
  assert.equal(a.array.constructor,e.array.constructor,key);assert.ok(rawArray(a.array).equals(rawArray(e.array)),key+' bytes');
 }
 const a=actual.index!,e=expected.index!;assert.equal(a.count,2400);assert.equal(a.array.constructor,Uint16Array);
 assert.equal(a.normalized,e.normalized);assert.ok(rawArray(a.array).equals(rawArray(e.array)));
 assert.equal(actual.getAttribute('position').count,816);
 assert.equal(actual.getAttribute('color').itemSize,4);assert.equal(actual.getAttribute('color').normalized,true);
 assert.equal(actual.getAttribute('color').array.constructor,Uint16Array);assert.equal(actual.getAttribute('uv'),undefined);
 actual.computeBoundingBox();expected.computeBoundingBox();assert.deepEqual(actual.boundingBox,expected.boundingBox);
 actual.computeBoundingSphere();expected.computeBoundingSphere();assert.deepEqual(actual.boundingSphere,expected.boundingSphere);
}
test('flamme FX : bytes du vrai noeud Blender des deux GLB, pivot/bounds/couleurs et absence UV/texture',async()=>{
 assert.equal(hash(original),'d7889c09279029b8af81049ebfa00c96f805d58c95f37b49638ac9c4391671ee');
 assert.equal(hash(residual),'f4dcc82e2e68ba95bd93ac87a7f97e2a80f3ba330baf81a837998d2e7a0e17a6');
 const a=(await parse(original)).scene.getObjectByName('flame'),b=(await parse(residual)).scene.getObjectByName('flame');
 assert.ok(a instanceof Mesh&&b instanceof Mesh);
 for(const mesh of [a,b]){mesh.updateWorldMatrix(true,false);assert.deepEqual(mesh.matrixWorld.elements,[1,0,0,0,0,1,0,0,0,0,1,0,0,0,0,1]);
  assert.equal(mesh.geometry.getAttribute('uv'),undefined);assert.equal(mesh.material.map,null);}
 const g=await baked();
 try{check(g,a.geometry);check(g,b.geometry);const mat=new MeshBasicMaterial({vertexColors:true}),first=new Mesh(g,mat),second=new Mesh(g,mat);
  assert.equal(first.geometry,second.geometry);assert.equal(mat.map,null);mat.dispose();}
 finally{g.dispose();}
});
test('renderer utilise un seul bake partagé, aucun fallback primitif de flamme ni remplacement réseau, garde de feu historique',()=>{
 assert.equal((src.match(/makeRivageFlame\(\)/g)??[]).length,1,'une seule géométrie partagée par renderer');
 assert.doesNotMatch(src,/function flameMesh\(|const sharp\s*=\s*new T\.IcosahedronGeometry/);
 assert.match(src,/flame=makeRivageFlame\(\)/);
 assert.match(src,/shared=new Set\(\[.*\bflame\]\)/);
 assert.match(src,/ghosts\.feu\.add\(fireGhost,mesh\(flame,previewMat\)\)/);
 assert.match(src,/o\.fire=mesh\(flame,flameMat\)/);
 assert.match(src,/const flameMat\s*=\s*new T\.MeshBasicMaterial\(\{vertexColors:true,depthWrite:false,transparent:true\}\)/);
 assert.match(src,/const lampMat\s*=\s*new T\.MeshBasicMaterial\(\{ vertexColors: true \}\)/);
 assert.doesNotMatch(fragment('const models={','let loadingRivage'),/\bflame\b/);
 assert.match(src,/hearthReady=\(\)=>hearthSource\(\)==='blender'\|\|hearthSource\(\)==='rivage'/);
 assert.match(src,/o\.root\.visible=hearthReady\(\);\s*const burns=hearthReady\(\)&&hearthBurns\(s,b\);\s*o\.fire\.visible=burns/);
 assert.match(src,/k!=='feu'\|\|hearthReady\(\)/);
});
test('vraie géométrie sync intacte durant panne Rivage et retry réussi, modèle dédié foyer et économie native indépendants',async t=>{
 const g=await baked(),expected=(await parse(residual)).scene.getObjectByName('flame');assert.ok(expected instanceof Mesh);t.after(()=>g.dispose());
 const global=globalThis as any,old={fetch:global.fetch,self:global.self,createImageBitmap:global.createImageBitmap,ProgressEvent:global.ProgressEvent};
 global.self=global;global.ProgressEvent??=class extends Event{};global.createImageBitmap=async(blob:Blob)=>{
  assert.equal(hash(new Uint8Array(await blob.arrayBuffer())),'53d9bca3c00c3945a3f8aa4d96765afdcc7b064989c35059d5cc0a850b8684a2');
  return {width:576,height:288,close(){}};
 };t.after(()=>{for(const [k,v] of Object.entries(old))if(v===undefined)delete global[k];else global[k]=v;});
 const h=await makeHearth('data:model/gltf-binary;base64,'+foyer.toString('base64'));t.after(()=>h.dispose());
 assert.equal(h.base.name,'Hearth');assert.ok(h.base.material.map);
 const target=new BufferGeometry();t.after(()=>target.dispose());
 let attempts=0;global.fetch=async()=>{attempts++;if(attempts===1)throw Error('Rivage panne simulée');return new Response(Uint8Array.from(residual),{headers:{'Content-Type':'model/gltf-binary','Content-Length':String(residual.length)}});};
 const s=newWorld(42),fire={x:-8,z:8};s.bag={bois:12,pierre:8,fibre:4,baies:0};Object.assign(s.player,{x:-8,z:5.2,a:0,temp:67});s.t=609;s.dawn=true;
 const before=serialize(s);await assert.rejects(loadRivage({hearth:target},()=>false),/Rivage panne simulée/);assert.equal(serialize(s),before);
 check(g,expected.geometry);assert.ok(canPlace(s,'feu',fire).ok);assert.ok(place(s,'feu',fire,0).ok);
 assert.deepEqual(s.bag,{bois:9,pierre:5,fibre:4,baies:0});assert.ok(hearthBurns(s,fire));assert.deepEqual(warmth(s),{covered:false,fire:true});
 assert.equal(productionAssetBarrier(s,{jardin:true,scierie:true,feu:!!h.base},false),false);
 const after=serialize(s);await loadRivage({hearth:target},()=>false);assert.equal(attempts,2);assert.ok(validRivageHearth(target));
 check(g,expected.geometry);assert.equal(serialize(s),after);assert.equal(serialize(restore(after)!),after);
});
