import assert from 'node:assert/strict';
import * as W from '../src/world.ts';
import {matinSansHache} from './cap-camp-fixture.ts';
import {P42,stand} from './j6-codec-fixture.ts';
import {worldPoint} from '../src/construction-mezzanine.ts';
import type {AuthorityIntent} from '../src/construction-mezzanine-authority.ts';
import {clochesSession,interactClochesSession,poseClochesSession} from '../src/cloches-session.ts';
import {expeditionSession,stepExpeditionSession,type ExpeditionSession} from '../src/expedition-session.ts';
import {nativeDentPassage,interactNativeDent,poseNativeDent,presentationNativeDent,nativeDentDockTarget} from '../src/expedition-dent.ts';
import {nativeMassifPassage,interactNativeMassif,poseNativeMassif,presentationNativeMassif,nativeMassifDockTarget} from '../src/expedition-massif.ts';
import {readExpeditionSave,readNativeDentSave,readNativeMassifChantierSave,saveExpedition} from '../src/expedition-save.ts';
import {makeDentLabRepository,readDentLabCopies,type ExpeditionAtomicView,type ExpeditionRecord} from '../src/expedition-dent-store.ts';
import {makeMassifChantierLabRepository,readMassifChantierLabCopies} from '../src/expedition-massif-store.ts';
import {enableNativeCombe,combeGeometry,gatherNativeCombe,repairNativeChantier,nativeChantierGeometry,placeNativeMassifCamp} from '../src/expedition-massif-camp.ts';
import {craftNativeChantierCape} from '../src/expedition-massif-craft.ts';
import {chantierMayUseBench} from '../src/ancien-chantier-geometry.ts';
import {dentIsland} from '../src/dent-terrain.ts';
import {massifIsland} from '../src/massif-terrain.ts';
import {expeditionNeedsJ6,expeditionCodecFor,type ExpeditionCodecProvider} from '../src/expedition-j6-codec.ts';
const live={j6LiveLabCodec:true} as const,idle={steer:0,throttle:0};
function memory(beforeWrite:()=>void=()=>{}){const rows=new Map<string,ExpeditionRecord>();const counts={insert:0,put:0};return {rows,counts,driver:{async run<T>(write:boolean,fn:(v:ExpeditionAtomicView)=>Promise<T>){if(write)beforeWrite();return fn({get:async id=>rows.has(id)?structuredClone(rows.get(id)!):undefined,all:async()=>structuredClone([...rows.values()]),insert:async row=>{assert.equal(rows.has(row.id),false);counts.insert++;rows.set(row.id,structuredClone(row));},put:async row=>{counts.put++;rows.set(row.id,structuredClone(row));}});}}};}
function price(w:W.State){const a=W.stock(w);return {bois:w.bag.bois,pierre:w.bag.pierre,planche:a.planche,corde:a.corde};}
function paidAndGoulet(){
 const w=matinSansHache(42);
 // The only synthetic purse is disclosed before all real native payments.
 // No state/stock/pose setters after the final H purchase.
 w.bag={bois:100,pierre:70,fibre:80,baies:0};assert.ok(W.craft(w).ok);assert.ok(W.place(w,'etabli',{x:w.player.x+3,z:w.player.z},0).ok);for(let n=0;n<16;n++)assert.ok(W.assemble(w,'planche').ok);for(let n=0;n<8;n++)assert.ok(W.assemble(w,'corde').ok);assert.ok(W.assemble(w,'bench2').ok);
 const stances={D:[3.5,0],L:[-3.3,-6.42],B:[-3,-1.82],H:[1.6,0]} as const;let ref='';const invoices=[];
 for(const k of ['D','L','B','H'] as const){stand(w,worldPoint(P42,...stances[k]));const before=price(w),n=w.serial,raw=W.serialize(w),intent:AuthorityIntent=k==='D'?{action:'new',kind:k,pose:P42,mode:'toe'}:{action:'add',refId:ref,kind:k,...(k==='L'?{perimeter:'left' as const}:{})};const q=W.previewJ6LiveLab(w,intent);assert.ok(q.ok,q.why);assert.equal(W.serialize(w),raw);assert.ok(W.commitJ6LiveLab(w,q.ticket).ok);ref=q.ticket.refId;invoices.push(q.ticket.cost);assert.equal(w.serial,n+1);assert.deepEqual(price(w),Object.fromEntries(Object.entries(before).map(([id,v])=>[id,v-q.ticket.cost[id as keyof typeof before]])));}
 assert.equal(w.j6?.version,2);assert.equal(w.j6?.on,undefined);const refs=JSON.stringify(w.j6.references),serial=w.serial,funds={bag:{...w.bag},atelier:{...W.stock(w)}};
 // Trace the actual outward native walk once, for a reversible return
 // through the same narrow terrain after the cross-route. No new position set.
 const trail=[{x:w.player.x,z:w.player.z}];
 const traceWalk=(goal:W.P,range:number)=>{let stuck=0,shift=0,side=1;for(let i=0;i<480;i++){
  const gap=W.dist(w.player,goal);if(gap<=range)return;if(stuck>6&&i%18===0){shift=side*Math.min(1.62,Math.abs(shift)+.48);side*=-1;}if(stuck===0&&i%20===0)shift*=.36;
  const a=shift+Math.atan2(goal.x-w.player.x,goal.z-w.player.z);W.step(w,1/30,{x:Math.sin(a),z:Math.cos(a)});const p={x:w.player.x,z:w.player.z};if(W.dist(trail.at(-1)!,p)>1e-6)trail.push(p);stuck=W.dist(w.player,goal)<gap-.008?Math.max(0,stuck-1):stuck+1;
 }assert.fail('native route outward blocked '+JSON.stringify({goal,position:w.player}));};
 for(const p of [[4,0],[5,0],[5,2],[5,4]] as const)traceWalk(worldPoint(P42,...p),.5);
 traceWalk({x:22,z:-9},1.2);traceWalk(w.chart.docks.home.land,1.3);assert.ok(W.choosePassage(w,'chenal').ok);const start=W.act(w);assert.ok(typeof start!=='string'&&start.ok);return {w,refs,serial,funds,invoices,trail};
}
function guidedVoyage(w:W.State,target:'home'|'shoal'){
 for(let i=0;i<16000;i++){const v=W.voyageStatus(w),b=W.boatPose(w);if(v.action==='dock'){const r=W.act(w);assert.ok(typeof r!=='string'&&r.ok);assert.equal(w.region,target);assert.equal(w.died,0);assert.equal(W.atSea(w),false);return;}const a=Math.atan2(v.target.x-b.x,v.target.z-b.z)-b.heading,turn=Math.atan2(Math.sin(a),Math.cos(a)),gap=W.dist(b,v.target);W.step(w,1/60,{x:0,z:0},false,{steer:Math.max(-1,Math.min(1,turn*2.9)),throttle:Math.abs(turn)>.58||v.action==='slow'||v.targetKind==='mouillage'&&gap<1.6?0:gap<6?.42:1});assert.equal(w.died,0);}
 assert.fail('native guided voyage did not dock '+JSON.stringify(W.voyageStatus(w)));
}
export async function makeJ6MassifCrossFixture(prepareLowEntry=false){
 let auth=true;const provider:ExpeditionCodecProvider=()=>auth?live:{};
 const start=paidAndGoulet(),refs=start.refs,serial=start.serial;assert.equal(start.w.died,0);guidedVoyage(start.w,'shoal');assert.deepEqual(start.w.bag,start.funds.bag);assert.deepEqual(W.stock(start.w),start.funds.atelier);
 let s=expeditionSession(clochesSession(start.w)),steps=0;const w=()=>s.cloches.world;
 const invariant=()=>{assert.equal(w().died,0);assert.equal(w().j6?.version,2);assert.equal(w().j6?.on,undefined);assert.equal(JSON.stringify(w().j6!.references),refs);assert.ok(w().serial>=serial);};
 const tick=(dt:number,h=idle,dir={x:0,z:0})=>{const before=w().t;stepExpeditionSession(s,dt,h,dir);assert.ok(Math.abs(w().t-before-dt)<1e-8);steps++;assert.equal(w().died,0);};
 const walk=(q:{x:number;z:number},pose:()=>{x:number;z:number},gap=.045)=>{let stagnant=0;for(let i=0;i<10000;i++){const p=pose(),L=Math.hypot(q.x-p.x,q.z-p.z);if(L<gap)return;const a=Math.min(1,L/(4.7/60));tick(1/60,idle,{x:(q.x-p.x)/L*a,z:(q.z-p.z)/L*a});const pp=pose();if(Math.hypot(pp.x-p.x,pp.z-p.z)<.000001)assert.ok(++stagnant<=60,'blocked '+JSON.stringify({p,q}));else stagnant=0;}assert.fail('walk endpoint '+JSON.stringify(q));};
 const rowTo=(q:{x:number;z:number},pose:()=>{x:number;z:number;heading:number;speed:number})=>{for(let i=0;i<22000;i++){const p=pose(),L=Math.hypot(q.x-p.x,q.z-p.z);if(L<.87&&Math.abs(p.speed)<.35)return;const delta=Math.atan2(Math.sin(Math.atan2(q.x-p.x,q.z-p.z)-p.heading),Math.cos(Math.atan2(q.x-p.x,q.z-p.z)-p.heading));tick(1/60,{steer:Math.max(-1,Math.min(1,delta*3)),throttle:Math.abs(delta)<.3&&L>.74?Math.min(.75,L*.48):0});}assert.fail('row endpoint '+JSON.stringify(q));};
 const warm=(pose:()=>{x:number;z:number},sh?:{approach:{x:number;z:number};center:{x:number;z:number}})=>{if(sh){walk(sh.approach,pose);walk(sh.center,pose);}for(let i=0;w().player.temp<99.99&&i<1600;i++)tick(.25);assert.ok(w().player.temp>=96);if(sh)walk(sh.approach,pose);};
 const d=dentIsland(42),dock=w().chart.docks.shoal,home=w().chart.docks.home;walk(dock.land,()=>w().player,1.3);const backup=saveExpedition(s,provider);assert.ok(interactClochesSession(s.cloches).ok);for(const q of [{x:dock.berth.x-12,z:dock.berth.z},{x:dock.berth.x-12,z:-30},{x:d.center.x,z:-30}])rowTo(q,()=>poseClochesSession(s.cloches));assert.ok(nativeDentPassage(s));invariant();
 const prior=saveExpedition(s,provider);assert.equal(readExpeditionSave(prior).kind,'future');assert.equal(readExpeditionSave(prior,provider).kind,'legacy');assert.ok(expeditionNeedsJ6(prior));
 const srcBytes={raw:prior,backup},src={getItem:(key:string)=>key==='duskvarn-v1-1'?prior:key==='duskvarn-v1-1-backup'?backup:null};const dentDB=memory(),dentRepo=makeDentLabRepository(dentDB.driver,provider);
 auth=false;await assert.rejects(dentRepo.deriveLegacy('dent-42','1',src,srcBytes,'primary',true,()=>true));assert.equal(dentDB.counts.insert,0);auth=true;
 let dr=await dentRepo.deriveLegacy('dent-42','1',src,srcBytes,'primary',true,()=>true);assert.equal(readNativeDentSave(dr.primary).kind,'future');assert.equal((await readDentLabCopies(dr)).kind,'preserve');const admitted=await readDentLabCopies(dr,provider);assert.equal(admitted.kind,'stable');assert.ok('session'in admitted);s=admitted.session;invariant();
 rowTo(d.dock.berth,()=>poseNativeDent(s));assert.ok(interactNativeDent(s).ok);for(const q of d.west.slice(1))walk(q,()=>presentationNativeDent(s)!.player);warm(()=>presentationNativeDent(s)!.player);for(const q of d.east)walk(q,()=>presentationNativeDent(s)!.player);assert.ok(interactNativeDent(s).ok);for(const q of [{x:d.center.x+26,z:d.dock.berth.z},{x:d.center.x+26,z:-126}])rowTo(q,()=>poseNativeDent(s));assert.ok(nativeMassifPassage(s));invariant();assert.deepEqual(w().bag,start.funds.bag);assert.deepEqual(W.stock(w()),start.funds.atelier);
 dr=await dentRepo.save(dr,saveExpedition(s));const dentSealed=structuredClone(dr);let revokeWrite=false;const massifDB=memory(()=>{if(revokeWrite){revokeWrite=false;auth=false;}}),massifRepo=makeMassifChantierLabRepository(massifDB.driver,provider);
 auth=false;await assert.rejects(massifRepo.deriveDent('massif-42',dr,dentRepo.get,true,()=>true));assert.equal(massifDB.counts.insert,0);auth=true;
 let mr=await massifRepo.deriveDent('massif-42',dr,dentRepo.get,true,()=>true);assert.equal(readNativeMassifChantierSave(mr.primary).kind,'future');assert.equal((await readMassifChantierLabCopies(mr)).kind,'preserve');let loaded=await readMassifChantierLabCopies(mr,provider);assert.equal(loaded.kind,'stable');assert.ok('session'in loaded);s=loaded.session;assert.equal(expeditionCodecFor(s),provider);invariant();
 const site=massifIsland(42,s.massif!.profile),g=nativeChantierGeometry(s)!,r=g.full.ramp!,pose=()=>presentationNativeMassif(s)!.player;rowTo(site.dock.berth,()=>poseNativeMassif(s));assert.equal(nativeMassifDockTarget(s),'massif');assert.ok(interactNativeMassif(s).ok);assert.deepEqual(s.massifCamp!.nodes!.map(n=>n.left),[6,5,5,3]);assert.equal(enableNativeCombe(s,true).ok,false);warm(pose,site.shelters[2]);const c=combeGeometry(site);for(const q of [site.at(0,122),...site.west.slice(4).reverse(),c.approaches[0],c.center])walk(q,pose);
 // Real measured gathers even though this traveller already brought resources.
 let n=s.massifCamp!.nodes![0];walk({x:n.x+1.6,z:n.z},pose,.04);let before=w().bag.bois;for(let i=0;w().bag.bois<before+3&&i<1000;i++)if(!gatherNativeCombe(s,n.id).ok)tick(.25);assert.equal(w().bag.bois,before+3);walk(c.center,pose);n=s.massifCamp!.nodes![3];walk({x:n.x,z:n.z-1.6},pose,.04);before=w().bag.fibre;for(let i=0;w().bag.fibre<before+2&&i<1000;i++)if(!gatherNativeCombe(s,n.id).ok)tick(.25);assert.equal(w().bag.fibre,before+2);
 walk(c.center,pose);walk(c.approaches[0],pose);walk(site.west[4],pose);for(const q of [site.west[5],site.west[6],site.at(0,122)])walk(q,pose);warm(pose,site.shelters[2]);for(const q of [site.at(0,122),...site.west.slice(4).reverse()])walk(q,pose);
 const detour=[{x:r.approach.x+3,z:r.approach.z+5},{x:r.approach.x+3,z:r.approach.z},r.approach,{x:r.inner.x,z:r.inner.z-.45}];for(const q of detour)walk(q,pose,.035);before=w().bag.bois;const repaired=repairNativeChantier(s,true);assert.ok(repaired.ok,repaired.why);assert.equal(w().bag.bois,before-3);const work={x:g.full.assise.x,z:g.full.assise.z-.5};walk(work,pose,.025);assert.ok(chantierMayUseBench(presentationNativeMassif(s)!.site,g,pose()));const rope=W.stock(w()).corde,fibre=w().bag.fibre;const cape=craftNativeChantierCape(s,true);assert.ok(cape.ok,cape.why);assert.equal(W.stock(w()).corde,rope-2);assert.equal(w().bag.fibre,fibre-2);assert.equal(W.stock(w()).cape,true);invariant();
 // Actual reverse path off the restored bench, then build real roof/fire on the
 // known replat; no inventory or pose reset between paid commands.
 for(const q of [...detour].reverse())walk(q,pose,.045);const target=site.west[4],stance={x:target.x+2.7,z:target.z};walk(target,pose);walk(stance,pose);const bag={...w().bag};assert.ok(placeNativeMassifCamp(s,'toit',target).ok);assert.ok(placeNativeMassifCamp(s,'feu',target).ok);assert.deepEqual(w().bag,{...bag,bois:bag.bois-7,pierre:bag.pierre-3,fibre:bag.fibre-3});invariant();
 const paidRaw=saveExpedition(s);const saved=await massifRepo.save(mr,paidRaw);mr=saved;assert.equal(mr.backup!==mr.primary,true);const stable=await readMassifChantierLabCopies(mr,provider);assert.equal(stable.kind,'stable');assert.ok('session'in stable);s=stable.session;invariant();
 // Loss after a valid old read, before transaction write: both sealed bytes stay intact.
 tick(1/60);const next=saveExpedition(s),beforeRow=structuredClone(mr),writes=massifDB.counts.put;revokeWrite=true;await assert.rejects(massifRepo.save(mr,next));assert.equal(auth,false);assert.equal(massifDB.counts.put,writes);assert.deepEqual(await massifRepo.get(mr.id),beforeRow);assert.equal((await readMassifChantierLabCopies(mr,provider)).kind,'preserve');auth=true;mr=await massifRepo.save(mr,next);
 // Deliberate corrupted candidate tries to drop an away-paid J6 record: the
 // row guard must refuse, preserving both original copies and invoices.
 const bad=readNativeMassifChantierSave(mr.primary,provider);assert.ok('session'in bad);delete bad.session.cloches.world.j6;const badRaw=saveExpedition(bad.session,provider),goodRow=structuredClone(mr);await assert.rejects(massifRepo.save(mr,badRaw));assert.deepEqual(await massifRepo.get(mr.id),goodRow);
 const afterCamp={bag:{...w().bag},atelier:{...W.stock(w())},camp:JSON.stringify([s.massifCamp?.roof,s.massifCamp?.fire,s.massifChantier])};
 // Native safe exit around the real camp, launch, shared Dent berth, Goulet dock.
 walk(stance,pose);walk({x:target.x+3.5,z:target.z+5},pose);for(const q of [site.west[5],site.west[6],site.dock.land])walk(q,pose);assert.ok(interactNativeMassif(s).ok);for(const q of [{x:d.center.x+26,z:-126},{x:d.center.x+26,z:d.dock.berth.z},d.dock.berth])rowTo(q,()=>poseNativeMassif(s));assert.equal(nativeMassifDockTarget(s),'dent');assert.ok(interactNativeMassif(s).ok);assert.ok(presentationNativeDent(s));assert.ok(interactNativeDent(s).ok);for(const q of [{x:d.center.x,z:-30},{x:dock.berth.x-12,z:-30},{x:dock.berth.x-12,z:dock.berth.z},dock.berth])rowTo(q,()=>poseNativeDent(s));assert.equal(nativeDentDockTarget(s),'goulet');assert.ok(interactNativeDent(s).ok);assert.equal(w().region,'shoal');assert.equal(w().nav.mode,'moored');assert.equal(s.dent?.trip,undefined);assert.equal(s.massif?.trip,undefined);invariant();assert.deepEqual(w().bag,afterCamp.bag);assert.deepEqual(W.stock(w()),afterCamp.atelier);assert.equal(JSON.stringify([s.massifCamp?.roof,s.massifCamp?.fire,s.massifChantier]),afterCamp.camp);
 mr=await massifRepo.save(mr,saveExpedition(s));loaded=await readMassifChantierLabCopies(mr,provider);assert.equal(loaded.kind,'stable');assert.ok('session'in loaded);s=loaded.session;invariant();assert.ok(W.choosePassage(w(),'chenal').ok);const aboard=W.act(w());assert.ok(typeof aboard!=='string'&&aboard.ok);guidedVoyage(w(),'home');invariant();assert.deepEqual(w().bag,afterCamp.bag);assert.deepEqual(W.stock(w()),afterCamp.atelier);assert.ok(W.readJ6LiveVisualPlans(w())?.plans[0].plan.members.length===4);mr=await massifRepo.save(mr,saveExpedition(s));assert.equal((await readMassifChantierLabCopies(mr,provider)).kind,'stable');assert.equal((await readMassifChantierLabCopies(mr)).kind,'preserve');assert.deepEqual(await dentRepo.get(dr.id),dentSealed);assert.equal(src.getItem('duskvarn-v1-1'),prior);assert.equal(src.getItem('duskvarn-v1-1-backup'),backup);console.log('J6 Massif cross',JSON.stringify({steps,invoices:start.invoices,returned:w().region,home:home.land,serial:w().serial,funds:afterCamp,refs:JSON.parse(refs).length}));
 if(prepareLowEntry){
  // Return at the actual Rivage harbour, then walk to the already-paid J6.
  // The fixture remains one real native trajectory, not a seeded after-pose.
  for(const p of [...start.trail].reverse())walk(p,()=>w().player,.055);
  for(const p of [[4,0],[4,-1.82],[3,-1.82],[0,-1.82],[-1.37,-1.82]] as const)walk(worldPoint(P42,...p),()=>w().player,.06);
  walk(worldPoint(P42,-1.37,-2.05),()=>w().player,.04);invariant();assert.deepEqual(w().bag,afterCamp.bag);assert.deepEqual(W.stock(w()),afterCamp.atelier);mr=await massifRepo.save(mr,saveExpedition(s));
 }
 return {row:mr,dentRow:dentSealed,refs,serial,bag:{...w().bag},atelier:{...W.stock(w())},historical:W.serialize(W.newWorld(233)),steps};
}


/** Test-only paid source witness: same real D/L/B/H payment and native outward
 * Rivage→Goulet→Dent-gate trajectory as the full cross fixture, but stop at
 * the ordinary gate instead of repeating Massif camp & entire return. The
 * original full fixture and its assertions are unchanged. */
export function makeJ6OrdinaryDentGateFixture(){
 const provider:ExpeditionCodecProvider=()=>live,start=paidAndGoulet();guidedVoyage(start.w,'shoal');assert.equal(start.w.died,0);assert.deepEqual(start.w.bag,start.funds.bag);assert.deepEqual(W.stock(start.w),start.funds.atelier);
 const s=expeditionSession(clochesSession(start.w)),w=s.cloches.world,d=dentIsland(42),dock=w.chart.docks.shoal;let steps=0;
 const tick=(dt:number,h=idle,dir={x:0,z:0})=>{const before=w.t;stepExpeditionSession(s,dt,h,dir);assert.ok(Math.abs(w.t-before-dt)<1e-8);steps++;assert.equal(w.died,0);};
 let stagnant=0,reached=false;for(let i=0;i<10000;i++){const p=w.player,L=Math.hypot(dock.land.x-p.x,dock.land.z-p.z);if(L<1.3){reached=true;break;}const old={x:p.x,z:p.z},a=Math.min(1,L/(4.7/60));tick(1/60,idle,{x:(dock.land.x-p.x)/L*a,z:(dock.land.z-p.z)/L*a});if(Math.hypot(w.player.x-old.x,w.player.z-old.z)<.000001)assert.ok(++stagnant<=60,'paid source walk blocked');else stagnant=0;}assert.ok(reached,'paid source walked to dock');
 const ordinaryBackup=saveExpedition(s,provider);assert.ok(interactClochesSession(s.cloches).ok);
 for(const q of [{x:dock.berth.x-12,z:dock.berth.z},{x:dock.berth.x-12,z:-30},{x:d.center.x,z:-30}]){let reached=false;for(let i=0;i<22000;i++){const p=poseClochesSession(s.cloches),L=Math.hypot(q.x-p.x,q.z-p.z);if(L<.87&&Math.abs(p.speed)<.35){reached=true;break;}const delta=Math.atan2(Math.sin(Math.atan2(q.x-p.x,q.z-p.z)-p.heading),Math.cos(Math.atan2(q.x-p.x,q.z-p.z)-p.heading));tick(1/60,{steer:Math.max(-1,Math.min(1,delta*3)),throttle:Math.abs(delta)<.3&&L>.74?Math.min(.75,L*.48):0});}assert.ok(reached,'paid source sailed to native waypoint');}
 assert.ok(nativeDentPassage(s));assert.equal(w.j6?.version,2);assert.equal(w.j6?.on,undefined);assert.equal(JSON.stringify(w.j6!.references),start.refs);assert.ok(w.serial>=start.serial);assert.deepEqual(w.bag,start.funds.bag);assert.deepEqual(W.stock(w),start.funds.atelier);
 const ordinaryPrior=saveExpedition(s,provider);assert.equal(readExpeditionSave(ordinaryPrior).kind,'future');assert.equal(readExpeditionSave(ordinaryPrior,provider).kind,'legacy');assert.ok(expeditionNeedsJ6(ordinaryPrior));return {ordinaryPrior,ordinaryBackup,steps};
}
