import {test} from 'node:test';
import assert from 'node:assert/strict';
test('production independently enables only a single exact opt-in query; legacy default and union gate remain disjoint',async()=>{
 const api=await import('../src/identified-release-mode.ts');
 const mode=(prod:boolean,build:string,lab:boolean,query:string)=>api.identifiedEntryMode(prod,build,lab,query);
 for(const q of ['', '?v=latest','?carnets=historiques','?carnets=UNKNOWN','?carnets=independants&carnets=historiques','?carnets=independants&carnets=independants','?carnets='])assert.equal(mode(true,'production',false,q),'historical',q);
 assert.equal(mode(true,'production',false,'?carnets=independants&v=latest'),'independent');
 assert.equal(mode(true,'production',true,'?v=latest'),'historical');
 assert.equal(mode(true,'duskvarn-union-candidate',true,''),'independent');
 assert.equal(mode(true,'duskvarn-union-candidate',true,'?carnets=historiques'),'historical');
 assert.equal(mode(true,'duskvarn-union-candidate',true,'?carnets=independants'),'independent');
 assert.equal(mode(true,'duskvarn-union-candidate',true,'?carnets=independants&carnets=historiques'),'historical');
 assert.equal(mode(true,'duskvarn-union-candidate',false,'?carnets=independants'),'unavailable');
 assert.equal(mode(false,'production',true,'?carnets=independants'),'unavailable');
 assert.equal(mode(true,'alpine-candidate',true,'?carnets=independants'),'unavailable');
});
test('explicit title mode navigation preserves other URL components and canonicalizes duplicate values',async()=>{
 const api=await import('../src/identified-release-mode.ts');
 const href='https://example.test/Duskvarn/?v=abc&carnets=historiques&carnets=independants#titre';
 const active=new URL(api.switchCarnetHref(href,'historical',false));
 assert.equal(active.pathname,'/Duskvarn/');assert.equal(active.searchParams.get('v'),'abc');assert.deepEqual(active.searchParams.getAll('carnets'),['independants']);assert.equal(active.hash,'#titre');
 const history=new URL(api.switchCarnetHref(active.href,'independent',false));
 assert.deepEqual(history.searchParams.getAll('carnets'),['historiques']);assert.equal(history.searchParams.get('v'),'abc');assert.equal(history.hash,'#titre');
 const union=new URL(api.switchCarnetHref(history.href,'historical',true));assert.equal(union.searchParams.has('carnets'),false);
});
