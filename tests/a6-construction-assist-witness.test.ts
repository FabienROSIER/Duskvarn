import test from 'node:test';
import assert from 'node:assert/strict';
import * as T from 'three';
const mod=async()=>{const m=await import('../src/construction-assist-witness.ts').catch(e=>{if(e.code==='ERR_MODULE_NOT_FOUND'&&String(e.message).includes('construction-assist-witness.ts'))return null;throw e});assert.ok(m,'A6 exact all-part draw witness');return m;};
test('A6 alternative scene witness needs every actual selected part, exact owner/key/transform and real visible frame',async()=>{
 const m=await mod(),stage=new T.Scene(),root=new T.Group(),camera=new T.PerspectiveCamera(),renderer={} as T.WebGLRenderer,owner={},key={};stage.add(root);
 const material=new T.MeshBasicMaterial(),a=new T.Mesh(new T.BoxGeometry(1,1,1),material),b=new T.Mesh(new T.BoxGeometry(.5,.5,.5),material);root.add(a,b);
 const w=m.createConstructionAssistWitness(stage),draw=(x:T.Mesh)=>x.onAfterRender(renderer,stage,camera,x.geometry,x.material as T.Material,null as any);
 let end=w.begin(owner,key,root,[a,b],renderer,camera);draw(a);assert.equal(end(true,true),false);assert.equal(w.ready(owner,key,root,[a,b]),false);
 end=w.begin(owner,key,root,[a,b],renderer,camera);draw(a);draw(b);assert.equal(end(true,false),false);
 end=w.begin(owner,key,root,[a,b],renderer,camera);draw(a);draw(b);assert.equal(end(true,true),true);assert.equal(w.ready(owner,key,root,[a,b]),true);
 assert.equal(w.ready({},key,root,[a,b]),false);assert.equal(w.ready(owner,{},root,[a,b]),false);
 b.visible=false;assert.equal(w.ready(owner,key,root,[a,b]),false);b.visible=true;root.position.x=1;assert.equal(w.ready(owner,key,root,[a,b]),false);
 root.position.x=0;end=w.begin(owner,key,root,[a,b],renderer,camera);draw(a);draw(b);assert.equal(end(true,true),true);a.geometry=new T.BoxGeometry(2,2,2);assert.equal(w.ready(owner,key,root,[a,b]),false);
});

test('A6 nested authored part loses draw witness if its parent transform changes',async()=>{
 const m=await mod(),stage=new T.Scene(),root=new T.Group(),hinge=new T.Group(),camera=new T.PerspectiveCamera(),renderer={} as T.WebGLRenderer,owner={},key={};stage.add(root);root.add(hinge);
 const mesh=new T.Mesh(new T.BoxGeometry(1,1,1),new T.MeshBasicMaterial());hinge.add(mesh);
 const w=m.createConstructionAssistWitness(stage),end=w.begin(owner,key,root,[mesh],renderer,camera);
 mesh.onAfterRender(renderer,stage,camera,mesh.geometry,mesh.material as T.Material,null as any);assert.equal(end(true,true),true);
 hinge.rotation.y=Math.PI/2;assert.equal(w.ready(owner,key,root,[mesh]),false);
});
