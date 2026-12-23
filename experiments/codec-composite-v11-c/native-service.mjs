import assert from 'node:assert/strict';import {readFileSync} from 'node:fs';import {createHash} from 'node:crypto';import path from 'node:path';import {pathToFileURL} from 'node:url';
const base=process.cwd(),labRoot=process.env.MASSIF_EXACT_ROOT??path.resolve(base,'../duskvarn-massif-lisibilite'),moulinRoot=process.env.MOULIN_V10_ROOT??path.resolve(base,'../duskvarn-lab-moulin-migration');
const get=(root,name)=>import(pathToFileURL(path.join(root,name)).href);
const legacy=await get(base,'src/cloches-session.ts'), privateCore=await get(labRoot,'src/cloches-session.ts'),alpine=await get(labRoot,'src/massif.ts'),world=await get(labRoot,'src/world.ts'),dent=await get(labRoot,'src/dent.ts'),terrain=await get(labRoot,'src/dent-terrain.ts'),combe=await get(labRoot,'src/massif-combe.ts'),migration=await get(moulinRoot,'src/moulin-migration.ts'),moulin=await get(moulinRoot,'src/lab-moulin-relais.ts'),fixture=await get(moulinRoot,'tests/moulin-migration-fixture.ts');
const idle={steer:0,throttle:0},zero={x:0,z:0},sha=x=>createHash('sha256').update(x).digest('hex');
const c1Root=process.env.C1_EXACT_ROOT??path.resolve(base,'../duskvarn-composite-c1-exact');
const source=readFileSync(path.join(c1Root,'src/moulin.ts'),'utf8'); assert.equal(sha(source),'183f632f9c160f2213c0f7c618cdd9fe291192e691e8cbab70e9dc813128fd73');
const service=await get(c1Root,'src/moulin.ts');
function paidFresh(){
 const f=fixture.moulinMigrationFixture(),original=migration.prepareMoulinDerivation(f.s,f.saw,f.box,true);assert.ok(original.ok);assert.equal(migration.saveStableMoulin(original.session),original.raw);
 const mill=original.session,pay=JSON.parse(original.raw);assert.equal(f.s.world.bag.bois-mill.cloches.world.bag.bois,2);assert.equal(f.s.world.bag.pierre-mill.cloches.world.bag.pierre,2);const raw=JSON.stringify(pay.prior),core=privateCore.readClochesSession(raw);assert.ok(core,'same world reader');assert.equal(privateCore.saveClochesSession(core),raw,'lossless private reader');
 assert.ok(moulin.validMoulinMachine(core.world,mill.moulin));
 const s=alpine.massifSession(core);mill.cloches=core;assert.equal(s.core.world,mill.cloches.world);
 return {s,mill,f,raw};
}
const nativeWood=({s,mill})=>({bag:s.core.world.bag.bois,crate:s.core.world.buildings.find(b=>b.id===mill.moulin.crateId).crate?.bois??0,rack:mill.moulin.rack,issued:mill.moulin.issued,pending:mill.moulin.job?3:0});

import {makeCompositeCodec} from '../codec-composite-v11-a1/codec.mjs';import {makeAlpineProofCodec} from '../codec-composite-v11-a2/proof.mjs';
// Real C1.1 export imported from authenticated checkout; no RAM rewrite.
assert.equal(typeof service.advanceMoulin,'function');
let h=paidFresh();const s=()=>h.s,w=()=>h.s.core.world,m=()=>h.mill.moulin;const report=[];let ticks=0,elapsed=0,requested=0;
function advance(dt,helm=idle,dir=zero){
 const t=w().t;alpine.stepMassifSession(s(),dt,helm,dir);const d=w().t-t;
 assert.ok(d>=0&&d<=dt+1e-8,'one clock');assert.equal(h.mill.cloches.world,w());
 if(d>0)service.advanceMoulin(h.mill,d,t+d/2);
 ticks++;elapsed+=d;requested+=dt;const inv=nativeWood(h);assert.equal(inv.crate+inv.rack+inv.pending+inv.issued,12,'production conservation each tick');assert.ok(Math.abs(d-dt)<1e-8,'one native dt exactly once');assert.ok(service.validMoulinMachine(w(),m()),'native machine validator');
}
const noElapsed=(label)=>{
 const snapshot=JSON.stringify({alpine:alpine.saveMassifSession(s()),m:m()});
 for(const dt of [0,-1,NaN,Infinity,-Infinity]){
  const t=w().t;alpine.stepMassifSession(s(),dt,idle,zero);
  assert.equal(w().t,t);service.advanceMoulin(h.mill,dt,t);
  assert.equal(JSON.stringify({alpine:alpine.saveMassifSession(s()),m:m()}),snapshot,label);
 }
};
const mark=(label)=>report.push({label,t:w().t,wood:nativeWood(h),hp:w().player.hp,temp:w().player.temp,job:m().job?{...m().job}:null,complete:m().completed});
const ok=x=>assert.ok(x.ok,x.why);
ok(alpine.craftSled(s()));ok(service.chargeMoulin(h.mill,12));ok(service.setMoulinEnabled(h.mill,true));noElapsed("Goulet");
mark('paid-charge12');const initial=nativeWood(h),initialT=w().t;
for(let i=0;m().completed<1&&i<12000;i++)advance(.25);
assert.equal(m().completed,1,'real first production');mark('first lot before travel');
const before=JSON.stringify(m());let bagAtDepart=w().bag.bois;
const dock=w().chart.docks.shoal,d=terrain.dentIsland(w().seed);
function walkTo(q,gap=.52){
 let stuck=0,shift=0,side=1;
 for(let i=0;i<800;i++){
 const L=world.dist(w().player,q);if(L<=gap)return;
 if(stuck>6&&i%18===0){shift=side*Math.min(1.62,Math.abs(shift)+.48);side*=-1;}
 if(stuck===0&&i%20===0)shift*=.36;
 const a=shift+Math.atan2(q.x-w().player.x,q.z-w().player.z);
 advance(1/30,idle,{x:Math.sin(a),z:Math.cos(a)});
 stuck=world.dist(w().player,q)<L-.008?Math.max(0,stuck-1):stuck+1;
 }
 assert.fail('native world walk blocked '+JSON.stringify({q,p:w().player}));}
function row(q){
 for(let i=0;i<18000;i++){
 const p=alpine.poseMassif(s()),dx=q.x-p.x,dz=q.z-p.z,L=Math.hypot(dx,dz);
 if(L<.87&&Math.abs(p.speed)<.35)return;
 const a=Math.atan2(dx,dz)-p.heading,delta=Math.atan2(Math.sin(a),Math.cos(a));
 advance(1/60,{steer:Math.max(-1,Math.min(1,delta*3)),throttle:Math.abs(delta)<.3&&L>.74?Math.min(.75,L*.48):0});
 }
 assert.fail('native row blocked '+JSON.stringify({q,p:alpine.poseMassif(s())}));}
function walkDent(q){for(let i=0;i<3000;i++){const p=dent.presentationDent(s().core).player,L=world.dist(p,q);if(L<.1)return;advance(1/60,idle,{x:(q.x-p.x)/L,z:(q.z-p.z)/L});}assert.fail('native dent foot blocked');}
function walkMassif(q){for(let i=0;i<8000;i++){const p=alpine.presentationMassif(s()).player,L=world.dist(p,q);if(L<.11)return;advance(1/60,idle,{x:(q.x-p.x)/L,z:(q.z-p.z)/L});}assert.fail('native massif foot blocked');}
walkTo(dock.land,1.3);ok(privateCore.interactClochesSession(s().core));for(const q of [{x:dock.berth.x-12,z:dock.berth.z},{x:dock.berth.x-12,z:-30},{x:d.center.x,z:-30}])row(q);
assert.ok(dent.dentPassageDisponible(s().core));ok(dent.interactDentSession(s().core));row(d.dock.berth);ok(dent.interactDentSession(s().core));mark('Dent native quay');noElapsed('Dent');
for(const q of d.west.slice(1))walkDent(q);for(let i=0;w().player.temp<99.99&&i<1000;i++)advance(.25);for(const q of d.east)walkDent(q);
ok(dent.interactDentSession(s().core));for(const q of [{x:d.center.x+26,z:d.dock.berth.z},{x:d.center.x+26,z:-126}])row(q);
assert.ok(alpine.massifPassageDisponible(s()));ok(alpine.interactMassifSession(s()));const f=alpine.presentationMassif(s()).site;row(f.dock.berth);ok(alpine.interactMassifSession(s()));mark('Massif native quay');noElapsed('Massif');const remoteBefore=JSON.stringify({m:m(),stock:world.stock(w()),bag:w().bag,t:w().t});assert.equal(service.takeMoulinPlanks(h.mill,1).ok,false);assert.equal(JSON.stringify({m:m(),stock:world.stock(w()),bag:w().bag,t:w().t}),remoteBefore);
ok(combe.enableCombe(s()));const raw=alpine.saveMassifSession(s());assert.ok(alpine.readMassifSession(raw),'native lab roundtrip');assert.equal(alpine.saveMassifSession(alpine.readMassifSession(raw)),raw);
mark('Combe enabled on quay');
const a1=makeCompositeCodec({legacy,migration,moulin}),a2=makeAlpineProofCodec({a1,legacy,privateCore,alpine,moulin});
function compose(){const a=a2.partitionFixture(alpine.saveMassifSession(s()),true);assert.ok(a.ok,a.why);const j=JSON.parse(a.raw);j.requires.push('moulin-relais.v1');j.modules.moulin={schema:1,data:m()};return JSON.stringify(j);}
function loadProof(raw){
 const j=JSON.parse(raw);assert.equal(j.version,11);assert.deepEqual(j.requires,['dent-nav.v1','massif-nav.v1','moulin-relais.v1']);assert.deepEqual(Object.keys(j.modules),['dent','massif','moulin']);
 const machine=j.modules.moulin;assert.equal(machine.schema,1);delete j.modules.moulin;j.requires.pop();
 const q=a2.inspectProof(JSON.stringify(j));assert.equal(q.kind,'alpine-proof');assert.ok(moulin.validMoulinMachine(q.session.core.world,machine.data));
 assert.equal(a1.inspect(raw).kind,'future');assert.equal(legacy.readClochesSession(raw),null);assert.equal(migration.inspectStableMoulin(raw).kind,'future');
 h={...h,s:q.session,mill:{cloches:q.session.core,activated:true,moulin:machine.data}};assert.equal(compose(),raw);return sha(raw);
}
const corrupted=JSON.parse(compose());corrupted.modules.moulin.data.crateId='other-world-nonexistent';const old=compose();assert.throws(()=>loadProof(JSON.stringify(corrupted)));assert.equal(compose(),old,'wrong linked crate leaves proof unchanged');const reloaded=[loadProof(compose())];mark('composite proof reload at Massif');
// Independent replay from the same real Massif save, not an inserted state.
// The alpine motor caps a long requested tick to .25; the mill only sees that actual dt.
const clampRaw=compose();
function clampProbe(dt){
 loadProof(clampRaw);const before=w().t;alpine.stepMassifSession(s(),dt,idle,zero);
 const actual=w().t-before;assert.ok(Math.abs(actual-.25)<1e-8);
 service.advanceMoulin(h.mill,actual,before+actual/2);return compose();
}
assert.equal(clampProbe(2),clampProbe(.25),'mill must follow actual elapsed, not requested dt');
loadProof(clampRaw);assert.equal(compose(),clampRaw);

const g=combe.combeGeometry(f);
walkMassif(f.at(0,122));for(const q of f.west.slice(4).reverse())walkMassif(q);walkMassif(g.approaches[0]);walkMassif(g.center);
const n=combe.combeNodes(s())[0];walkMassif({x:n.x+1.6,z:n.z});assert.equal(combe.reachCombe(s())?.id,n.id);
const stockBefore=w().bag.bois,leftBefore=n.left;for(let i=0;!combe.combeActionReady(s())&&i<100;i++)advance(.25);
ok(combe.gatherCombe(s(),n.id));assert.equal(w().bag.bois-stockBefore,leftBefore-n.left);const harvested=w().bag.bois-stockBefore;
mark('native Combe harvested');reloaded.push(loadProof(compose()));
// Actual return from the same Combe: same route reversed; no pose setters.
walkMassif(g.center);walkMassif(g.approaches[0]);for(const q of f.west.slice(4))walkMassif(q);walkMassif(f.at(0,122));const abri=f.shelters[2];walkMassif(abri.approach);walkMassif(abri.center);
for(let i=0;w().player.temp<99.99&&i<1000;i++)advance(.25);walkMassif(abri.approach);walkMassif(f.dock.land);ok(alpine.interactMassifSession(s()));
for(const q of [{x:d.center.x+26,z:-126},{x:d.center.x+26,z:d.dock.berth.z},d.dock.berth])row(q);
ok(alpine.interactMassifSession(s()));assert.equal(alpine.presentationMassif(s()),null);assert.ok(dent.presentationDent(s().core)&&!dent.presentationDent(s().core).atSea);
mark('Dent return native');ok(dent.interactDentSession(s().core));for(const q of [{x:d.center.x,z:-30},{x:dock.berth.x-12,z:-30},{x:dock.berth.x-12,z:dock.berth.z},dock.berth])row(q);
ok(dent.interactDentSession(s().core));assert.equal(s().core.excursion,undefined);assert.equal(w().region,'shoal');assert.equal(world.atSea(w()),false);
mark('Goulet return native');reloaded.push(loadProof(compose()));
const saw=w().buildings.find(b=>b.id===m().sawId);walkTo(saw,2.4);const rack=m().rack,planche=world.stock(w()).planche;ok(service.takeMoulinPlanks(h.mill,rack));assert.equal(world.stock(w()).planche-planche,rack);assert.equal(m().rack,0);
mark('rack collected on native return');reloaded.push(loadProof(compose()));
assert.ok(Math.abs(w().t-initialT-elapsed)<1e-8);assert.ok(Math.abs(requested-elapsed)<1e-7,'sum requested dt equals actual world time');assert.equal(w().died,0);assert.equal(w().bag.bois,bagAtDepart+harvested);
const final=nativeWood(h);assert.equal(final.crate+final.pending+final.rack+final.issued,12);assert.equal(m().completed,4);
console.log(JSON.stringify({report,initialT,elapsed,requested,ticks,before,bagAtDepart,rawLength:raw.length,sourceSha:sha(source),invalidDtChecks:15,clampProbe:'2s versus .25s, exact bytes',reloaded,harvested,final},null,2));
