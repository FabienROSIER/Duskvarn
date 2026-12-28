import {test,expect} from '@playwright/test';
const path='/diagnostics/a0d-ordinary-borrow-save/fixture.ts',A='11111111-2222-4333-8444-555555555555';
for(const mode of ['save-close-paid','lost-ack','pagehide-busy','native-mutation-busy'] as const)test('actual borrowed ordinary Massif CAS and close: '+mode,async({page})=>{
 await page.goto('/diagnostics/a0d-massif-travel-cut/index.html');expect(await page.evaluate(()=>isSecureContext&&typeof navigator.locks?.request==='function'&&indexedDB instanceof IDBFactory&&/Chromium|Chrome/.test(navigator.userAgent))).toBe(true);
 const result=await page.evaluate(async({path,A,mode})=>{
  const F=await import(path),{stepExpeditionSession}=await import('/src/expedition-session.ts'),x=await F.returnedBorrowedFixture(A,mode==='save-close-paid'),{f,b,world}=x;
  const tx=IDBDatabase.prototype.transaction,put=IDBObjectStore.prototype.put,add=IDBObjectStore.prototype.add,setItem=Storage.prototype.setItem,removeItem=Storage.prototype.removeItem,clear=Storage.prototype.clear;
  let puts=0,dentWrites=0,localWrites=0,physicalComplete=0;IDBObjectStore.prototype.put=function(...a:any[]){if(this.transaction.db.name===F.MASSIF)puts++;if(this.transaction.db.name===F.DENT)dentWrites++;return put.apply(this,a);};IDBObjectStore.prototype.add=function(...a:any[]){if(this.transaction.db.name===F.MASSIF)puts++;if(this.transaction.db.name===F.DENT)dentWrites++;return add.apply(this,a);};Storage.prototype.setItem=function(...a:any[]){localWrites++;return setItem.apply(this,a);};Storage.prototype.removeItem=function(...a:any[]){localWrites++;return removeItem.apply(this,a);};Storage.prototype.clear=function(){localWrites++;return clear.call(this);};
  const source=async()=>F.sameIdentifiedPair((await F.physical(F.DENT))[0],f.source);
  try{
   if(typeof b.save!=='function'||typeof b.close!=='function'||typeof b.busy!=='function')throw Error('missing actual borrowed ordinary save/close issuer');
   if(!b.current()||b.busy()||x.raw()!==b.row.primary)throw Error('actual clean borrowed source');
   const forged=await b.repo.reviseMounted(Object.freeze({kind:'save',owner:b,session:b.session,row:b.row,raw:x.raw()}));if(forged.kind!=='refused'||puts!==0||!b.current())throw Error('forged borrowed save ticket admitted');
   if(mode==='save-close-paid'){
    const base=b.row,no=await b.save();if(no.kind!=='unchanged'||puts!==0||!F.sameIdentifiedPair(b.row,base)||!b.current()||b.busy())throw Error('real no-op CAS');
    await x.axe();const old=b.row,clock=world.t,raw=x.raw(),gear=world.axe;let readWrite=0,busyAtWrite=false,currentAtWrite=false,rowAtWrite=false,gearAtWrite=false;
    IDBDatabase.prototype.transaction=function(names:any,mode:any,options:any){const actual=tx.call(this,names,mode,options);if(this.name===F.MASSIF&&mode==='readwrite'){readWrite++;if(readWrite===1){busyAtWrite=b.busy();currentAtWrite=b.current();rowAtWrite=b.row===old;gearAtWrite=f.canvas.dataset.axeVersion==='base';}actual.addEventListener('complete',()=>physicalComplete++,{once:true});}return actual;};
    const gl=F.instrumentGL();try{const before=gl.calls(),saveJob=b.save();if(!b.busy()||!b.current())throw Error('busy authority must remain live without input');const competing=await b.save();if(competing.kind!=='refused')throw Error('concurrent save not refused');const closeJob=b.close();if(!b.busy()||!b.current())throw Error('close must retain authorized pending save');const saved=await saveJob,closed=await closeJob,physical=(await F.physical(F.MASSIF))[0],qualified=await f.massif.lookup(A);
     if(saved.kind!=='saved'||closed.kind!=='closed'||!gear||world.t!==clock||puts!==1||dentWrites!==0||localWrites!==0||!busyAtWrite||!currentAtWrite||!rowAtWrite||!gearAtWrite||!F.sameIdentifiedPair(saved.row,closed.row)||!F.sameIdentifiedPair(physical,closed.row)||physical.revision!==old.revision+1||physical.backup!==old.primary||physical.primary!==raw||qualified.kind!=='stable'||!qualified.session.cloches.world.axe||qualified.session.cloches.world.shoal.reserve.left!==2||qualified.session.cloches.world.t!==clock||b.current()||b.lease.current()||b.claim.current()||(await b.save()).kind!=='refused'||!await source())throw Error('actual paid borrowed save/close '+JSON.stringify({saved:saved.kind,closed:closed.kind,puts,readWrite,physicalComplete,busyAtWrite,currentAtWrite,rowAtWrite,gearAtWrite,axe:f.canvas.dataset.axeVersion}));
     return {mode,puts,dentWrites,localWrites,readWrite,physicalComplete,source:true,target:true,gear:f.canvas.dataset.axeVersion,gl:gl.calls()-before,lock:(await navigator.locks.query()).held.length};
    }finally{gl.restore();}
   }
   await x.move();const old=b.row;let seen=false,cleanup:Promise<boolean>|undefined,mutated=false;
   IDBDatabase.prototype.transaction=function(names:any,modeArg:any,options:any){const actual=tx.call(this,names,modeArg,options);if(this.name===F.MASSIF&&modeArg==='readwrite'&&!seen){seen=true;actual.addEventListener('complete',()=>physicalComplete++,{once:true});if(mode==='lost-ack')Object.defineProperty(actual,'oncomplete',{configurable:true,get:()=>null,set:()=>{}});else if(mode==='pagehide-busy')cleanup=b.invalidatePage();else if(mode==='native-mutation-busy'){const t=world.t;stepExpeditionSession(b.session,.1,{steer:0,throttle:0},{x:0,z:0});mutated=world.t>t;}}return actual;};
   const saved=await b.save(),physical=(await F.physical(F.MASSIF))[0];if(!seen||saved.kind!=='recovery'||b.current()||b.busy()||!F.sameIdentifiedPair(b.row,old)||!await source()||dentWrites!==0||localWrites!==0)throw Error('actual failed borrowed save recovery '+JSON.stringify({kind:saved.kind,seen,puts,physicalComplete}));
   if(mode==='lost-ack'){if(puts!==1||physicalComplete!==1||physical.revision!==old.revision+1||physical.backup!==old.primary||!b.lease.current()||(await b.save()).kind!=='refused'||(await b.close()).kind!=='recovery'||!await b.abandon())throw Error('actual lost ACK must preserve unacknowledged row');}
   else if(mode==='pagehide-busy'){if(!cleanup||!await cleanup||puts!==0||!F.sameIdentifiedPair(physical,old)||b.lease.current()||b.claim.current())throw Error('real pagehide must release before write');}
   else{if(!mutated||puts!==0||!F.sameIdentifiedPair(physical,old)||!b.lease.current()||(await b.save()).kind!=='refused'||!await b.abandon())throw Error('real mutation during freeze must not stamp new facts');}
   return {mode,puts,dentWrites,localWrites,physicalComplete,source:true,target:true,lock:(await navigator.locks.query()).held.length};
  }finally{IDBDatabase.prototype.transaction=tx;IDBObjectStore.prototype.put=put;IDBObjectStore.prototype.add=add;Storage.prototype.setItem=setItem;Storage.prototype.removeItem=removeItem;Storage.prototype.clear=clear;await x.close();}
 },{path,A,mode});
 expect(result).toMatchObject({mode,dentWrites:0,localWrites:0,source:true,target:true,lock:0});expect(result.puts).toBe(mode==='save-close-paid'||mode==='lost-ack'?1:0);if(mode==='save-close-paid'){expect(result.gear).toBe('base');expect(result.gl).toBeGreaterThan(0);}console.log('actual borrowed ordinary CAS',result);
});

test('actual ordinary renderer without LAB option exposes neither canonical host nor ordinary checkpoint',async({page})=>{
 await page.goto('/diagnostics/a0d-massif-travel-cut/index.html');
 const result=await page.evaluate(async()=>{const {makeRenderer}=await import('/src/render.ts'),canvas=document.querySelector('canvas')!,r=makeRenderer(canvas);try{return {host:'labAlpineHost'in r,checkpoint:'identifiedOrdinaryCheckpoint'in r};}finally{r.dispose();}});
 expect(result).toEqual({host:false,checkpoint:false});
});
