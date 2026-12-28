import {test,expect} from '@playwright/test';
const path='/diagnostics/a0d-massif-travel-cut/fixture.ts',A='11111111-2222-4333-8444-555555555555';
for(const mode of ['ordinary','pagehide-before','pagehide-after','changed-source','dirty','provider-after'] as const)test('actual retained Massif ordinary borrow entry: '+mode,async({page})=>{
 await page.goto('/diagnostics/a0d-massif-travel-cut/index.html');expect(await page.evaluate(()=>isSecureContext&&typeof navigator.locks?.request==='function'&&indexedDB instanceof IDBFactory&&/Chromium|Chrome/.test(navigator.userAgent))).toBe(true);
 const result=await page.evaluate(async({path,A,mode})=>{
  const F=await import(path),R=await import('/src/adventure-massif-runtime.ts'),{stepExpeditionSession}=await import('/src/expedition-session.ts'),{saveIdentifiedExpedition}=await import('/src/adventure-codec.ts');
  const f=await F.fixture(A),first=await f.mount();if(first.kind!=='mounted')throw Error('real Massif mount');let m=first.owner;
  const tow=async(q:{x:number;z:number},pose:()=>{x:number;z:number;heading:number;speed:number},arrived?:()=>boolean)=>{for(let steps=0;steps<1800;steps++){if(arrived?.())return steps;const p=pose(),L=Math.hypot(q.x-p.x,q.z-p.z);if(!arrived&&L<.87&&Math.abs(p.speed)<.35)return steps;const d=Math.atan2(Math.sin(Math.atan2(q.x-p.x,q.z-p.z)-p.heading),Math.cos(Math.atan2(q.x-p.x,q.z-p.z)-p.heading));if(!m.step(.25,{steer:Math.max(-1,Math.min(1,d*3)),throttle:Math.abs(d)<.3&&L>.74?Math.min(.75,L*.48):0})||m.session.cloches.world.died!==0)throw Error('real native steering');await new Promise<void>(r=>requestAnimationFrame(()=>r()));}throw Error('berth unreachable');};
  const travel=async(command:string)=>{const q=await f.prepareTravel(m,command);try{const next=await f.cut(q);if(next.kind!=='mounted')throw Error('real cut '+command);m=next.owner;}finally{await q.offer.cancel();}};
  let borrowed:any;const gl=F.instrumentGL();try{
   const site=F.massifIsland(m.session.cloches.world.seed,m.session.massif.profile);await tow(site.dock.berth,()=>F.poseNativeMassif(m.session),()=>F.nativeMassifDockTarget(m.session)==='massif');await travel('dock-massif');if(!m.interact().ok)throw Error('Massif launch');
   const d=F.dentIsland(m.session.cloches.world.seed);for(const q of [{x:d.center.x+26,z:-126},{x:d.center.x+26,z:d.dock.berth.z}])await tow(q,()=>F.poseNativeMassif(m.session));await tow(d.dock.berth,()=>F.poseNativeMassif(m.session),()=>F.nativeMassifDockTarget(m.session)==='dent');await travel('dock-dent');if(!m.interact().ok)throw Error('Dent launch');
   const dock=m.session.cloches.world.chart.docks.shoal;for(const q of [{x:d.center.x,z:-30},{x:dock.berth.x-12,z:-30},{x:dock.berth.x-12,z:dock.berth.z}])await tow(q,()=>F.poseNativeDent(m.session));await tow(dock.berth,()=>F.poseNativeDent(m.session),()=>F.nativeDentDockTarget(m.session)==='goulet');await travel('return-goulet');
   let revokeProvider:(()=>void)|undefined;
   if(mode==='provider-after'){
    const closed=await m.close();if(closed.kind!=='closed')throw Error('real source close for independent owner provider');let revoked=false;revokeProvider=()=>{revoked=true;};
    const manifest=(await import('/src/alpine-assets.contract.json')).default,urls=Object.fromEntries(Object.entries(manifest).map(([k,v]:any)=>[k,location.origin+'/'+v.path]));
    const resume=R.createIdentifiedMassifResume(f.dent,f.massif,f.host,{urls,timeout:12000,codec:()=>{if(revoked)throw Error('actual owner provider revoked');return {};}}),opened=await resume.open(closed.row,true);if(opened.kind!=='mounted')throw Error('actual independent owner provider resume '+JSON.stringify(opened));m=opened.owner;
   }
   const {session,identity,row,lease,claim}=m,core=session.cloches,world=core.world,port=f.renderer.identifiedOrdinaryCheckpoint;
   if(!F.presentationNativeAlpineOrdinary(session)||saveIdentifiedExpedition(session)!==row.primary||!m.current()||!port)throw Error('actual ordinary source');
   if(typeof R.createIdentifiedMassifOrdinaryBorrow!=='function')throw Error('missing true mounted identified ordinary borrow entry');
   const put=IDBObjectStore.prototype.put,add=IDBObjectStore.prototype.add,setItem=Storage.prototype.setItem,removeItem=Storage.prototype.removeItem,clear=Storage.prototype.clear;
   let puts=0,localWrites=0;IDBObjectStore.prototype.put=function(...a:any[]){puts++;return put.apply(this,a);};IDBObjectStore.prototype.add=function(...a:any[]){puts++;return add.apply(this,a);};Storage.prototype.setItem=function(...a:any[]){localWrites++;return setItem.apply(this,a);};Storage.prototype.removeItem=function(...a:any[]){localWrites++;return removeItem.apply(this,a);};Storage.prototype.clear=function(){localWrites++;return clear.call(this);};
   const verifyRows=async()=>F.sameIdentifiedPair((await F.physical(F.MASSIF))[0],row)&&F.sameIdentifiedPair((await F.physical(F.DENT))[0],f.source);
   try{
    const forged=R.createIdentifiedMassifOrdinaryBorrow({...m},port);if(forged&& (await forged.confirm(true)).kind==='borrowed')throw Error('forged owner admitted');
    const fake=R.createIdentifiedMassifOrdinaryBorrow(m,{...port,prepare:async()=>Object.freeze({}),current:()=>true});if(fake&& (await fake.confirm(true)).kind==='borrowed')throw Error('fake port admitted');
    if(!m.current()||!claim.current()||!lease.current()||!await verifyRows())throw Error('wrong port disturbed source');
    if(mode==='ordinary'){
     const cancelled=R.createIdentifiedMassifOrdinaryBorrow(m,port);if(!cancelled)throw Error('cancel offer missing');
     const open=IDBFactory.prototype.open;let triggered=false;IDBFactory.prototype.open=function(name,version?){const q=version===undefined?open.call(this,name):open.call(this,name,version);if(name===F.MASSIF&&!triggered){triggered=true;q.addEventListener('success',()=>{void cancelled.cancel();},{once:true});}return q;};
     try{const c=await cancelled.confirm(true);if(!triggered||c.kind!=='refused'||!m.current()||!claim.current()||!lease.current()||!await verifyRows())throw Error('precut cancelled source not clean '+JSON.stringify(c));}finally{IDBFactory.prototype.open=open;}
     const offer=R.createIdentifiedMassifOrdinaryBorrow(m,port);if(!offer)throw Error('actual entry offer missing');const drawBefore=gl.calls(),out=await offer.confirm(true);if(out.kind!=='borrowed')throw Error('actual ordinary entry '+JSON.stringify(out));borrowed=out.owner;
     const firstDraws=gl.calls()-drawBefore,drawCalls=f.renderer.stats().drawCalls;if(firstDraws<1||drawCalls<1||borrowed.session!==session||borrowed.session.cloches!==core||borrowed.session.cloches.world!==world||borrowed.identity!==identity||borrowed.row!==row||borrowed.lease!==lease||borrowed.claim===claim||!borrowed.claim.current()||!borrowed.current()||claim.current()||m.current()||await m.abandon()||lease.slot()!==null)throw Error('real retained same refs/claim/lease');
     await offer.cancel();await offer.invalidatePage();if(!borrowed.current()||!lease.current())throw Error('stale offer revoked real successor');
     if(R.inspectBorrowedIdentifiedMassif({...borrowed})||R.inspectBorrowedIdentifiedMassif(borrowed)!==borrowed)throw Error('forged handle inspection');
     const t=world.t;stepExpeditionSession(session,.1,{steer:0,throttle:0},{x:0,z:0});if(world.t<=t||!borrowed.current())throw Error('real live ordinary authority confused with frozen proof');
     if(!await borrowed.invalidatePage()||borrowed.current()||lease.current()||borrowed.claim.current()||!await verifyRows())throw Error('real current borrow pagehide cleanup');
     return {mode,puts,localWrites,firstDraws,drawCalls,row:true,lock:(await navigator.locks.query()).held.length};
    }
    if(mode==='dirty'){
     const before=world.t;if(!m.step(.1,{steer:0,throttle:0},{x:0,z:0})||world.t<=before||saveIdentifiedExpedition(session)===row.primary)throw Error('real dirty source precondition');const offer=R.createIdentifiedMassifOrdinaryBorrow(m,port);if(!offer)throw Error('actual dirty source offer missing');const out=await offer.confirm(true);if(out.kind!=='refused'||!m.current()||!claim.current()||!lease.current()||!await verifyRows())throw Error('real dirty source should refuse without save');if(!await m.abandon())throw Error('actual dirty source abandon');return {mode,puts,localWrites,row:true,lock:(await navigator.locks.query()).held.length};
    }
    if(mode==='pagehide-before'){
     const offer=R.createIdentifiedMassifOrdinaryBorrow(m,port);if(!offer)throw Error('actual ordinary entry offer missing');const open=IDBFactory.prototype.open;let triggered=false;IDBFactory.prototype.open=function(name,version?){const q=version===undefined?open.call(this,name):open.call(this,name,version);if(name===F.MASSIF&&!triggered){triggered=true;q.addEventListener('success',()=>{void offer.invalidatePage();},{once:true});}return q;};
     try{const out=await offer.confirm(true);if(!triggered||out.kind!=='recovery'||m.current()||claim.current()||lease.current()||!await verifyRows())throw Error('real precut pagehide '+JSON.stringify(out));return {mode,puts,localWrites,row:true,lock:(await navigator.locks.query()).held.length};}finally{IDBFactory.prototype.open=open;}
    }
    if(mode==='provider-after'){
     const offer=R.createIdentifiedMassifOrdinaryBorrow(m,port);if(!offer)throw Error('actual ordinary entry offer missing');let triggered=false;
     f.host.scene.addEventListener('childremoved',(event:any)=>{if(!triggered&&event.child?.name==='alpine-ordinary-owner'&&!claim.current()){triggered=true;revokeProvider?.();}});
     const out=await offer.confirm(true);if(out.kind==='borrowed')borrowed=out.owner;if(!triggered||out.kind!=='recovery'||m.current()||claim.current()||lease.current()||!await verifyRows())throw Error('revoked actual independent owner provider '+JSON.stringify({kind:out.kind,triggered,lease:lease.current()}));return {mode,puts,localWrites,row:true,lock:(await navigator.locks.query()).held.length};
    }
    if(mode==='pagehide-after'){
     const offer=R.createIdentifiedMassifOrdinaryBorrow(m,port);if(!offer)throw Error('actual ordinary entry offer missing');let triggered=false;
     f.host.scene.addEventListener('childremoved',(event:any)=>{if(!triggered&&event.child?.name==='alpine-ordinary-owner'&&!claim.current()){triggered=true;void offer.invalidatePage();}});
     const out=await offer.confirm(true);if(!triggered||out.kind!=='recovery'||m.current()||claim.current()||lease.current()||!await verifyRows())throw Error('real postretirement pagehide '+JSON.stringify(out));return {mode,puts,localWrites,row:true,lock:(await navigator.locks.query()).held.length};
    }
    // Replace the real historical Dent row before source requalification.
    const replacement={id:f.source.id,origin:f.source.origin,future:'external-replacement'};
    await new Promise<void>((resolve,reject)=>{const q=indexedDB.open(F.DENT);q.onsuccess=()=>{const db=q.result,t=db.transaction('carnets','readwrite');put.call(t.objectStore('carnets'),replacement);t.oncomplete=()=>{db.close();resolve();};t.onabort=()=>{db.close();reject(t.error);};};q.onerror=()=>reject(q.error);});
    const offer=R.createIdentifiedMassifOrdinaryBorrow(m,port);if(!offer)throw Error('actual source offer missing before observation');const out=await offer.confirm(true);if(out.kind!=='recovery'||m.current()||claim.current()||lease.current()||!F.sameIdentifiedPair((await F.physical(F.MASSIF))[0],row)||JSON.stringify((await F.physical(F.DENT))[0])!==JSON.stringify(replacement))throw Error('actual changed source not preserved '+JSON.stringify(out));
    return {mode,puts,localWrites,row:true,lock:(await navigator.locks.query()).held.length};
   }finally{IDBObjectStore.prototype.put=put;IDBObjectStore.prototype.add=add;Storage.prototype.setItem=setItem;Storage.prototype.removeItem=removeItem;Storage.prototype.clear=clear;}
  }finally{await borrowed?.abandon();gl.restore();await f.close();}
 },{path,A,mode});
 expect(result).toMatchObject({mode,puts:0,localWrites:0,row:true,lock:0});if(mode==='ordinary'){expect(result.firstDraws).toBeGreaterThan(0);expect(result.drawCalls).toBeGreaterThan(0);}console.log('actual identified ordinary borrow entry',result);
});
