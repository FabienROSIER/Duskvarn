import {test,expect} from '@playwright/test';
const fixture='/diagnostics/a0d-massif-travel-cut/fixture.ts',camp='/src/expedition-massif-camp.ts',issuer='/src/adventure-massif-camp-preparation.ts',runtime='/src/adventure-massif-runtime.ts',codec='/src/adventure-codec.ts',pairs='/src/adventure-pair-store.ts';
const uuid='11111111-2222-4333-8444-555555555555';
test('actual paced Combe native harvest, real CSS ray, paid roof and fire separate IDB CAS and authentic WebGL cuts',async({page})=>{
 await page.goto('/diagnostics/a0d-massif-camp-browser/index.html');
 expect(await page.evaluate(()=>isSecureContext&&typeof navigator.locks?.request==='function'&&indexedDB instanceof IDBFactory&&/Chromium|Chrome/.test(navigator.userAgent))).toBe(true);
 const result=await page.evaluate(async({fixture,camp,issuer,runtime,codec,pairs,uuid})=>{
  const F=await import(fixture),C=await import(camp),A=await import(issuer),R=await import(runtime),K=await import(codec),P=await import(pairs),f=await F.fixture(uuid);
  const started=performance.now(),mounted=await f.mount();if(mounted.kind!=='mounted')throw Error('actual initial mount '+JSON.stringify(mounted));
  let m=mounted.owner,docking:any,lastOffer:any;let steps=0,puts=0,dentPuts=0;
  const gl=F.instrumentGL(),put=IDBObjectStore.prototype.put,frame=()=>new Promise<void>(resolve=>requestAnimationFrame(()=>resolve())),idle={steer:0,throttle:0};
  const realStep=async(dt:number,h=idle,dir={x:0,z:0})=>{
   const w=m.session.cloches.world,t=w.t,before=gl.calls();if(!m.step(dt,h,dir)||!f.renderer.stats().drawCalls||gl.calls()<=before||Math.abs(w.t-t-dt)>1e-6||w.died!==0)throw Error('actual native step and real draw missing');steps++;await frame();
  };
  const walk=async(q:{x:number;z:number},gap=.045)=>{
   let stagnant=0;for(let i=0;i<2200;i++){const p=F.presentationNativeMassif(m.session).player,L=Math.hypot(q.x-p.x,q.z-p.z);if(L<gap)return;
   const a=Math.min(1,L/(4.7*.25));await realStep(.25,idle,{x:(q.x-p.x)/L*a,z:(q.z-p.z)/L*a});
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
   const mul=(a:number[],b:number[])=>[0,1,2,3].map(i=>a[i]*b[0]+a[i+4]*b[1]+a[i+8]*b[2]+a[i+12]*b[3]);
   const aim=()=>{const v=F.presentationNativeMassif(m.session),snap=f.renderer.labMountainView().snapshot(),rect=f.canvas.getBoundingClientRect();if(!snap||snap.mode!=='close')throw Error('actual close camera required');
    const p=mul(snap.projection,mul(snap.inverse,[target.x,v.height(target.x,target.z),target.z,1]));return {x:rect.left+(p[0]/p[3]+1)*rect.width/2,y:rect.top+(1-p[1]/p[3])*rect.height/2};};
   const quote=(kind:string,angle:number)=>{const a=aim(),q=R.quoteMountedMassifCamp(m,kind,a.x,a.y,angle);if(!q.ok)throw Error('actual canonical CSS pick refused '+JSON.stringify({a,kind,why:q.why}));if(Math.hypot(q.quote.point.x-target.x,q.quote.point.z-target.z)>.15)throw Error('actual ray not native replat');return q.quote;};
   if(R.quoteMountedMassifCamp(m,'toit',-10,-10,0).ok)throw Error('out of bounds quote');
   const stale=quote('toit',Math.PI/4);if(A.createIdentifiedMassifCampPreparation(m,{...stale}).offer())throw Error('forged quote');
   await realStep(.25);if(A.createIdentifiedMassifCampPreparation(m,stale).offer())throw Error('stale frame quote');
   const stages:any[]=[];
   for(const kind of ['toit','feu']){
    const old=m,row=old.row,claim=old.claim,raw=K.saveIdentifiedExpedition(old.session),bag={...old.session.cloches.world.bag},q=quote(kind,kind==='toit'?Math.PI/4:0),before=gl.calls(),children=f.host.scene.children.length;
    const offer=A.createIdentifiedMassifCampPreparation(old,q,{timeout:12000}).offer();if(!offer)throw Error('actual camp offer');lastOffer=offer;
    if((await offer.confirm(false)).kind!=='refused')throw Error('explicit confirmation required');
    const p=await offer.confirm(true);if(p.kind!=='prepared')throw Error('actual camp prep '+JSON.stringify(p));
    const i=A.inspectPreparedMassifCamp(p.ticket,p.prepared);if(!i||i.sourceRaw!==raw||i.sourceSession!==old.session||i.command.point.x!==q.point.x||i.command.point.z!==q.point.z||old.current()||gl.calls()!==before||f.host.scene.children.length!==children)throw Error('actual detached quote proof');
    const committed=await old.repo.reviseMounted(p.ticket);if(committed.kind!=='committed')throw Error('actual camp CAS '+JSON.stringify(committed));
    if(committed.unchanged||committed.row.revision!==row.revision+1||committed.row.primary!==i.raw||committed.row.backup!==row.primary||K.saveIdentifiedExpedition(old.session)!==raw||gl.calls()!==before||!claim.current())throw Error('actual sealed candidate mismatch');
    const ack=P.inspectCommittedMassifRevision(committed,p.ticket,old.repo);if(!ack||ack.kind!=='local'||ack.command!==i.command)throw Error('authentic local ACK');
    const forged=await R.mountCommittedMassifCamp({...committed},p.ticket,p.prepared,{timeout:12000});if(forged.kind!=='refused'||!claim.current())throw Error('forged local ACK accepted');
    const cut=await R.mountCommittedMassifCamp(committed,p.ticket,p.prepared,{timeout:12000});if(cut.kind!=='mounted')throw Error('actual camp cut '+JSON.stringify(cut));m=cut.owner;
    const b=m.session.cloches.world.bag,model=kind==='toit'?'massif-camp-cloth':'massif-hearth',got=f.host.scene.getObjectByName(model),glCount=gl.calls()-before,draws=f.renderer.stats().drawCalls;
    const geometry=C.nativeCampGeometry(m.session),actual=kind==='toit'?geometry.roof:geometry.fire;
    if(!got||!actual||actual.x!==q.point.x||actual.z!==q.point.z||kind==='toit'&&actual.a!==Math.PI/4||b.bois!==bag.bois-q.cost.bois||b.pierre!==bag.pierre-q.cost.pierre||b.fibre!==bag.fibre-q.cost.fibre||glCount<1||draws<1||m.lease!==lease||m.claim===claim||claim.current()||old.current()||!m.current()||!F.sameIdentity(m.identity,old.identity))throw Error('actual mounted paid '+kind);
    await offer.cancel();if(!m.current()||await old.abandon()||(await old.repo.reviseMounted(p.ticket)).kind!=='refused'||A.createIdentifiedMassifCampPreparation(m,q).offer())throw Error('stale/duplicate local command accepted');
    const a=aim();if(R.quoteMountedMassifCamp(m,kind,a.x,a.y,0).ok)throw Error('existing placement quoted twice');
    stages.push({kind,revision:m.row.revision,gl:glCount,draws,model,point:q.point,cost:q.cost,bag:{...b}});
   }
   const physical=(await F.physical(F.MASSIF))[0],dent=(await F.physical(F.DENT))[0];
   return {steps,elapsedMs:performance.now()-started,puts,dentPuts,stages,frame:f.canvas.dataset.alpineFrame,hp:m.session.cloches.world.player.hp,physical:F.sameIdentifiedPair(physical,m.row),historical:F.sameIdentifiedPair(dent,f.source),lease:m.lease===lease,current:m.current()};
  }finally{IDBObjectStore.prototype.put=put;gl.restore();await lastOffer?.cancel();await docking?.offer.cancel();await m.abandon();await f.close();}
 },{fixture,camp,issuer,runtime,codec,pairs,uuid});
 console.log('actual paced camp browser proof',JSON.stringify(result));
 expect(result).toMatchObject({puts:2,dentPuts:0,frame:'massif',hp:100,physical:true,historical:true,lease:true,current:true});
 expect(result.steps).toBeGreaterThan(25);expect(result.stages).toHaveLength(2);
 expect(result.stages[0]).toMatchObject({kind:'toit',revision:3,model:'massif-camp-cloth',cost:{bois:4,pierre:0,fibre:3},bag:{bois:7,pierre:5,fibre:0,baies:0}});
 expect(result.stages[1]).toMatchObject({kind:'feu',revision:4,model:'massif-hearth',cost:{bois:3,pierre:3,fibre:0},bag:{bois:4,pierre:2,fibre:0,baies:0}});
 for(const stage of result.stages){expect(stage.gl).toBeGreaterThan(0);expect(stage.draws).toBeGreaterThan(0);}
 expect(await page.evaluate(async()=>(await navigator.locks.query()).held.length)).toBe(0);
});
