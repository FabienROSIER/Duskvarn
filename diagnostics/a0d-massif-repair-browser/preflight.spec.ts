import {test,expect} from '@playwright/test';
const fixture='/diagnostics/a0d-massif-travel-cut/fixture.ts',camp='/src/expedition-massif-camp.ts',repair='/src/adventure-massif-repair-preparation.ts',runtime='/src/adventure-massif-runtime.ts',codec='/src/adventure-codec.ts',pairs='/src/adventure-pair-store.ts';
const uuid='11111111-2222-4333-8444-555555555555';
test('actual paced native landing, Combe harvest, safe ramp, paid repair CAS and authentic planks real WebGL cut',async({page})=>{
 await page.goto('/diagnostics/a0d-massif-repair-browser/index.html');
 expect(await page.evaluate(()=>isSecureContext&&typeof navigator.locks?.request==='function'&&indexedDB instanceof IDBFactory&&/Chromium|Chrome/.test(navigator.userAgent))).toBe(true);
 const result=await page.evaluate(async({fixture,camp,repair,runtime,codec,pairs,uuid})=>{
  const F=await import(fixture),C=await import(camp),A=await import(repair),R=await import(runtime),K=await import(codec),P=await import(pairs),f=await F.fixture(uuid);
  const started=performance.now(),mounted=await f.mount();if(mounted.kind!=='mounted')throw Error('actual initial mount '+JSON.stringify(mounted));
  let m=mounted.owner,n:any,offer:any,docking:any;let steps=0,puts=0,dentPuts=0;
  const gl=F.instrumentGL(),put=IDBObjectStore.prototype.put,frame=()=>new Promise<void>(resolve=>requestAnimationFrame(()=>resolve())),idle={steer:0,throttle:0};
  const realStep=async(dt:number,h=idle,dir={x:0,z:0})=>{
   const w=m.session.cloches.world,t=w.t,before=gl.calls();
   if(!m.step(dt,h,dir)||!f.renderer.stats().drawCalls||gl.calls()<=before||Math.abs(w.t-t-dt)>1e-6||w.died!==0)throw Error('actual native step and real draw missing');
   steps++;await frame();
  };
  const walk=async(q:{x:number;z:number},gap=.045,dt=.25)=>{
   let stagnant=0;for(let i=0;i<2200;i++){const p=F.presentationNativeMassif(m.session).player,L=Math.hypot(q.x-p.x,q.z-p.z);if(L<gap)return;
   const a=Math.min(1,L/(4.7*dt));await realStep(dt,idle,{x:(q.x-p.x)/L*a,z:(q.z-p.z)/L*a});
   const after=F.presentationNativeMassif(m.session).player;if(Math.hypot(after.x-p.x,after.z-p.z)<.000001){if(++stagnant>=12)throw Error('actual walk blocked '+JSON.stringify({p,q}));}else stagnant=0;}
   throw Error('actual walk endpoint '+JSON.stringify(q));
  };
  try{
   const first=m,site0=F.massifIsland(m.session.cloches.world.seed,m.session.massif.profile),target=site0.dock.berth;
   for(let i=0;F.nativeMassifDockTarget(m.session)!=='massif'&&i<1400;i++){const p=F.poseNativeMassif(m.session),L=Math.hypot(target.x-p.x,target.z-p.z),delta=Math.atan2(Math.sin(Math.atan2(target.x-p.x,target.z-p.z)-p.heading),Math.cos(Math.atan2(target.x-p.x,target.z-p.z)-p.heading));
    await realStep(.25,{steer:Math.max(-1,Math.min(1,delta*3)),throttle:Math.abs(delta)<.3&&L>.74?Math.min(.75,L*.48):0});}
   if(F.nativeMassifDockTarget(m.session)!=='massif'||m.interact().ok)throw Error('actual berth required');
   docking=await f.prepareTravel(m,'dock-massif');const landed=await f.cut(docking);if(landed.kind!=='mounted')throw Error('actual landing cut '+JSON.stringify(landed));m=landed.owner;await docking.offer.cancel();
   if(m.lease!==first.lease||!m.current()||first.current()||JSON.stringify(m.session.massifCamp.nodes.map((r:any)=>r.left))!==JSON.stringify([6,5,5,3]))throw Error('actual landing ownership');
   IDBObjectStore.prototype.put=function(...args:any[]){if(this.transaction.db.name===F.MASSIF)puts++;if(this.transaction.db.name===F.DENT)dentPuts++;return put.apply(this,args);};
   const w=m.session.cloches.world,site=F.massifIsland(w.seed,m.session.massif.profile),shelter=site.shelters[2],combe=C.combeGeometry(site),g=C.nativeChantierGeometry(m.session),ramp=g.full.ramp;
   const warm=async()=>{await walk(shelter.approach);await walk(shelter.center);for(let i=0;w.player.temp<96&&i<400;i++)await realStep(.25);if(w.player.temp<96)throw Error('actual shelter did not warm');await walk(shelter.approach);};
   await warm();for(const q of [site.at(0,122),...site.west.slice(4).reverse(),combe.approaches[0],combe.center])await walk(q);
   const node=m.session.massifCamp.nodes[0];await walk({x:node.x+1.6,z:node.z});
   if(C.reachNativeCombe(m.session)?.id!==node.id||w.bag.bois!==0)throw Error('actual wood gather origin');
   for(let i=0;w.bag.bois<3&&i<150;i++){const before=gl.calls();if(!m.gather(node.id).ok)await realStep(.25);else{if(gl.calls()<=before)throw Error('actual gather draw');await frame();}}
   if(w.bag.bois!==3||node.left!==3)throw Error('three genuinely gathered wood required');
   for(const q of [combe.center,combe.approaches[0],site.west[4],site.west[5],site.west[6],site.at(0,122)])await walk(q);
   await warm();for(const q of [site.at(0,122),...site.west.slice(4).reverse()])await walk(q);
   for(const q of [{x:ramp.approach.x+3,z:ramp.approach.z+5},{x:ramp.approach.x+3,z:ramp.approach.z},ramp.approach,{x:ramp.inner.x,z:ramp.inner.z-.45}])await walk(q,.035,.05);
   const quote=C.previewNativeChantierRepair(m.session);if(!quote.ok||quote.cost!==3)throw Error('actual safe ramp quote '+JSON.stringify(quote));
   const old=m,oldRow=m.row,oldClaim=m.claim,lease=m.lease,t=w.t,source=K.saveIdentifiedExpedition(m.session),beforePrepare=gl.calls(),sceneChildren=f.host.scene.children.length;
   offer=A.createIdentifiedMassifRepairPreparation(m,{timeout:12000}).offer();if(!offer)throw Error('actual repair offer required');const prepared=await offer.confirm(true);if(prepared.kind!=='prepared')throw Error('actual repair preparation '+JSON.stringify(prepared));
   const i=A.inspectPreparedMassifRepair(prepared.ticket,prepared.prepared);
   if(!i||i.sourceRaw!==source||i.session.massifChantier.phase!=='restaure'||i.session.cloches.world.bag.bois!==0||m.current()||gl.calls()!==beforePrepare||f.host.scene.children.length!==sceneChildren||f.host.scene.getObjectByName('chantier-repair-panel-0'))throw Error('actual detached repair proof');
   const committed=await m.repo.reviseMounted(prepared.ticket);if(committed.kind!=='committed')throw Error('actual repair CAS '+JSON.stringify(committed));
   if(committed.unchanged||committed.row.revision!==oldRow.revision+1||committed.row.primary!==i.raw||committed.row.backup!==oldRow.primary||puts!==1||dentPuts!==0||m.session.massifChantier.phase!=='ruine'||w.bag.bois!==3||gl.calls()!==beforePrepare||!oldClaim.current())throw Error('actual paid CAS boundaries');
   const ack=P.inspectCommittedMassifRevision(committed,prepared.ticket,m.repo);if(!ack||ack.kind!=='local'||ack.command.kind!=='repair-chantier')throw Error('authentic repair ACK');
   const forged=await R.mountCommittedMassifRepair({...committed},prepared.ticket,prepared.prepared,{timeout:12000});if(forged.kind!=='refused'||!oldClaim.current())throw Error('forged repair ACK accepted');
   const beforeCut=gl.calls(),out=await R.mountCommittedMassifRepair(committed,prepared.ticket,prepared.prepared,{timeout:12000});if(out.kind!=='mounted')throw Error('actual repair cut '+JSON.stringify(out));n=out.owner;
   const panels=Array.from({length:3},(_,j)=>{const p=f.host.scene.getObjectByName('chantier-repair-panel-'+j),expected=g.missingPlanks[j];if(!p||p.position.x!==expected.x||p.position.z!==expected.z||p.position.y!==g.full.assise.top)throw Error('authentic repaired panel missing '+j);return p.name;});
   const cutCalls=gl.calls()-beforeCut,cutDraws=f.renderer.stats().drawCalls;
   if(cutCalls<1||cutDraws<1||n.lease!==lease||n.claim===oldClaim||oldClaim.current()||old.current()||!n.current()||n.session.cloches.world.t!==t||n.session.cloches.world.bag.bois!==0||n.session.massifChantier.phase!=='restaure'||!F.sameIdentity(n.identity,old.identity))throw Error('actual rendered repair authority');
   await offer.cancel();
   if(!n.current()||await old.abandon()||A.createIdentifiedMassifRepairPreparation(n).offer()||(await old.repo.reviseMounted(prepared.ticket)).kind!=='refused')throw Error('stale or duplicate repair accepted');
   const physical=(await F.physical(F.MASSIF))[0],dent=(await F.physical(F.DENT))[0];
   return {steps,elapsedMs:performance.now()-started,puts,dentPuts,phase:n.session.massifChantier.phase,wood:n.session.cloches.world.bag.bois,revision:n.row.revision,panels,cutCalls,cutDraws,frame:f.canvas.dataset.alpineFrame,hp:n.session.cloches.world.player.hp,physical:F.sameIdentifiedPair(physical,n.row),historical:F.sameIdentifiedPair(dent,f.source),lease:n.lease===lease,sourceTerminal:!old.current(),current:n.current()};
  }finally{IDBObjectStore.prototype.put=put;gl.restore();await offer?.cancel();await docking?.offer.cancel();await n?.abandon();await f.close();}
 },{fixture,camp,repair,runtime,codec,pairs,uuid});
 console.log('actual paced repair browser proof',JSON.stringify(result));
 expect(result).toMatchObject({puts:1,dentPuts:0,phase:'restaure',wood:0,revision:3,panels:['chantier-repair-panel-0','chantier-repair-panel-1','chantier-repair-panel-2'],frame:'massif',hp:100,physical:true,historical:true,lease:true,sourceTerminal:true,current:true});
 expect(result.steps).toBeGreaterThan(25);expect(result.cutCalls).toBeGreaterThan(0);expect(result.cutDraws).toBeGreaterThan(0);
 expect(await page.evaluate(async()=>(await navigator.locks.query()).held.length)).toBe(0);
});
