import {test,expect} from '@playwright/test';
const path='/diagnostics/a0d-massif-travel-cut/fixture.ts',A='11111111-2222-4333-8444-555555555555';
test('actual ordinary renderer issues only frozen native proof after real returned Massif draw and expires on graph, frame, camera, title, model and lock changes',async({page})=>{
 await page.goto('/diagnostics/a0d-massif-travel-cut/index.html');
 expect(await page.evaluate(()=>isSecureContext&&typeof navigator.locks?.request==='function'&&indexedDB instanceof IDBFactory&&/Chromium|Chrome/.test(navigator.userAgent))).toBe(true);
 // Real tab activation, never synthetic visibility events. Headless may not
 // support hidden background tabs; report that limitation rather than fake it.
 await page.exposeFunction('ordinaryVisibilityProbe',async()=>{const other=await page.context().newPage();try{await other.bringToFront();let hidden=false;try{await page.waitForFunction(()=>document.hidden,undefined,{timeout:1500,polling:50});hidden=true;}catch{}await page.bringToFront();await page.waitForFunction(()=>!document.hidden,undefined,{timeout:1500,polling:50});return hidden;}finally{await other.close();}});
 const result=await page.evaluate(async({path,A})=>{
  const F=await import(path),{stepExpeditionSession}=await import('/src/expedition-session.ts'),{saveIdentifiedExpedition}=await import('/src/adventure-codec.ts');
  const f=await F.fixture(A),first=await f.mount();if(first.kind!=='mounted')throw Error('real Massif mount');let m=first.owner;
  const tow=async(q:{x:number;z:number},pose:()=>{x:number;z:number;heading:number;speed:number},arrived?:()=>boolean)=>{let steps=0;for(;steps<1800;steps++){if(arrived?.())return steps;const p=pose(),L=Math.hypot(q.x-p.x,q.z-p.z);if(!arrived&&L<.87&&Math.abs(p.speed)<.35)return steps;const d=Math.atan2(Math.sin(Math.atan2(q.x-p.x,q.z-p.z)-p.heading),Math.cos(Math.atan2(q.x-p.x,q.z-p.z)-p.heading));if(!m.step(.25,{steer:Math.max(-1,Math.min(1,d*3)),throttle:Math.abs(d)<.3&&L>.74?Math.min(.75,L*.48):0})||m.session.cloches.world.died!==0)throw Error('real native steering');await new Promise<void>(r=>requestAnimationFrame(()=>r()));}throw Error('berth unreachable');};
  const travel=async(command:string)=>{const q=await f.prepareTravel(m,command);try{const next=await f.cut(q);if(next.kind!=='mounted')throw Error('real cut '+command);m=next.owner;}finally{await q.offer.cancel();}};
  let lease:any;const gl=F.instrumentGL();try{
   const site=F.massifIsland(m.session.cloches.world.seed,m.session.massif.profile);await tow(site.dock.berth,()=>F.poseNativeMassif(m.session),()=>F.nativeMassifDockTarget(m.session)==='massif');await travel('dock-massif');if(!m.interact().ok)throw Error('Massif launch');
   const d=F.dentIsland(m.session.cloches.world.seed);for(const q of [{x:d.center.x+26,z:-126},{x:d.center.x+26,z:d.dock.berth.z}])await tow(q,()=>F.poseNativeMassif(m.session));await tow(d.dock.berth,()=>F.poseNativeMassif(m.session),()=>F.nativeMassifDockTarget(m.session)==='dent');await travel('dock-dent');if(!m.interact().ok)throw Error('Dent launch');
   const dock=m.session.cloches.world.chart.docks.shoal;for(const q of [{x:d.center.x,z:-30},{x:dock.berth.x-12,z:-30},{x:dock.berth.x-12,z:dock.berth.z}])await tow(q,()=>F.poseNativeDent(m.session));await tow(dock.berth,()=>F.poseNativeDent(m.session),()=>F.nativeDentDockTarget(m.session)==='goulet');await travel('return-goulet');
   const session=m.session,world=session.cloches.world,identity=m.identity,row=m.row; if(!F.presentationNativeAlpineOrdinary(session)||saveIdentifiedExpedition(session)!==row.primary||!await m.abandon())throw Error('actual ordinary return/retirement');
   const stable=await f.massif.lookup(identity.adventureId);if(stable.kind!=='stable'||!F.sameIdentifiedPair(stable.row,row))throw Error('actual qualified row');
   // Renderer-only qualification: actual old owner retired/released; actual new
   // Web Lock and claim over exact returned session, not a borrow runtime test.
   lease=await F.createAdventureOwnership().acquire(identity.adventureId);const writerRef=Object.freeze({}),claim=lease?.claim(identity.stageId,session,writerRef);if(!claim||!lease.current()||lease.slot()!==null)throw Error('real fresh lock');
   const binding=Object.freeze({identity,session,lease,claim,writerRef}),port=f.renderer.identifiedOrdinaryCheckpoint;
   if(!port)throw Error('missing real identified ordinary renderer checkpoint');
   const before=gl.calls(),p=await port.prepare(binding);if(!p||!port.current(binding,p))throw Error('first real ordinary frame not qualified');
   const firstDraws=gl.calls()-before,drawCalls=f.renderer.stats().drawCalls;if(firstDraws<1||drawCalls<1)throw Error('no real WebGL draw');
   if(port.current(binding,{...p})||port.current({...binding},p)||!port.current(binding,p))throw Error('forged or cross-binding proof accepted');
   const clock=world.t;stepExpeditionSession(session,.1,{steer:0,throttle:0},{x:0,z:0});if(world.t<=clock||port.current(binding,p))throw Error('native step did not retire proof');
   const next=await port.prepare(binding);if(!next||!port.current(binding,next)||port.current(binding,p))throw Error('fresh real ordinary proof');
   f.renderer.draw(world,0);if(port.current(binding,next))throw Error('normal draw retained stale proof');
   const cam=await port.prepare(binding);if(!cam||!port.current(binding,cam))throw Error('camera precondition');f.renderer.turn(.3);if(port.current(binding,cam))throw Error('camera command retained proof');
   const title=await port.prepare(binding);if(!title||!port.current(binding,title))throw Error('title precondition');f.renderer.drawTitle(world,f.canvas.getBoundingClientRect());if(port.current(binding,title))throw Error('title draw retained proof');
   const model=await port.prepare(binding);if(!model||!port.current(binding,model))throw Error('model precondition');
   // Real scene mesh manipulation is a negative causal test, not a native grant.
   const body:any[]=[];f.host.scene.traverse((o:any)=>{if(o.isSkinnedMesh&&o.visible)body.push(o);});if(!body.length)throw Error('actual visible hero mesh missing');const mesh=body[0],old=mesh.visible;mesh.visible=false;if(port.current(binding,model))throw Error('altered actual hero kept proof');mesh.visible=old;if(port.current(binding,model))throw Error('invalid proof revived');
   const visibilityProof=await port.prepare(binding);if(!visibilityProof||!port.current(binding,visibilityProof))throw Error('visibility precondition');const visibilityEvents:boolean[]=[];const visibility=()=>visibilityEvents.push(document.hidden);document.addEventListener('visibilitychange',visibility);
   let realVisibility=false;try{realVisibility=await (window as any).ordinaryVisibilityProbe();}finally{document.removeEventListener('visibilitychange',visibility);}
   if(realVisibility&&(!visibilityEvents.includes(true)||!visibilityEvents.includes(false)||port.current(binding,visibilityProof)))throw Error('actual background/foreground resurrected receipt without drawing '+JSON.stringify(visibilityEvents));
   console.log('actual visibility round trip',realVisibility,visibilityEvents);
   const contextProof=await port.prepare(binding);if(!contextProof||!port.current(binding,contextProof))throw Error('context lifecycle precondition');
   const context=f.canvas.getContext('webgl2'),extension=context?.getExtension('WEBGL_lose_context');if(!context||!extension)throw Error('actual WebGL context lifecycle extension unavailable');
   const lost=new Promise<void>(resolve=>f.canvas.addEventListener('webglcontextlost',()=>resolve(),{once:true}));extension.loseContext();await lost;if(!context.isContextLost())throw Error('actual context did not become lost');
   // Allow the real lost event dispatch to complete before requesting restore.
   await new Promise<void>(r=>setTimeout(r,0));
   const restored=new Promise<void>((resolve,reject)=>{const timer=setTimeout(()=>reject(Error('actual context restoration event unavailable')),15000);f.canvas.addEventListener('webglcontextrestored',()=>{clearTimeout(timer);resolve();},{once:true});});extension.restoreContext();await restored;if(context.isContextLost())throw Error('actual context did not restore');
   // Deliberately no draw or current() call while context was lost.
   if(port.current(binding,contextProof))throw Error('actual WebGL loss/restore resurrected old receipt without drawing');
   const final=await port.prepare(binding);if(!final||!port.current(binding,final))throw Error('real fresh context proof');claim.retire();if(port.current(binding,final)||await port.prepare(binding))throw Error('retired claim issued proof');lease.retire();if(!await lease.releaseAfterRetire())throw Error('real lock release');
   return {firstDraws,drawCalls,realVisibility,visibilityEvents,contextRestored:true,ordinary:!!F.presentationNativeAlpineOrdinary(session),same:saveIdentifiedExpedition(session)!==row.primary,source:F.sameIdentifiedPair((await F.physical(F.DENT))[0],f.source),target:F.sameIdentifiedPair((await F.physical(F.MASSIF))[0],row),lock:(await navigator.locks.query()).held.length};
  }finally{if(lease?.current()){lease.retire();await lease.releaseAfterRetire();}gl.restore();await f.close();}
 },{path,A});
 expect(result).toMatchObject({ordinary:true,same:true,source:true,target:true,lock:0});expect(result.firstDraws).toBeGreaterThan(0);expect(result.drawCalls).toBeGreaterThan(0);console.log('identified ordinary real first draw',result);
});
