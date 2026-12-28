import test from 'node:test';
import assert from 'node:assert/strict';
import * as T from 'three';
test('A6 diagnostic glyphs are bounded reusable lines at native points and clear on exit, never replacement meshes',async()=>{
 const m=await import('../src/construction-diagnostic-render.ts').catch(e=>{if(e.code==='ERR_MODULE_NOT_FOUND'&&String(e.message).includes('construction-diagnostic-render.ts'))return null;throw e;});assert.ok(m,'A6 diagnostic line display');
 const stage=new T.Scene(),d=m.createConstructionDiagnosticDisplay(stage),ground=()=>2;
 d.reflect([{kind:'failure',point:{x:3,z:4}},{kind:'route',point:{x:5,z:6},y:7}],ground);
 const root=stage.children[0];assert.ok(root instanceof T.Group);assert.equal(root.children.length,4);assert.ok(root.children.every(c=>c instanceof T.LineSegments));const old=root.children.map(c=>(c as T.LineSegments).geometry);
 d.reflect([{kind:'failure',point:{x:3,z:4}},{kind:'route',point:{x:5,z:6},y:7}],ground);assert.deepEqual(root.children.map(c=>(c as T.LineSegments).geometry),old);
 d.clear();assert.equal(root.visible,false);d.dispose();assert.equal(stage.children.length,0);
});
