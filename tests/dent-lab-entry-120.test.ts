import {test} from 'node:test';import assert from 'node:assert/strict';
import config from '../vite.config.ts';
const fixture='<html><script type="module" src="/src/main.ts"></script></html>';
const asConfig=async(mode:string)=>typeof config==='function'?await config({command:'build',mode}):await config;
test('.120 LAB entry isolation: only explicit modes select independent runtime, ordinary entry remains original',async()=>{
 for(const mode of ['production','development','test']){const c=await asConfig(mode);assert.ok(!c.plugins?.some((p:any)=>p?.name==='duskvarn-expedition-lab-entry'));}
 for(const mode of ['expedition-v11-lab','expedition-dent-lab']){
  const c=await asConfig(mode),plugin=c.plugins?.find((p:any)=>p?.name==='duskvarn-expedition-lab-entry') as any;assert.ok(plugin,'explicit LAB mode has its own entry');
  assert.equal(plugin.transformIndexHtml.order,'pre');assert.equal(plugin.transformIndexHtml.handler(fixture,{path:'/index.html'}),fixture.replace('/src/main.ts','/src/main-expedition-lab.ts'));
  assert.throws(()=>plugin.transformIndexHtml.handler('<html>missing entry</html>',{path:'/index.html'}));
  assert.throws(()=>plugin.transformIndexHtml.handler(fixture+fixture,{path:'/index.html'}));
  const isolated='<html><script src="./probe.ts"></script></html>';assert.equal(plugin.transformIndexHtml.handler(isolated,{path:'/experiments/expedition-dent-idb/index.html'}),isolated);
 }
});
