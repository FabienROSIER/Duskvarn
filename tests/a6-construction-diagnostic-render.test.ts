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

test('A6 line diagnostic proof records only current actual drawn glyph groups',async()=>{
 const m=await import('../src/construction-diagnostic-render.ts'),stage=new T.Scene(),d=m.createConstructionDiagnosticDisplay(stage),renderer={} as T.WebGLRenderer,camera=new T.PerspectiveCamera();
 d.reflect([{kind:'failure',point:{x:3,z:4},entityId:'wall'},{kind:'route',point:{x:5,z:6},y:7}],()=>2);
 assert.equal(typeof d.beginFrame,'function','actual diagnostic draw observation');let finish=d.beginFrame(renderer,camera);const parts=(stage.children[0] as T.Group).children.filter(x=>x.visible) as T.LineSegments[];
 const draw=(x:T.LineSegments)=>x.onAfterRender(renderer,stage,camera,x.geometry,x.material as T.Material,null as any);
 draw(parts[0]);finish(true);assert.deepEqual(d.drawnClues(),[]);
 finish=d.beginFrame(renderer,camera);parts.forEach(draw);finish(true);assert.equal(d.drawnClues().length,2);assert.equal(d.drawnClues()[0].entityId,'wall');
 d.clear();assert.deepEqual(d.drawnClues(),[]);d.dispose();
});
