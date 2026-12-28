import {test,expect} from '@playwright/test';
const fixture='/diagnostics/a0d-massif-cape-browser/fixture.ts',camp='/src/expedition-massif-camp.ts',issuer='/src/adventure-massif-cape-preparation.ts',runtime='/src/adventure-massif-runtime.ts',codec='/src/adventure-codec.ts',pairs='/src/adventure-pair-store.ts',repair='/src/adventure-massif-repair-preparation.ts';
const uuid='11111111-2222-4333-8444-555555555555';
test('actual carried ropes, paced Massif harvest and repaired bench, authentic prospective Cape before payment and real WebGL equipped cut',async({page})=>{
 await page.goto('/diagnostics/a0d-massif-cape-browser/index.html');
 expect(await page.evaluate(()=>isSecureContext&&typeof navigator.locks?.request==='function'&&indexedDB instanceof IDBFactory&&/Chromium|Chrome/.test(navigator.userAgent))).toBe(true);
 const result=await page.evaluate(async({fixture,camp,issuer,runtime,codec,pairs,repair,uuid})=>{
  const F=await import(fixture),C=await import(camp),A=await import(issuer),R=await import(runtime),K=await import(codec),P=await import(pairs),Repair=await import(repair),f=await F.fixture(uuid);
  const started=performance.now(),mounted=await f.mount();if(mounted.kind!=='mounted')throw Error('actual initial mount '+JSON.stringify(mounted));
  let m=mounted.owner,docking:any,lastOffer:any;let steps=0,puts=0,dentPuts=0;
  const gl=F.instrumentGL(),put=IDBObjectStore.prototype.put,frame=()=>new Promise<void>(resolve=>requestAnimationFrame(()=>resolve())),idle={steer:0,throttle:0};
  const realStep=async(dt:number,h=idle,dir={x:0,z:0})=>{
   const w=m.session.cloches.world,t=w.t,before=gl.calls();if(!m.step(dt,h,dir)||!f.renderer.stats().drawCalls||gl.calls()<=before||Math.abs(w.t-t-dt)>1e-6||w.died!==0)throw Error('actual native step and real draw missing');steps++;await frame();
  };
  const walk=async(q:{x:number;z:number},gap=.045,dt=.25)=>{
   let stagnant=0;for(let i=0;i<2200;i++){const p=F.presentationNativeMassif(m.session).player,L=Math.hypot(q.x-p.x,q.z-p.z);if(L<gap)return;
   const a=Math.min(1,L/(4.7*dt));await realStep(dt,idle,{x:(q.x-p.x)/L*a,z:(q.z-p.z)/L*a});
   const after=F.presentationNativeMassif(m.session).player;if(Math.hypot(after.x-p.x,after.z-p.z)<.000001){if(++stagnant>=12)throw Error('actual walk blocked '+JSON.stringify({p,q}));}else stagnant=0;}
   throw Error('actual walk endpoint '+JSON.stringify(q));
  };
  try{
   const first=m,site0=F.massifIsland(m.session.cloches.world.seed,m.session.massif.profile),berth=site0.dock.berth;
   for(let i=0;F.nativeMassifDockTarget(m.session)!=='massif'&&i<1400;i++){const p=F.poseNativeMassif(m.session),L=Math.hypot(berth.x-p.x,berth.z-p.z),delta=Math.atan2(Math.sin(Math.atan2(berth.x-p.x,berth.z-p.z)-p.heading),Math.cos(Math.atan2(berth.x-p.x,berth.z-p.z)-p.heading));await realStep(.25,{steer:Math.max(-1,Math.min(1,delta*3)),throttle:Math.abs(delta)<.3&&L>.74?Math.min(.75,L*.48):0});}
   if(F.nativeMassifDockTarget(m.session)!=='massif'||m.interact().ok)throw Error('actual berth required');
   docking=await f.prepareTravel(m,'dock-massif');const landed=await f.cut(docking);if(landed.kind!=='mounted')throw Error('actual landing cut '+JSON.stringify(landed));m=landed.owner;await docking.offer.cancel();
   const lease=m.lease;if(m.lease!==first.lease||!m.current()||first.current()||JSON.stringify(m.session.massifCamp.nodes.map((r:any)=>r.left))!==JSON.stringify([6,5,5,3]))throw Error('actual landing authority');
   IDBObjectStore.prototype.put=function(...args:any[]){if(this.transaction.db.name===F.MASSIF)puts++;if(this.transaction.db.name===F.DENT)dentPuts++;return put.apply(this,args);};
   const w=m.session.cloches.world,site=F.massifIsland(w.seed,m.session.massif.profile),shelter=site.shelters[2],combe=C.combeGeometry(site);
   await walk(shelter.approach);await walk(shelter.center);for(let i=0;w.player.temp<96&&i<400;i++)await realStep(.25);if(w.player.temp<96)throw Error('actual shelter did not warm');await walk(shelter.approach);
   for(const q of [site.at(0,122),...site.west.slice(4).reverse(),combe.approaches[0],combe.center])await walk(q);
   if(JSON.stringify(w.bag)!==JSON.stringify({bois:0,pierre:0,fibre:0,baies:0}))throw Error('actual harvest origin');
   for(let i=0;i<4;i++){const node=m.session.massifCamp.nodes[i];await walk(combe.center);await walk(i<2?{x:node.x+(i===0?1.6:-1.6),z:node.z}:{x:node.x,z:node.z-1.6},.04);if(C.reachNativeCombe(m.session)?.id!==node.id)throw Error('actual resource reach');let acts=0;
    while(node.left>0){const before=gl.calls();if(!m.gather(node.id).ok)await realStep(.25);else{if(gl.calls()<=before)throw Error('actual gather draw');await frame();}if(++acts>=150)throw Error('actual harvest not completed');}}
   if(JSON.stringify(w.bag)!==JSON.stringify({bois:11,pierre:5,fibre:3,baies:0}))throw Error('actual material count '+JSON.stringify(w.bag));
   await walk(combe.center);await walk(combe.approaches[0]);await walk(site.west[4]);const target=site.west[4],stand={x:target.x+2.7,z:target.z};await walk(stand);
   if(w.atelier?.corde!==2||w.atelier?.cape)throw Error('two actual previously crafted carried ropes required');
   const g=C.nativeChantierGeometry(m.session),ramp=g.full.ramp;
   const warm=async()=>{await walk(shelter.approach);await walk(shelter.center);for(let i=0;m.session.cloches.world.player.temp<96&&i<400;i++)await realStep(.25);if(m.session.cloches.world.player.temp<96)throw Error('actual shelter did not warm');await walk(shelter.approach);};
   for(const q of [site.west[4],site.west[5],site.west[6],site.at(0,122)])await walk(q);await warm();for(const q of [site.at(0,122),...site.west.slice(4).reverse()])await walk(q);
   for(const q of [{x:ramp.approach.x+3,z:ramp.approach.z+5},{x:ramp.approach.x+3,z:ramp.approach.z},ramp.approach,{x:ramp.inner.x,z:ramp.inner.z-.45}])await walk(q,.035,.05);
   const repairOffer=Repair.createIdentifiedMassifRepairPreparation(m,{timeout:12000}).offer();if(!repairOffer)throw Error('actual native ramp quote');lastOffer=repairOffer;
   const rp=await repairOffer.confirm(true);if(rp.kind!=='prepared')throw Error('actual repair prep '+JSON.stringify(rp));const ra=await m.repo.reviseMounted(rp.ticket);if(ra.kind!=='committed')throw Error('actual repair pay '+JSON.stringify(ra));const rr=await R.mountCommittedMassifRepair(ra,rp.ticket,rp.prepared,{timeout:12000});if(rr.kind!=='mounted')throw Error('actual repair cut '+JSON.stringify(rr));m=rr.owner;await repairOffer.cancel();
   if(m.session.massifChantier.phase!=='restaure'||m.session.cloches.world.bag.bois!==8||puts!==1)throw Error('actual repaired bench required');
   await walk({x:g.full.assise.x,z:g.full.assise.z-.5},.025,.05);
   const old=m,row=old.row,raw=K.saveIdentifiedExpedition(old.session),time=old.session.cloches.world.t,before=gl.calls(),oldGear=JSON.parse(f.canvas.dataset.alpineGear),quote=R.quoteMountedMassifCape(old);
   if(!quote.ok||quote.parts.length!==2||quote.parts[0].key!=='corde'||quote.parts[0].have!==2||quote.parts[0].need!==2||quote.parts[1].key!=='fibre'||quote.parts[1].have!==3||quote.parts[1].need!==2||oldGear.cape!=='none')throw Error('actual native repaired bench quote '+JSON.stringify(quote));
   const offer=A.createIdentifiedMassifCapePreparation(old,{timeout:12000}).offer();if(!offer)throw Error('actual Cape offer');lastOffer=offer;
   if((await offer.confirm(false)).kind!=='refused')throw Error('explicit Cape confirmation required');
   const p=await offer.confirm(true);if(p.kind!=='prepared')throw Error('actual prospective Cape preparation '+JSON.stringify(p));
   const view=A.inspectPreparedMassifCape(p.ticket,p.prepared),hidden=f.host.scene.getObjectByName('CapeDoublee');
   const visible=(o:any)=>{for(let p=o;p;p=p.parent)if(!p.visible)return false;return true;};
   if(!view||!hidden||visible(hidden)||JSON.parse(f.canvas.dataset.alpineGear).cape!=='none'||!view.session.cloches.world.atelier.cape||view.session.cloches.world.atelier.corde!==0||view.session.cloches.world.bag.fibre!==1||K.saveIdentifiedExpedition(old.session)!==raw||gl.calls()!==before||puts!==1)throw Error('actual hidden authenticated prospective cape proof');
   const casStart=performance.now(),committed=await old.repo.reviseMounted(p.ticket),casMs=performance.now()-casStart;
   if(committed.kind!=='committed')throw Error('actual Cape CAS '+JSON.stringify(committed));
   if(committed.row.revision!==row.revision+1||committed.row.primary!==view.raw||committed.row.backup!==row.primary||puts!==2||dentPuts!==0||K.saveIdentifiedExpedition(old.session)!==raw||JSON.parse(f.canvas.dataset.alpineGear).cape!=='none'||visible(hidden)||gl.calls()!==before)throw Error('actual durable Cape boundary before display');
   const ack=P.inspectCommittedMassifRevision(committed,p.ticket,old.repo);if(!ack||ack.kind!=='local'||ack.command.kind!=='craft-cape')throw Error('genuine Cape ACK');
   const forged=await R.mountCommittedMassifCape({...committed},p.ticket,p.prepared,{timeout:12000});if(forged.kind!=='refused'||!old.claim.current())throw Error('forged Cape ACK accepted');
   const cut=await R.mountCommittedMassifCape(committed,p.ticket,p.prepared,{timeout:12000});if(cut.kind!=='mounted')throw Error('actual Cape cut '+JSON.stringify(cut));m=cut.owner;
   const equipped=f.host.scene.getObjectByName('CapeDoublee'),glCount=gl.calls()-before,draws=f.renderer.stats().drawCalls,next=m.session.cloches.world;
   if(!equipped||!visible(equipped)||JSON.parse(f.canvas.dataset.alpineGear).cape!=='base'||glCount<1||draws<1||m.lease!==lease||m.claim===old.claim||old.current()||old.claim.current()||!m.current()||!F.sameIdentity(m.identity,old.identity)||next.t!==time||next.atelier.corde!==0||next.bag.fibre!==1||!next.atelier.cape)throw Error('actual visible Cape fresh authority');
   await offer.cancel();if(!m.current()||await old.abandon()||(await old.repo.reviseMounted(p.ticket)).kind!=='refused'||A.createIdentifiedMassifCapePreparation(m).offer())throw Error('stale or duplicate Cape command');
   const physical=(await F.physical(F.MASSIF))[0],dent=(await F.physical(F.DENT))[0];
   return {steps,elapsedMs:performance.now()-started,casMs,puts,dentPuts,revision:m.row.revision,gl:glCount,draws,frame:f.canvas.dataset.alpineFrame,hp:next.player.hp,bag:next.bag,rope:next.atelier.corde,cape:next.atelier.cape,gear:JSON.parse(f.canvas.dataset.alpineGear).cape,physical:F.sameIdentifiedPair(physical,m.row),historical:F.sameIdentifiedPair(dent,f.source),lease:m.lease===lease,current:m.current()};
  }finally{IDBObjectStore.prototype.put=put;gl.restore();await lastOffer?.cancel();await docking?.offer.cancel();await m.abandon();await f.close();}
 },{fixture,camp,issuer,runtime,codec,pairs,repair,uuid});
 console.log('actual paced Cape browser proof',JSON.stringify(result));
 expect(result).toMatchObject({puts:2,dentPuts:0,revision:4,frame:'massif',hp:100,bag:{bois:8,pierre:5,fibre:1,baies:0},rope:0,cape:true,gear:'base',physical:true,historical:true,lease:true,current:true});
 expect(result.steps).toBeGreaterThan(25);expect(result.gl).toBeGreaterThan(0);expect(result.draws).toBeGreaterThan(0);
 expect(await page.evaluate(async()=>(await navigator.locks.query()).held.length)).toBe(0);
});
