import {test} from 'node:test';
import assert from 'node:assert/strict';
import {SCAN,scanKernel,verifyKernel,chunkBounds,poseAtIndex,receiptFor,validateReceipt,aggregateReceipts} from '../scripts/qa/j6-foundation-c-native-scan.ts';
test('C harness exact grid identity and separable bounded chunks',()=>{
 assert.equal(SCAN.perSeed,20808);assert.equal(SCAN.chunks,163);
 assert.deepEqual(poseAtIndex(0),{x:-25,z:-25,a:0});
 assert.deepEqual(poseAtIndex(20807),{x:25,z:25,a:7*Math.PI/4});
 assert.deepEqual(poseAtIndex(408),{x:-24,z:-25,a:0});
 const seen=new Set<string>();
 for(let c=0;c<SCAN.chunks;c++){const b=chunkBounds(c);assert.ok(b.end-b.start<=128);for(let i=b.start;i<b.end;i++)seen.add(JSON.stringify(poseAtIndex(i)));}
 assert.equal(seen.size,20808);assert.deepEqual(chunkBounds(162),{start:20736,end:20808});
 assert.throws(()=>chunkBounds(163));assert.throws(()=>poseAtIndex(-1));
});
function fixture(chunk:number){
 const {start,end}=chunkBounds(chunk);
 return receiptFor({schema:1,source:SCAN.source,tree:SCAN.tree,kernel:scanKernel,mode:'fixed',seed:42,chunk,start,end,wallMs:1,worldUnchanged:true,
 rows:Array.from({length:end-start},(_,i)=>({index:start+i,pose:poseAtIndex(start+i),result:{ok:false,why:'synthetic receipt test only',stage:'plan',detail:'synthetic'}}))});
}
test('C harness incomplete aggregation stays partial, duplicated/hash/identity/source mismatch refuses',()=>{
 const a=fixture(0),b=fixture(162);assert.ok(validateReceipt(a,'fixed',42,0));
 assert.equal(validateReceipt(a,'toe',42,0),false);
 assert.equal(validateReceipt({...a,sha256:'bad'},'fixed',42,0),false);
 assert.equal(validateReceipt(receiptFor({...a.payload,source:'wrong'}),'fixed',42,0),false);
 assert.equal(validateReceipt(receiptFor({...a.payload,rows:[...a.payload.rows].reverse()}),'fixed',42,0),false);
 const r=aggregateReceipts([b,a],'fixed',42);assert.equal(r.n,200);assert.equal(r.complete,false);assert.equal(r.missing.length,161);
 assert.throws(()=>aggregateReceipts([a,a],'fixed',42));
 const all=aggregateReceipts(Array.from({length:SCAN.chunks},(_,i)=>fixture(i)),'fixed',42);
 assert.equal(all.n,20808);assert.equal(all.complete,true);assert.equal(all.accepted.length,0);assert.equal(all.reasons['synthetic receipt test only'],20808);
});

test('C scan preflight hashes actual canonical source files before any native pose',()=>{
 assert.doesNotThrow(()=>verifyKernel());
});
