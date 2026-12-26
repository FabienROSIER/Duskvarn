import {test} from 'node:test';
import assert from 'node:assert/strict';
import * as W from '../src/world.ts';
import {campJ6,P42,stand} from './j6-codec-fixture.ts';
import {worldPoint} from '../src/construction-mezzanine.ts';
import {readExpeditionSave,saveExpedition} from '../src/expedition-save.ts';
import {expeditionNeedsJ6,expeditionCodecFor,expeditionCodecCurrent} from '../src/expedition-j6-codec.ts';
import {clochesSession} from '../src/cloches-session.ts';
import {expeditionSession} from '../src/expedition-session.ts';
const native={j6LiveLabCodec:true} as const;
function actualPaid(){const s=campJ6(42);stand(s,worldPoint(P42,3.5,0));const q=W.previewJ6LiveLab(s,{action:'new',kind:'D',pose:P42,mode:'toe'});assert.ok(q.ok,q.why);assert.ok(W.commitJ6LiveLab(s,q.ticket).ok);return s;}
test('native paid J6 legacy requires explicit live codec, identity-bound save, no fallback if revoked',()=>{
 const s=actualPaid(),raw=W.serialize(s),old=W.serialize(campJ6(42));let ready=true;const provider=()=>ready?native:{};
 assert.equal(expeditionNeedsJ6(old),false);assert.equal(expeditionNeedsJ6(raw),true);assert.equal(readExpeditionSave(raw).kind,'future');
 const loaded=readExpeditionSave(raw,provider);assert.equal(loaded.kind,'legacy');assert.ok('session'in loaded);assert.equal(expeditionCodecFor(loaded.session),provider);assert.equal(saveExpedition(loaded.session),raw);assert.deepEqual(loaded.session.cloches.world.j6,s.j6);
 assert.throws(()=>saveExpedition({...loaded.session}));assert.equal(saveExpedition({...loaded.session},provider),raw);
 ready=false;assert.equal(readExpeditionSave(raw,provider).kind,'future');assert.equal(expeditionCodecCurrent(provider,raw),false);assert.throws(()=>saveExpedition(loaded.session));assert.throws(()=>saveExpedition(expeditionSession(clochesSession(s))));
 assert.equal(expeditionCodecCurrent(provider,old),true);assert.equal(readExpeditionSave(old,provider).kind,'legacy');assert.equal(W.serialize(s),raw);
});
test('nested V11 prior marker is a load/protect hint only; no eligible old reader or decode by merely claiming a capability',()=>{
 const raw=W.serialize(actualPaid()),composite=JSON.stringify({version:11,requires:['dent-nav.v1'],prior:raw,modules:{dent:{schema:1,data:{seen:false,trip:null}}}});
 assert.equal(expeditionNeedsJ6(composite),true);assert.equal(expeditionNeedsJ6(JSON.stringify({version:11,prior:JSON.stringify({version:11,prior:raw})})),false);
 assert.notEqual(readExpeditionSave(composite).kind,'legacy');assert.notEqual(readExpeditionSave(composite,()=>native).kind,'composite');
});

import * as T from 'three';
import {readFileSync} from 'node:fs';
import {createJ6LiveRenderLab} from '../src/construction-j6-live-render-lab.ts';
import {installAlpineImageShim} from './alpine-image-shim.ts';
test('actual two Blender pack content seals authorize the expedition codec, asset/content loss revokes existing owner reads and writes',async()=>{
 const raw=W.serialize(actualPaid()),stage=new T.Scene(),urls={dl:'data:model/gltf-binary;base64,'+readFileSync(new URL('../src/assets/construction-j6-dl.glb',import.meta.url)).toString('base64'),bh:'data:model/gltf-binary;base64,'+readFileSync(new URL('../src/assets/construction-j6-bh.glb',import.meta.url)).toString('base64')};
 const shim=installAlpineImageShim(),lab=createJ6LiveRenderLab(stage,urls),provider=()=>lab.authenticated()?native:{};
 try{assert.equal(lab.authenticated(),false);assert.equal(readExpeditionSave(raw,provider).kind,'future');assert.ok(await lab.load());assert.ok(lab.authenticated());assert.ok(shim.images.length>=2);
  const loaded=readExpeditionSave(raw,provider);assert.ok('session'in loaded);assert.ok(lab.sync(loaded.session.cloches.world));assert.equal(stage.children.length,1);assert.equal(saveExpedition(loaded.session),raw);
  let tex:T.Texture|undefined;stage.traverse(o=>{if(o instanceof T.Mesh&&o.material instanceof T.MeshStandardMaterial&&!tex)tex=o.material.map??undefined;});assert.ok(tex);
  const original=tex.offset.x;tex.offset.x=original+.1;tex.updateMatrix();assert.equal(lab.authenticated(),false);assert.equal(readExpeditionSave(raw,provider).kind,'future');assert.throws(()=>saveExpedition(loaded.session));
  tex.offset.x=original;tex.updateMatrix();assert.ok(lab.authenticated());assert.equal(saveExpedition(loaded.session),raw);
 }finally{lab.dispose();shim.restore();assert.equal(lab.authenticated(),false);assert.equal(stage.children.length,0);}
});

test('byte-identical paid composite rechecks live authority without reconstructing the already validated owner',()=>{
 const s=expeditionSession(clochesSession(actualPaid()));s.activated=true;let calls=0,mode:'yes'|'no'|'first'='yes';
 const provider=()=>{calls++;return mode==='yes'||mode==='first'&&calls===1?native:{};};
 const raw=saveExpedition(s,provider),loaded=readExpeditionSave(raw,provider);assert.equal(loaded.kind,'composite');assert.ok('session'in loaded);
 const owner=loaded.session;calls=0;assert.equal(saveExpedition(owner),raw);assert.equal(calls,2,'fresh admission before and after the synchronous unchanged bytes, without nested native reconstruction');
 mode='first';calls=0;assert.throws(()=>saveExpedition(owner));assert.equal(calls,2);mode='yes';calls=0;
 const oldBag=owner.cloches.world.bag.bois;owner.cloches.world.bag.bois=-1;assert.throws(()=>saveExpedition(owner));owner.cloches.world.bag.bois=oldBag;
 owner.cloches.world.bag.bois++;calls=0;const changed=saveExpedition(owner);assert.notEqual(changed,raw);assert.ok(calls>2,'changed bytes must undergo full native decode');const reread=readExpeditionSave(changed,provider);assert.equal(reread.kind,'composite');assert.ok('session'in reread);assert.equal(reread.session.cloches.world.bag.bois,oldBag+1);
 calls=0;assert.equal(saveExpedition(owner),changed);assert.equal(calls,2);mode='no';assert.throws(()=>saveExpedition(owner));assert.equal(readExpeditionSave(changed).kind,'future');
});
