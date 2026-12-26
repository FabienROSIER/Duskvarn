import {test} from 'node:test';import assert from 'node:assert/strict';import {readFileSync} from 'node:fs';import {createHash} from 'node:crypto';import {createServer} from 'node:http';
import {BufferGeometry,Group,MeshStandardMaterial,Texture} from 'three';
import manifest from '../src/alpine-assets.contract.json' with {type:'json'};import {installAlpineImageShim} from './alpine-image-shim.ts';
const api=async()=>{const m=await import('../src/alpine-assets.ts').catch(e=>{if(e.code==='ERR_MODULE_NOT_FOUND'&&String(e.message).includes('alpine-assets.ts'))return null;throw e;});assert.ok(m,'authenticated alpine loader required');return m;};
type Key=keyof typeof manifest;const keys=Object.keys(manifest) as Key[];
const hashes=['539c4a2061c7f727e89cc549b755529fdcbd9dc5a2bca1bf1d67411b489aaaa9','5a14b21dea2fe2eef3d28ccaf4c2fd2ab769c4e1c3b410aa8ce4a6f6c3b43ff7','635708d0033cb6d0251cef7bd550ecfc4c847a31096e6b345ac8ba843f187453','72b4e9848fe4017c8b8e29308d1da20a9e44cf04478780e034f7b851dc762610','caf49d290e9496037d396aeb69b673b479d551ead0d1085ceb58070060e7d4f7','6f3cdb52c9a6152f78d47d97d248cdbe5cb0c2e87bc6a148b7f6d8be4548669e','257f3c72647b3d95f85877d56564af1d4bd3e10ce4eb82bbc3020cb5ce1784c8','ba03935330ce19ca35f7b2e35dbb960cae8a34b3d86128a6e5338cddde2d2a7a','591b625ffbddbd1634c01c5aa5d55f2fd845bb0226c03a2edf83fc0d803c4f9d'];
const bytes=(k:Key)=>readFileSync(new URL('../'+manifest[k].path,import.meta.url)),data=(k:Key)=>'data:model/gltf-binary;base64,'+bytes(k).toString('base64');
const eventually=async(f:()=>boolean)=>{for(let i=0;i<80&&!f();i++)await new Promise(r=>setTimeout(r,5));assert.ok(f(),'late asset retired');};
test('all nine actual historical GLBs parse, verify exact mesh/atlas contracts; CPU shim observes original embedded bytes only',async()=>{
 const m=await api(),shim=installAlpineImageShim();try{assert.deepEqual(keys,['dent','refuges','balise','combe','toit','feu','panels','kit','bench']);assert.deepEqual(keys.map(k=>manifest[k].sha256),hashes);
 for(const k of keys){const contract=manifest[k];assert.equal(createHash('sha256').update(bytes(k)).digest('hex'),contract.sha256);const mark=shim.images.length,a=await m.loadAuthenticatedAlpineAsset(k,data(k));assert.ok(m.isAuthenticAlpineAsset(a,k));assert.equal(a.scene.parent,null);assert.equal(a.scene.children.length,contract.nodes.length);
  const decoded=shim.images.slice(mark);for(const image of contract.images)assert.ok(decoded.some(x=>x.sha256===image.sha256&&x.size[0]===image.size[0]&&x.size[1]===image.size[1]),k+' embedded atlas');
  for(const node of contract.nodes){const mesh=a.part(node.name)!;assert.ok(mesh);assert.equal(mesh.parent,a.scene);assert.equal((mesh.geometry.index?.count??mesh.geometry.getAttribute('position').count)/3,node.tris);assert.deepEqual(mesh.geometry.boundingBox!.min.toArray().map((v,i)=>Math.abs(v-node.bounds[i])<1e-5),[true,true,true]);}
  a.dispose();assert.equal(m.isAuthenticAlpineAsset(a,k),false);assert.ok(decoded.every(x=>x.closed===1),k+' image released once');a.dispose();assert.ok(decoded.every(x=>x.closed===1));
 }
 }finally{shim.restore();}
});
test('wrong actual GLB hash is refused before image parse, fake/cloned or mutated model loses authentic receipt',async()=>{
 const m=await api(),shim=installAlpineImageShim();try{await assert.rejects(m.loadAuthenticatedAlpineAsset('dent',data('combe')),/attest|SHA|hash/i);assert.equal(shim.images.length,0);
 const a=await m.loadAuthenticatedAlpineAsset('dent',data('dent')),mesh=a.part('DentWallUnit')!,originalGeometry=mesh.geometry,originalMaterial=mesh.material;assert.ok(m.isAuthenticAlpineAsset(a,'dent'));assert.equal(m.isAuthenticAlpineAsset(a,'combe'),false);assert.equal(m.isAuthenticAlpineAsset({...a},'dent'),false);
 const foreign=new Group();foreign.add(a.scene);assert.equal(m.isAuthenticAlpineAsset(a,'dent'),false);a.scene.removeFromParent();assert.ok(m.isAuthenticAlpineAsset(a,'dent'));
 a.scene.visible=false;assert.equal(m.isAuthenticAlpineAsset(a,'dent'),false);a.scene.visible=true;assert.ok(m.isAuthenticAlpineAsset(a,'dent'));
 mesh.position.x=1e-7;assert.equal(m.isAuthenticAlpineAsset(a,'dent'),false);mesh.position.x=0;assert.ok(m.isAuthenticAlpineAsset(a,'dent'));
 // BufferAttribute setters can alter data without a needsUpdate/version bump.
 const uv=mesh.geometry.getAttribute('uv'),oldUV=uv.getX(0);uv.setX(0,oldUV+.01);assert.equal(m.isAuthenticAlpineAsset(a,'dent'),false);uv.setX(0,oldUV);assert.ok(m.isAuthenticAlpineAsset(a,'dent'));
 const color=mesh.material.color.clone();mesh.material.color.r*=.5;assert.equal(m.isAuthenticAlpineAsset(a,'dent'),false);mesh.material.color.copy(color);assert.ok(m.isAuthenticAlpineAsset(a,'dent'));
 const range={...mesh.geometry.drawRange};mesh.geometry.setDrawRange(0,0);assert.equal(m.isAuthenticAlpineAsset(a,'dent'),false);mesh.geometry.setDrawRange(range.start,range.count);assert.ok(m.isAuthenticAlpineAsset(a,'dent'));
 const fake=new BufferGeometry(),fakeMat=new MeshStandardMaterial();let foreignDisposed=0,originalDisposed=0;fake.addEventListener('dispose',()=>foreignDisposed++);fakeMat.addEventListener('dispose',()=>foreignDisposed++);originalGeometry.addEventListener('dispose',()=>originalDisposed++);
 mesh.geometry=fake;mesh.material=fakeMat;assert.equal(m.isAuthenticAlpineAsset(a,'dent'),false);a.dispose();assert.equal(foreignDisposed,0,'only actual owned mesh resources are retired');assert.equal(originalDisposed,1);fake.dispose();fakeMat.dispose();
 }finally{shim.restore();}
});
test('real HTTP timeout on one required asset, no implicit retry, new scoped URL and no late mount',async()=>{
 const m=await api(),shim=installAlpineImageShim(),hits:string[]=[];let late:any;
 const server=createServer((req,res)=>{hits.push(req.url??'');if(req.url?.includes('alpineAttempt=2'))res.end(bytes('toit'));else late=res;});await new Promise<void>(r=>server.listen(0,'127.0.0.1',r));const port=(server.address() as any).port;
 const roof=m.createAlpineAssetSlot('toit',{url:`http://127.0.0.1:${port}/roof.glb`,timeout:800}),dent=m.createAlpineAssetSlot('dent',{url:data('dent'),timeout:5000});
 try{const before=roof.generation(),first=roof.request(),duplicate=roof.request();assert.equal(first,duplicate);assert.equal(await first,null);assert.equal(roof.status(),'indisponible');assert.notEqual(roof.generation(),before);assert.equal(roof.value(),null);assert.equal(hits.length,1);
 assert.ok(await dent.request());assert.equal(dent.status(),'blender');assert.equal(await roof.request(),null);assert.equal(hits.length,1);const failed=roof.generation();const actual=await roof.request(true);assert.ok(actual);assert.equal(roof.status(),'blender');assert.notEqual(roof.generation(),failed);assert.equal(hits.length,2);assert.ok(hits[1]?.includes('alpineAttempt=2'));if(late&&!late.destroyed)late.end(bytes('toit'));await new Promise(r=>setTimeout(r,30));assert.equal(roof.value(),actual);assert.equal(dent.status(),'blender');
 }finally{roof.dispose();dent.dispose();late?.destroy();server.closeAllConnections();await new Promise<void>(r=>server.close(()=>r()));shim.restore();}
});
test('dispose while real GLTF parser awaits image retires the late actual bitmap and never reports ready',async()=>{
 const m=await api(),shim=installAlpineImageShim(),delay=shim.deferNext(),slot=m.createAlpineAssetSlot('dent',{url:data('dent'),timeout:5000});try{
 const p=slot.request();await delay.reached;const gen=slot.generation();slot.dispose();assert.equal(slot.status(),'indisponible');assert.notEqual(slot.generation(),gen);delay.release();assert.equal(await p,null);await eventually(()=>shim.images.some(x=>x.closed===1));assert.equal(slot.value(),null);assert.equal(slot.status(),'indisponible');assert.equal(await slot.request(true),null);
 }finally{delay.release();slot.dispose();shim.restore();}
});

test('accepted asset disposal closes only captured original texture and bitmap identities even after foreign replacement',async()=>{const m=await api(),shim=installAlpineImageShim();try{const a=await m.loadAuthenticatedAlpineAsset('dent',data('dent')),mat=a.part('DentWallUnit')!.material,original=mat.map!,foreign=new Texture();let originalDisposes=0,foreignDisposes=0;original.addEventListener('dispose',()=>originalDisposes++);foreign.addEventListener('dispose',()=>foreignDisposes++);original.image={width:512,height:512};mat.map=foreign;assert.equal(m.isAuthenticAlpineAsset(a,'dent'),false);a.dispose();assert.equal(foreignDisposes,0);assert.equal(originalDisposes,1);assert.ok(shim.images.every(x=>x.closed===1));a.dispose();assert.equal(originalDisposes,1);foreign.dispose();}finally{shim.restore();}});
